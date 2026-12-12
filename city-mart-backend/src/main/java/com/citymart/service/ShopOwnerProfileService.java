
package com.citymart.service;

import com.citymart.dto.ShopOwnerProfileRequest;
import com.citymart.dto.ShopOwnerProfileResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.UserRole;
import com.citymart.repository.ShopOwnerProfileRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.web.multipart.MultipartFile;
import com.citymart.service.CloudinaryService;
import java.io.IOException;
import java.util.Map;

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

        // Profile edits do not automatically verify the owner.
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
	
	    try {
	        Map<String, String> uploaded =
	                cloudinaryService.uploadIdentityDocument(
	                        document,
	                        "shop-owners/" + user.getId() + "/identity"
	                );
	
	        // Store the private asset's public ID, not a public URL.
	        profile.setIdDocumentUrl(uploaded.get("publicId"));
	        profile.setIdType(idType);
	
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

}
