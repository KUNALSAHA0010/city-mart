package com.citymart.service;

import com.citymart.dto.AdminShopOwnerResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.UserRole;
import com.citymart.repository.ShopOwnerProfileRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminShopOwnerService {

    private final UserRepository userRepository;
    private final ShopOwnerProfileRepository profileRepository;

    public AdminShopOwnerService(
            UserRepository userRepository,
            ShopOwnerProfileRepository profileRepository) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminShopOwnerResponse> getAllShopOwners() {

        List<AppUser> owners =
                userRepository.findAllByRoleOrderByCreatedAtDesc(
                        UserRole.SHOP_OWNER
                );

        if (owners.isEmpty()) {
            return List.of();
        }

        List<Long> ownerIds = owners.stream()
                .map(AppUser::getId)
                .toList();

        Map<Long, ShopOwnerProfile> profiles =
                profileRepository.findAllByUser_IdIn(ownerIds)
                        .stream()
                        .collect(Collectors.toMap(
                                profile -> profile.getUser().getId(),
                                Function.identity()
                        ));

        return owners.stream()
                .map(owner -> mapToResponse(
                        owner,
                        profiles.get(owner.getId())
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminShopOwnerResponse getShopOwnerById(Long ownerId) {

        AppUser owner = userRepository.findById(ownerId)
                .filter(user -> user.getRole() == UserRole.SHOP_OWNER)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shop owner not found."
                ));

        ShopOwnerProfile profile =
                profileRepository.findByUserId(ownerId);

        return mapToResponse(owner, profile);
    }

    private AdminShopOwnerResponse mapToResponse(
            AppUser owner,
            ShopOwnerProfile profile) {
    	
    	AppUser user = userRepository.findById(owner.getId())
    	        .orElseThrow(() -> new RuntimeException("User not found"));

        return new AdminShopOwnerResponse(
                owner.getId(),
                user.getPublicId(),
                owner.getName(),
                owner.getEmail(),
                owner.getPhoneNumber(),

                profile != null
                        ? profile.getProfileImageUrl()
                        : null,

                profile != null ? profile.getAddress() : null,
                profile != null ? profile.getCity() : null,
                profile != null ? profile.getState() : null,
                profile != null ? profile.getPostalCode() : null,
                profile != null ? profile.getCountry() : null,

                profile != null && profile.isEmailVerified(),
                profile != null && profile.isPhoneVerified(),

                profile != null
                        ? profile.getVerificationStatus()
                        : null,

                owner.getCreatedAt()
        );
    }
}