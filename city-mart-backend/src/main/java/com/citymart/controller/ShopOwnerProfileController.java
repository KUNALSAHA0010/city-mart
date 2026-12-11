
package com.citymart.controller;

import com.citymart.dto.ShopOwnerProfileRequest;
import com.citymart.dto.ShopOwnerProfileResponse;
import com.citymart.service.ShopOwnerProfileService;

import org.springframework.web.bind.annotation.*;
import java.security.Principal;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/shop-owner/profile")
public class ShopOwnerProfileController {

    private final ShopOwnerProfileService profileService;

    public ShopOwnerProfileController(
            ShopOwnerProfileService profileService) {
        this.profileService = profileService;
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
                principal.getName(),
                request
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
    	            principal.getName(),
    	            file
    	    );
    	}
}
