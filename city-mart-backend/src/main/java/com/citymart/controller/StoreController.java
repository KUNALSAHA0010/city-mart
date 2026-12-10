
package com.citymart.controller;

import com.citymart.dto.StoreRequest;
import com.citymart.dto.StoreResponse;
import com.citymart.service.StoreService;
import com.citymart.service.CloudinaryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.citymart.dto.StoreImageUploadResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/shop-owner/stores")
public class StoreController {

    private final StoreService storeService;
    private final CloudinaryService cloudinaryService;

    public StoreController(
            StoreService storeService,
            CloudinaryService cloudinaryService) {

        this.storeService = storeService;
        this.cloudinaryService = cloudinaryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StoreResponse createStore(
            @Valid @RequestBody StoreRequest request,
            Authentication authentication) {

        return storeService.createStore(request, authentication);
    }

    @GetMapping("/my")
    public List<StoreResponse> getMyStores(
            Authentication authentication) {

        return storeService.getMyStores(authentication);
    }

    @GetMapping("/{storeId}")
    public StoreResponse getMyStore(
            @PathVariable Long storeId,
            Authentication authentication) {

        return storeService.getMyStore(storeId, authentication);
    }
    
    @PostMapping("/{storeId}/images")
    public StoreImageUploadResponse uploadStoreImage(
            @PathVariable Long storeId,
            @RequestParam("imageType") String imageType,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        return storeService.uploadStoreImage(
                storeId,
                imageType,
                file,
                authentication
        );
    }
}
