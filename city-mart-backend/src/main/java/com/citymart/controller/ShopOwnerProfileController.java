
package com.citymart.controller;

import com.citymart.dto.ShopOwnerProfileRequest;
import com.citymart.dto.ShopOwnerProfileResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;
import com.citymart.service.ShopOwnerOtpService;
import com.citymart.service.ShopOwnerProfileService;
import com.citymart.service.ShopOwnerProfileService.IdentityDocumentFile;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/shop-owner/profile")
public class ShopOwnerProfileController {

    private final ShopOwnerProfileService profileService;
    private final ShopOwnerOtpService otpService;
    private final UserRepository userRepository;

    public ShopOwnerProfileController(
            ShopOwnerProfileService profileService,
            ShopOwnerOtpService otpService,
            UserRepository userRepository) {

        this.profileService = profileService;
        this.otpService = otpService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ShopOwnerProfileResponse getProfile(Principal principal) {
        return profileService.getProfile(principal.getName());
    }

    @PutMapping
    public ShopOwnerProfileResponse updateProfile(
            Principal principal,
            @RequestBody ShopOwnerProfileRequest request) {

        return profileService.updateProfile(
                principal.getName(), request
        );
    }

    @PostMapping(
            value = "/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ShopOwnerProfileResponse uploadProfileImage(
            Principal principal,
            @RequestPart("file") MultipartFile file) {

        return profileService.uploadProfileImage(
                principal.getName(), file
        );
    }

    @PostMapping("/email/send-otp")
    public ResponseEntity<?> sendEmailOtp(
            Authentication authentication) {

        AppUser user = getAuthenticatedShopOwner(authentication);
        otpService.sendEmailOtp(user.getId());

        return ResponseEntity.ok(
                Map.of("message", "Email OTP sent successfully.")
        );
    }

    @PostMapping("/email/verify-otp")
    public ResponseEntity<?> verifyEmailOtp(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        AppUser user = getAuthenticatedShopOwner(authentication);

        otpService.verifyEmailOtp(
                user.getId(), request.get("otp")
        );

        return ResponseEntity.ok(
                Map.of("message", "Email verified successfully.")
        );
    }

    // Existing MSG91 endpoints preserved.
    @PostMapping("/phone/send-otp")
    public ResponseEntity<?> sendPhoneOtp(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        AppUser user = getAuthenticatedShopOwner(authentication);

        String countryCode = request.get("countryCode");

        if (countryCode == null || countryCode.isBlank()) {
            throw new IllegalArgumentException(
                    "Please select your country calling code."
            );
        }

        otpService.sendPhoneOtp(user.getId(), countryCode);

        return ResponseEntity.ok(
                Map.of("message", "Phone OTP sent successfully.")
        );
    }

    @PostMapping("/phone/verify-otp")
    public ResponseEntity<?> verifyPhoneOtp(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        AppUser user = getAuthenticatedShopOwner(authentication);

        otpService.verifyPhoneOtp(
                user.getId(), request.get("otp")
        );

        return ResponseEntity.ok(
                Map.of("message", "Phone verified successfully.")
        );
    }

    @PostMapping(
            value = "/identity-document",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ShopOwnerProfileResponse uploadIdentityDocument(
            Authentication authentication,
            @RequestPart("document") MultipartFile document,
            @RequestParam("idType") String idType) {

        AppUser user = getAuthenticatedShopOwner(authentication);

        return profileService.uploadIdentityDocument(
                user.getEmail(), document, idType
        );
    }

    // =========================================
    // REVIEW OWN IDENTITY DOCUMENT
    // =========================================

    @GetMapping("/identity-document")
    public ResponseEntity<byte[]> reviewIdentityDocument(
            Authentication authentication) {

        AppUser user = getAuthenticatedShopOwner(authentication);

        IdentityDocumentFile document =
                profileService.getOwnerIdentityDocument(
                        user.getEmail()
                );

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        document.contentType()
                ))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" +
                                document.filename() + "\""
                )
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header("X-Content-Type-Options", "nosniff")
                .body(document.content());
    }

    private AppUser getAuthenticatedShopOwner(
            Authentication authentication) {

        if (authentication == null) {
            throw new IllegalStateException(
                    "Authentication required."
            );
        }

        AppUser user = userRepository.findByEmail(
                authentication.getName()
        );

        if (user == null || user.getRole() != UserRole.SHOP_OWNER) {
            throw new IllegalStateException(
                    "Only shop owners can access this feature."
            );
        }

        return user;
    }
}
