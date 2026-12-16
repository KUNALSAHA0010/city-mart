package com.citymart.service;

import com.citymart.dto.AdminShopOwnerVerificationResponse;
import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.ShopOwnerVerificationStatus;
import com.citymart.repository.ShopOwnerProfileRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminShopOwnerVerificationService {

    private final ShopOwnerProfileRepository profileRepository;
    private final ShopOwnerProfileService profileService;

    public AdminShopOwnerVerificationService(
            ShopOwnerProfileRepository profileRepository,
            ShopOwnerProfileService profileService) {

        this.profileRepository = profileRepository;
        this.profileService = profileService;
    }

    @Transactional(readOnly = true)
    public List<AdminShopOwnerVerificationResponse> getPendingApplications() {

        return profileRepository
                .findAllByVerificationStatusOrderBySubmittedAtAsc(
                        ShopOwnerVerificationStatus.PENDING
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminShopOwnerVerificationResponse getApplication(Long ownerId) {

        ShopOwnerProfile profile = getProfile(ownerId);

        return mapToResponse(profile);
    }

    public ShopOwnerProfileService.IdentityDocumentFile
    getIdentityDocument(Long ownerId) {

        return profileService.getAdminIdentityDocument(ownerId);
    }

    @Transactional
    public AdminShopOwnerVerificationResponse approveApplication(Long ownerId) {

        ShopOwnerProfile profile = getProfile(ownerId);

        if (profile.getVerificationStatus()
                != ShopOwnerVerificationStatus.PENDING) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending applications can be approved."
            );
        }

        profile.setVerificationStatus(
                ShopOwnerVerificationStatus.APPROVED
        );

        profile.setRejectionReason(null);
        profile.setReviewedAt(LocalDateTime.now());

        return mapToResponse(profileRepository.save(profile));
    }

    @Transactional
    public AdminShopOwnerVerificationResponse rejectApplication(
            Long ownerId,
            String reason) {

        if (reason == null || reason.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection reason is required."
            );
        }

        ShopOwnerProfile profile = getProfile(ownerId);

        if (profile.getVerificationStatus()
                != ShopOwnerVerificationStatus.PENDING) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending applications can be rejected."
            );
        }

        profile.setVerificationStatus(
                ShopOwnerVerificationStatus.REJECTED
        );

        profile.setRejectionReason(reason.trim());
        profile.setReviewedAt(LocalDateTime.now());

        return mapToResponse(profileRepository.save(profile));
    }

    private ShopOwnerProfile getProfile(Long ownerId) {

        return profileRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shop owner application not found."
                ));
    }

    private AdminShopOwnerVerificationResponse mapToResponse(
            ShopOwnerProfile profile) {

        return new AdminShopOwnerVerificationResponse(
                profile.getUser().getId(),
                profile.getUser().getPublicId(),
                profile.getUser().getName(),
                profile.getUser().getEmail(),
                profile.getUser().getPhoneNumber(),
                profile.getProfileImageUrl(),
                profile.getAddress(),
                profile.getCity(),
                profile.getState(),
                profile.getPostalCode(),
                profile.getCountry(),
                profile.getIdType(),
                profile.getIdDocumentUrl() != null
                        && !profile.getIdDocumentUrl().isBlank(),
                profile.getVerificationStatus(),
                profile.getRejectionReason(),
                profile.getSubmittedAt(),
                profile.getReviewedAt()
        );
    }
}