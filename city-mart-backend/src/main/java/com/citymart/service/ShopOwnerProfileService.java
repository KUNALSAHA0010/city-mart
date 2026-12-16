
package com.citymart.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.citymart.dto.ShopOwnerProfileRequest;
import com.citymart.dto.ShopOwnerProfileResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.ShopOwnerVerificationStatus;
import com.citymart.entity.UserRole;
import com.citymart.repository.ShopOwnerProfileRepository;
import com.citymart.repository.UserRepository;

@Service
public class ShopOwnerProfileService {

    private final ShopOwnerProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    public ShopOwnerProfileService(
            ShopOwnerProfileRepository profileRepository,
            UserRepository userRepository,
            CloudinaryService cloudinaryService) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.cloudinaryService = cloudinaryService;
    }

    // Get owner profile. Create an empty profile if it doesn't exist.
    @Transactional
    public ShopOwnerProfileResponse getProfile(String email) {

        AppUser user = getShopOwner(email);

        ShopOwnerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        return mapToResponse(profile);
    }

    // Create or update owner profile.
    @Transactional
    public ShopOwnerProfileResponse updateProfile(
            String email,
            ShopOwnerProfileRequest request) {

        AppUser user = getShopOwner(email);

        ShopOwnerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        profile.setAddress(request.address());
        profile.setCity(request.city());
        profile.setState(request.state());
        profile.setPostalCode(request.postalCode());
        profile.setCountry(request.country());
        profile.setIdType(request.idType());

        return mapToResponse(profileRepository.save(profile));
    }

    private AppUser getShopOwner(String email) {

        AppUser user = userRepository.findByEmail(email);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User account not found"
            );
        }

        if (user.getRole() != UserRole.SHOP_OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only shop owners can access this profile"
            );
        }

        return user;
    }

    private ShopOwnerProfile createProfile(AppUser user) {

        ShopOwnerProfile profile = new ShopOwnerProfile();
        profile.setUser(user);

        return profileRepository.save(profile);
    }

    private ShopOwnerProfileResponse mapToResponse(
            ShopOwnerProfile profile) {

        AppUser user = profile.getUser();

        return new ShopOwnerProfileResponse(
                user.getId(),
                user.getPublicId(),
                user.getName(),
                user.getEmail(),
                user.getPhoneNumber(),

                profile.getProfileImageUrl(),
                profile.getAddress(),
                profile.getCity(),
                profile.getState(),
                profile.getPostalCode(),
                profile.getCountry(),
                profile.getIdType(),

                profile.isEmailVerified(),
                profile.isPhoneVerified(),

                profile.getIdDocumentUrl() != null
                        && !profile.getIdDocumentUrl().isBlank(),

                profile.getVerificationStatus(),
                profile.getRejectionReason(),

                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }

    // Upload public profile picture. Existing behavior preserved.
    @Transactional
    public ShopOwnerProfileResponse uploadProfileImage(
            String email,
            MultipartFile file) {

        AppUser user = getShopOwner(email);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a profile picture."
            );
        }

        ShopOwnerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        try {
            Map<String, String> uploaded =
                    cloudinaryService.uploadImage(
                            file,
                            "shop-owners/" + user.getId() + "/profile"
                    );

            profile.setProfileImageUrl(uploaded.get("url"));

            return mapToResponse(profileRepository.save(profile));

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Profile picture upload failed."
            );
        }
    }

    // Submit or resubmit identity document.
    @Transactional
    public ShopOwnerProfileResponse uploadIdentityDocument(
            String email,
            MultipartFile document,
            String idType) {

        AppUser user = getShopOwner(email);

        if (idType == null || idType.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an identity document type."
            );
        }

        ShopOwnerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        ShopOwnerVerificationStatus status =
                profile.getVerificationStatus();

        if (status == ShopOwnerVerificationStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Your identity document is already awaiting admin review."
            );
        }

        if (status == ShopOwnerVerificationStatus.APPROVED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Your identity verification is already approved."
            );
        }

        try {
            Map<String, String> uploaded =
                    cloudinaryService.uploadIdentityDocument(
                            document,
                            "shop-owners/" + user.getId() + "/identity"
                    );

            // Store private Cloudinary metadata, never a public URL.
            profile.setIdDocumentUrl(uploaded.get("publicId"));
            profile.setIdDocumentResourceType(
                    uploaded.get("resourceType")
            );
            profile.setIdDocumentFormat(uploaded.get("format"));

            profile.setIdType(idType);

            // Submit the application for admin review.
            profile.setVerificationStatus(
                    ShopOwnerVerificationStatus.PENDING
            );

            profile.setSubmittedAt(LocalDateTime.now());
            profile.setReviewedAt(null);
            profile.setRejectionReason(null);

            return mapToResponse(profileRepository.save(profile));

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Identity document upload failed."
            );
        }
    }

    // File data returned to the controller for authenticated delivery.
    public record IdentityDocumentFile(
            byte[] content,
            String contentType,
            String filename
    ) {
    }

    // Owner can review their own submitted document.
    @Transactional(readOnly = true)
    public IdentityDocumentFile getOwnerIdentityDocument(String email) {

        AppUser user = getShopOwner(email);

        ShopOwnerProfile profile = profileRepository
                .findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Owner profile not found."
                ));

        return downloadDocument(profile);
    }

    // Admin can review a particular owner's document.
    // Admin authorization must be enforced by the controller.
    @Transactional(readOnly = true)
    public IdentityDocumentFile getAdminIdentityDocument(Long ownerId) {

        ShopOwnerProfile profile = profileRepository
                .findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Owner verification application not found."
                ));

        return downloadDocument(profile);
    }

    private IdentityDocumentFile downloadDocument(
            ShopOwnerProfile profile) {

        String publicId = profile.getIdDocumentUrl();
        String resourceType = profile.getIdDocumentResourceType();
        String format = profile.getIdDocumentFormat();

        if (publicId == null || publicId.isBlank()
                || resourceType == null || resourceType.isBlank()
                || format == null || format.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Identity document is not available."
            );
        }

        try {
            byte[] content =
                    cloudinaryService.downloadIdentityDocument(
                            publicId,
                            resourceType,
                            format
                    );

            String contentType =
                    cloudinaryService.getIdentityDocumentContentType(
                            format
                    );

            return new IdentityDocumentFile(
                    content,
                    contentType,
                    "identity-document." + format
            );

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to retrieve identity document."
            );
        }
    }
}
