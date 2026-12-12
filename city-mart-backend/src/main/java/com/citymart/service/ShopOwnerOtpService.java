
package com.citymart.service;

import com.citymart.entity.AppUser;
import com.citymart.entity.ShopOwnerOtp;
import com.citymart.entity.ShopOwnerOtpChannel;
import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.UserRole;

import com.citymart.repository.UserRepository;
import com.citymart.repository.ShopOwnerOtpRepository;
import com.citymart.repository.ShopOwnerProfileRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class ShopOwnerOtpService {

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final ShopOwnerOtpRepository otpRepository;
    private final ShopOwnerProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${spring.mail.username:}")
    private String senderEmail;

    public ShopOwnerOtpService(
            UserRepository userRepository,
            ShopOwnerOtpRepository otpRepository,
            ShopOwnerProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }

    // Send email OTP
    @Transactional
    public void sendEmailOtp(Long userId) {

        AppUser user = getShopOwner(userId);

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "Registered email address is unavailable."
            );
        }

        if (senderEmail == null || senderEmail.isBlank()) {
            throw new IllegalStateException(
                    "Email sender is not configured. Check spring.mail.username."
            );
        }

        ShopOwnerProfile profile =
                profileRepository.findByUserId(userId);

        if (profile != null && profile.isEmailVerified()) {
            throw new IllegalStateException(
                    "Your email address is already verified."
            );
        }

        checkResendCooldown(userId, ShopOwnerOtpChannel.EMAIL);

        String otp = generateOtp();

        saveOtp(user, ShopOwnerOtpChannel.EMAIL, otp);

        sendEmail(user.getEmail(), otp);
    }

    // Phone OTP requires an SMS provider
    public void sendPhoneOtp(Long userId) {

        getShopOwner(userId);

        throw new IllegalStateException(
                "SMS delivery is not configured yet. "
                + "Configure an SMS provider before sending phone OTPs."
        );
    }

    // Verify email OTP
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyEmailOtp(Long userId, String enteredOtp) {

        verifyOtp(userId, enteredOtp, ShopOwnerOtpChannel.EMAIL);
    }

    // Verify phone OTP after SMS integration
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyPhoneOtp(Long userId, String enteredOtp) {

        verifyOtp(userId, enteredOtp, ShopOwnerOtpChannel.PHONE);
    }

    // Common OTP verification logic
    private void verifyOtp(
            Long userId,
            String enteredOtp,
            ShopOwnerOtpChannel channel) {

        if (enteredOtp == null || !enteredOtp.matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Enter a valid six-digit OTP."
            );
        }

        AppUser user = getShopOwner(userId);

        ShopOwnerProfile profile =
                profileRepository.findByUserId(userId);

        if (profile != null) {

            if (channel == ShopOwnerOtpChannel.EMAIL
                    && profile.isEmailVerified()) {

                throw new IllegalArgumentException(
                        "Your email address is already verified."
                );
            }

            if (channel == ShopOwnerOtpChannel.PHONE
                    && profile.isPhoneVerified()) {

                throw new IllegalArgumentException(
                        "Your phone number is already verified."
                );
            }
        }

        ShopOwnerOtp otpRecord = otpRepository
                .findFirstByUser_IdAndChannelOrderByCreatedAtDesc(
                        userId,
                        channel
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "OTP not found. Please request a new OTP."
                ));

        if (otpRecord.getVerifiedAt() != null) {
            throw new IllegalArgumentException(
                    "This OTP has already been used."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        if (otpRecord.getExpiresAt() == null
                || !now.isBefore(otpRecord.getExpiresAt())) {

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (otpRecord.getAttempts() >= MAX_ATTEMPTS) {
            throw new IllegalArgumentException(
                    "Maximum OTP attempts exceeded. Request a new OTP."
            );
        }

        // Increment attempts before checking the OTP
        otpRecord.setAttempts(otpRecord.getAttempts() + 1);

        if (!passwordEncoder.matches(
                enteredOtp,
                otpRecord.getOtpHash())) {

            otpRepository.save(otpRecord);

            throw new IllegalArgumentException(
                    "Incorrect OTP. Please try again."
            );
        }

        // Correct OTP
        otpRecord.setVerifiedAt(now);

        otpRepository.save(otpRecord);

        if (profile == null) {
            profile = new ShopOwnerProfile();
            profile.setUser(user);
        }

        if (channel == ShopOwnerOtpChannel.EMAIL) {
            profile.setEmailVerified(true);
        } else {
            profile.setPhoneVerified(true);
        }

        profileRepository.save(profile);
    }

    // Save hashed OTP
    private void saveOtp(
            AppUser user,
            ShopOwnerOtpChannel channel,
            String plainOtp) {

        ShopOwnerOtp otp = new ShopOwnerOtp();

        otp.setUser(user);
        otp.setChannel(channel);
        otp.setOtpHash(passwordEncoder.encode(plainOtp));

        otp.setExpiresAt(
                LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)
        );

        otp.setAttempts(0);

        otpRepository.save(otp);
    }

    // Check resend cooldown
    private void checkResendCooldown(
            Long userId,
            ShopOwnerOtpChannel channel) {

        otpRepository
                .findFirstByUser_IdAndChannelOrderByCreatedAtDesc(
                        userId,
                        channel
                )
                .ifPresent(existingOtp -> {

                    LocalDateTime allowedTime =
                            existingOtp.getCreatedAt().plusSeconds(
                                    RESEND_COOLDOWN_SECONDS
                            );

                    if (LocalDateTime.now().isBefore(allowedTime)) {

                        throw new IllegalStateException(
                                "Please wait 60 seconds before requesting another OTP."
                        );
                    }
                });
    }

    // Generate secure six-digit OTP
    private String generateOtp() {

        int number = 100000 + secureRandom.nextInt(900000);

        return String.valueOf(number);
    }

    // Send OTP through email
    private void sendEmail(String email, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);

        message.setSubject(
                "City Mart - Email Verification OTP"
        );

        message.setText(
                "Hello,\n\n"
                + "Your City Mart email verification OTP is: "
                + otp + "\n\n"
                + "This OTP is valid for 5 minutes.\n"
                + "You can use it only once.\n"
                + "Do not share this OTP with anyone.\n\n"
                + "Regards,\n"
                + "City Mart Team"
        );

        mailSender.send(message);
    }

    // Validate shop owner
    private AppUser getShopOwner(Long userId) {

        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User account not found."
                ));

        if (user.getRole() != UserRole.SHOP_OWNER) {
            throw new IllegalArgumentException(
                    "This operation is only available to shop owners."
            );
        }

        return user;
    }
}
