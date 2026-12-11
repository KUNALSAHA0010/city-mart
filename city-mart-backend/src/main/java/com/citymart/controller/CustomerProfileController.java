
package com.citymart.controller;

import com.citymart.dto.CustomerProfileRequest;
import com.citymart.dto.CustomerProfileResponse;
import com.citymart.service.CustomerProfileService;

import org.springframework.web.bind.annotation.*;
import java.security.Principal;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/customer/profile")
public class CustomerProfileController {

    private final CustomerProfileService profileService;

    public CustomerProfileController(
            CustomerProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public CustomerProfileResponse getProfile(Principal principal) {
        return profileService.getProfile(principal.getName());
    }

    @PutMapping
    public CustomerProfileResponse updateProfile(
            Principal principal,
            @RequestBody CustomerProfileRequest request) {

        return profileService.updateProfile(
                principal.getName(),
                request
        );
    }
    
    @PostMapping(
    	    value = "/image",
    	    consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    	)
    	public CustomerProfileResponse uploadProfileImage(
    	        Principal principal,
    	        @RequestPart("file") MultipartFile file) {

    	    return profileService.uploadProfileImage(
    	            principal.getName(),
    	            file
    	    );
    	}
}
