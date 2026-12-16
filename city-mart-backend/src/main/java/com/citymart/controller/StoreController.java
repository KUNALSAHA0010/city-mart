
package com.citymart.controller;

import com.citymart.dto.StoreRequest;
import com.citymart.dto.StoreResponse;
import com.citymart.dto.StoreImageUploadResponse;
import com.citymart.service.StoreService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shop-owner/stores")
public class StoreController {

    private final StoreService storeService;

    public StoreController(StoreService storeService) {
        this.storeService = storeService;
    }

    // ==========================================
    // CREATE STORE
    // ==========================================

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StoreResponse createStore(
            @Valid @RequestBody StoreRequest request,
            Authentication authentication) {

        return storeService.createStore(request, authentication);
    }

    // ==========================================
    // GET ALL STORES OF LOGGED-IN OWNER
    // ==========================================

    @GetMapping("/my")
    public List<StoreResponse> getMyStores(
            Authentication authentication) {

        return storeService.getMyStores(authentication);
    }

    // ==========================================
    // GET SINGLE STORE
    // ==========================================

    @GetMapping("/{storeId}")
    public StoreResponse getMyStore(
            @PathVariable Long storeId,
            Authentication authentication) {

        return storeService.getMyStore(storeId, authentication);
    }

    // ==========================================
    // UPLOAD STORE IMAGE
    // ==========================================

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

    // ==========================================
    // DELETE STORE IMAGE
    // ==========================================

    @DeleteMapping("/{storeId}/images/{imageType}")
    public Map<String, String> deleteStoreImage(
            @PathVariable Long storeId,
            @PathVariable String imageType,
            Authentication authentication) {

        return storeService.deleteStoreImage(
                storeId,
                imageType,
                authentication
        );
    }

    // ==========================================
    // COMPLETE BASIC STORE SETUP
    // ==========================================

    @PutMapping("/{storeId}/complete")
    public StoreResponse completeStore(
            @PathVariable Long storeId,
            Authentication authentication) {

        return storeService.completeStore(storeId, authentication);
    }

    // ==========================================
    // UPDATE STORE
    // ==========================================

    @PutMapping("/{storeId}")
    public StoreResponse updateStore(
            @PathVariable Long storeId,
            @Valid @RequestBody StoreRequest request,
            Authentication authentication) {

        return storeService.updateStore(
                storeId,
                request,
                authentication
        );
    }
}
