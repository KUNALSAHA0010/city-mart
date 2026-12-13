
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
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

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
    private final RestClient restClient;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${spring.mail.username:}")
    private String senderEmail;

    @Value("${msg91.auth-key:}")
    private String msg91AuthKey;

    @Value("${msg91.template-id:}")
    private String msg91TemplateId;

    public ShopOwnerOtpService(
            UserRepository userRepository,
            ShopOwnerOtpRepository otpRepository,
            ShopOwnerProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender,
            RestClient.Builder restClientBuilder) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.restClient = restClientBuilder.build();
    }

    // =========================================
    // SEND EMAIL OTP
    // =========================================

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

    // =========================================
    // SEND PHONE OTP USING MSG91
    // =========================================

    // Backward-compatible overload. It works when the user's saved number
    // already contains its international country code (for example +1415...).
    // For a local/national number, call sendPhoneOtp(userId, countryCode).
    @Transactional
    public void sendPhoneOtp(Long userId) {
        sendPhoneOtp(userId, null);
    }

    // countryCode examples: +91, +1, +44, +971.
    // phoneNumber is read from the user's registered AppUser phone number.
    @Transactional
    public void sendPhoneOtp(Long userId, String countryCode) {

        AppUser user = getShopOwner(userId);

        ShopOwnerProfile profile =
                profileRepository.findByUserId(userId);

        if (profile != null && profile.isPhoneVerified()) {
            throw new IllegalStateException(
                    "Your phone number is already verified."
            );
        }

        if (user.getPhoneNumber() == null
                || user.getPhoneNumber().isBlank()) {
            throw new IllegalArgumentException(
                    "Registered phone number is unavailable."
            );
        }

        validateMsg91Configuration();
        checkResendCooldown(userId, ShopOwnerOtpChannel.PHONE);

        String mobile = normalizeInternationalMobileNumber(
                countryCode,
                user.getPhoneNumber()
        );

        // Save the normalized international number so verification uses
        // exactly the same destination number as the send request.
        user.setPhoneNumber("+" + mobile);
        userRepository.save(user);

        // Request OTP from MSG91.
        sendOtpThroughMsg91(mobile);

        // Store a random marker. MSG91 generates and verifies the real OTP.
        saveOtp(
                user,
                ShopOwnerOtpChannel.PHONE,
                UUID.randomUUID().toString()
        );
    }

    // =========================================
    // VERIFY EMAIL OTP
    // =========================================

    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyEmailOtp(Long userId, String enteredOtp) {

        if (enteredOtp == null || !enteredOtp.matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Enter a valid six-digit OTP."
            );
        }

        AppUser user = getShopOwner(userId);

        ShopOwnerProfile profile =
                profileRepository.findByUserId(userId);

        if (profile != null && profile.isEmailVerified()) {
            throw new IllegalArgumentException(
                    "Your email address is already verified."
            );
        }

        ShopOwnerOtp otpRecord = getValidOtpRecord(
                userId,
                ShopOwnerOtpChannel.EMAIL
        );

        otpRecord.setAttempts(otpRecord.getAttempts() + 1);

        if (!passwordEncoder.matches(
                enteredOtp,
                otpRecord.getOtpHash())) {

            otpRepository.save(otpRecord);

            throw new IllegalArgumentException(
                    "Incorrect OTP. Please try again."
            );
        }

        otpRecord.setVerifiedAt(LocalDateTime.now());
        otpRepository.save(otpRecord);

        if (profile == null) {
            profile = new ShopOwnerProfile();
            profile.setUser(user);
        }

        profile.setEmailVerified(true);

        profileRepository.save(profile);
    }

    // =========================================
    // VERIFY PHONE OTP USING MSG91
    // =========================================

    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyPhoneOtp(Long userId, String enteredOtp) {

        if (enteredOtp == null || !enteredOtp.matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Enter a valid six-digit OTP."
            );
        }

        AppUser user = getShopOwner(userId);

        ShopOwnerProfile profile =
                profileRepository.findByUserId(userId);

        if (profile != null && profile.isPhoneVerified()) {
            throw new IllegalArgumentException(
                    "Your phone number is already verified."
            );
        }

        validateMsg91Configuration();

        ShopOwnerOtp otpRecord = getValidOtpRecord(
                userId,
                ShopOwnerOtpChannel.PHONE
        );

        // Count verification attempts.
        otpRecord.setAttempts(otpRecord.getAttempts() + 1);
        otpRepository.save(otpRecord);

        String mobile = normalizeInternationalMobileNumber(
                null,
                user.getPhoneNumber()
        );

        // MSG91 verifies the actual OTP.
        boolean verified = verifyOtpThroughMsg91(
                mobile,
                enteredOtp
        );

        if (!verified) {
            throw new IllegalArgumentException(
                    "Incorrect or expired OTP. Please try again."
            );
        }

        otpRecord.setVerifiedAt(LocalDateTime.now());
        otpRepository.save(otpRecord);

        if (profile == null) {
            profile = new ShopOwnerProfile();
            profile.setUser(user);
        }

        profile.setPhoneVerified(true);

        profileRepository.save(profile);
    }

    // =========================================
    // MSG91 SEND OTP API
    // =========================================


	private void sendOtpThroughMsg91(String mobile) {
	
	    try {
	        Map<?, ?> response = restClient.post()
	                .uri(uriBuilder -> uriBuilder
	                        .scheme("https")
	                        .host("control.msg91.com")
	                        .path("/api/v5/otp")
	                        .queryParam("template_id", msg91TemplateId)
	                        .queryParam("mobile", mobile)
	                        .queryParam("otp_length", 6)
	                        .queryParam("otp_expiry", OTP_EXPIRY_MINUTES)
	                        .build())
	                .header("authkey", msg91AuthKey)
	                .contentType(MediaType.APPLICATION_JSON)
	                .body(Map.of())
	                .retrieve()
	                .body(Map.class);
	
	        System.out.println("MSG91 RESPONSE: " + response);
	
	        if (!isMsg91Success(response)) {
	            throw new IllegalStateException(
	                    "MSG91 could not send OTP: " + getMsg91Message(response)
	            );
	        }
	
	    } catch (org.springframework.web.client.HttpStatusCodeException ex) {
	
	        System.err.println("MSG91 HTTP STATUS: " + ex.getStatusCode());
	        System.err.println("MSG91 ERROR BODY: " + ex.getResponseBodyAsString());
	
	        throw new IllegalStateException(
	                "MSG91 rejected the OTP request. HTTP: "
	                        + ex.getStatusCode()
	        );
	
	    } catch (RestClientException ex) {
	
	        System.err.println("MSG91 CONNECTION ERROR: " + ex.getMessage());
	
	        throw new IllegalStateException(
	                "Unable to connect to MSG91.",
	                ex
	        );
	    }
	}


    // =========================================
    // MSG91 VERIFY OTP API
    // =========================================

    private boolean verifyOtpThroughMsg91(
            String mobile,
            String enteredOtp) {

        try {

            Map<?, ?> response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("https")
                            .host("control.msg91.com")
                            .path("/api/v5/otp/verify")
                            .queryParam("otp", enteredOtp)
                            .queryParam("mobile", mobile)
                            .build())
                    .header("authkey", msg91AuthKey)
                    .retrieve()
                    .body(Map.class);

            return isMsg91Success(response);

        } catch (RestClientException exception) {

            throw new IllegalStateException(
                    "Unable to verify OTP with MSG91. Please try again later.",
                    exception
            );
        }
    }

    // =========================================
    // CHECK MSG91 RESPONSE
    // =========================================

    private boolean isMsg91Success(Map<?, ?> response) {

        return response != null
                && "success".equalsIgnoreCase(
                        String.valueOf(response.get("type"))
                );
    }

    private String getMsg91Message(Map<?, ?> response) {

        if (response == null) {
            return "Empty response received from MSG91.";
        }

        Object message = response.get("message");

        return message == null
                ? "Unknown MSG91 error."
                : String.valueOf(message);
    }

    // =========================================
    // VALIDATE MSG91 CONFIGURATION
    // =========================================

    private void validateMsg91Configuration() {

        if (msg91AuthKey == null || msg91AuthKey.isBlank()) {
            throw new IllegalStateException(
                    "MSG91 Auth Key is missing. Configure MSG91_AUTH_KEY."
            );
        }

        if (msg91TemplateId == null || msg91TemplateId.isBlank()) {
            throw new IllegalStateException(
                    "MSG91 Template ID is missing. Configure MSG91_TEMPLATE_ID."
            );
        }
    }

    // =========================================
    // NORMALIZE INTERNATIONAL MOBILE NUMBER
    // =========================================

    /**
     * Converts a national phone number plus its selected country calling code
     * into E.164 digits for MSG91. If phoneNumber already starts with '+',
     * it is treated as a complete international number and countryCode is
     * not added again.
     *
     * Examples:
     * countryCode="+91", phoneNumber="9876543210" -> "919876543210"
     * countryCode="+1",  phoneNumber="4155552671" -> "14155552671"
     * countryCode=null,  phoneNumber="+447700900123" -> "447700900123"
     */
    private String normalizeInternationalMobileNumber(
            String countryCode,
            String phoneNumber) {

        if (phoneNumber == null || phoneNumber.isBlank()) {
            throw new IllegalArgumentException("Mobile number is required.");
        }

        String rawPhone = phoneNumber.trim();
        String mobile;

        // A number beginning with '+' is already in international format.
        if (rawPhone.startsWith("+")) {
            mobile = rawPhone.replaceAll("[^0-9]", "");
        } else {
            if (countryCode == null || countryCode.isBlank()) {
                throw new IllegalArgumentException(
                        "Select your country calling code before requesting an OTP."
                );
            }

            String code = countryCode.replaceAll("[^0-9]", "");
            String nationalNumber = rawPhone.replaceAll("[^0-9]", "");

            if (code.isBlank() || code.length() > 3) {
                throw new IllegalArgumentException(
                        "Select a valid country calling code."
                );
            }

            if (nationalNumber.isBlank()) {
                throw new IllegalArgumentException("Mobile number is required.");
            }

            // Do not add the country code twice if the full number was entered.
            if (nationalNumber.startsWith(code)) {
                mobile = nationalNumber;
            } else {
                mobile = code + nationalNumber;
            }
        }

        // E.164 permits a maximum of 15 digits. This is a general format
        // check; country-specific number validation should be done in the UI
        // with a phone-number library if needed.
        if (mobile.length() < 8
                || mobile.length() > 15
                || !mobile.matches("[1-9][0-9]+")) {
            throw new IllegalArgumentException(
                    "Enter a valid international mobile number, including the correct country code."
            );
        }

        return mobile;
    }

    // =========================================
    // GET VALID OTP RECORD
    // =========================================

    private ShopOwnerOtp getValidOtpRecord(
            Long userId,
            ShopOwnerOtpChannel channel) {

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

        return otpRecord;
    }

    // =========================================
    // SAVE OTP RECORD
    // =========================================

    private void saveOtp(
            AppUser user,
            ShopOwnerOtpChannel channel,
            String secretToHash) {

        ShopOwnerOtp otp = new ShopOwnerOtp();

        otp.setUser(user);
        otp.setChannel(channel);

        otp.setOtpHash(
                passwordEncoder.encode(secretToHash)
        );

        otp.setExpiresAt(
                LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)
        );

        otp.setAttempts(0);

        otpRepository.save(otp);
    }

    // =========================================
    // CHECK RESEND COOLDOWN
    // =========================================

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

    // =========================================
    // GENERATE EMAIL OTP
    // =========================================

    private String generateOtp() {

        int number = 100000 + secureRandom.nextInt(900000);

        return String.valueOf(number);
    }

    // =========================================
    // SEND EMAIL OTP
    // =========================================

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

    // =========================================
    // VALIDATE SHOP OWNER
    // =========================================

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
