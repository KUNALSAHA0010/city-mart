
package com.citymart.service;

import com.citymart.dto.CustomerProfileRequest;
import com.citymart.dto.CustomerProfileResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.CustomerProfile;
import com.citymart.entity.UserRole;
import com.citymart.repository.CustomerProfileRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.citymart.service.CloudinaryService;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Map;

@Service
public class CustomerProfileService {

    private final CustomerProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    public CustomerProfileService(
            CustomerProfileRepository profileRepository,
            UserRepository userRepository,
            CloudinaryService cloudinaryService) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.cloudinaryService = cloudinaryService;
    }

    @Transactional
    public CustomerProfileResponse getProfile(String email) {

        AppUser user = getCustomer(email);

        CustomerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        return mapToResponse(profile);
    }

    @Transactional
    public CustomerProfileResponse updateProfile(
            String email,
            CustomerProfileRequest request) {

        AppUser user = getCustomer(email);

        CustomerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        profile.setAddress(request.address());
        profile.setCity(request.city());
        profile.setState(request.state());
        profile.setPostalCode(request.postalCode());
        profile.setCountry(request.country());

        return mapToResponse(profileRepository.save(profile));
    }

    private AppUser getCustomer(String email) {

        AppUser user = userRepository.findByEmail(email);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User account not found"
            );
        }

        if (user.getRole() != UserRole.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can access this profile"
            );
        }

        return user;
    }

    private CustomerProfile createProfile(AppUser user) {

        CustomerProfile profile = new CustomerProfile();
        profile.setUser(user);

        return profileRepository.save(profile);
    }

    private CustomerProfileResponse mapToResponse(
            CustomerProfile profile) {

        AppUser user = profile.getUser();

        return new CustomerProfileResponse(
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
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }
    
    @Transactional
    public CustomerProfileResponse uploadProfileImage(
            String email,
            MultipartFile file) {

        AppUser user = getCustomer(email);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a profile picture."
            );
        }

        CustomerProfile profile = profileRepository
                .findById(user.getId())
                .orElseGet(() -> createProfile(user));

        try {
            Map<String, String> uploaded =
                    cloudinaryService.uploadImage(
                            file,
                            "customers/" + user.getId() + "/profile"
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
}
