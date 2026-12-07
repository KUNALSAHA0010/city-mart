package com.citymart.controller;

import com.citymart.dto.StoreRequest;
import com.citymart.dto.StoreResponse;
import com.citymart.service.StoreService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shop-owner/stores")
public class StoreController {

    private final StoreService storeService;

    public StoreController(StoreService storeService) {
        this.storeService = storeService;
    }

    // Create a new store
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StoreResponse createStore(
            @Valid @RequestBody StoreRequest request,
            Authentication authentication) {

        return storeService.createStore(request, authentication);
    }

    // Get all stores belonging to the logged-in owner
    @GetMapping("/my")
    public List<StoreResponse> getMyStores(
            Authentication authentication) {

        return storeService.getMyStores(authentication);
    }

    // Get one store belonging to the logged-in owner
    @GetMapping("/{storeId}")
    public StoreResponse getMyStore(
            @PathVariable Long storeId,
            Authentication authentication) {

        return storeService.getMyStore(storeId, authentication);
    }
}