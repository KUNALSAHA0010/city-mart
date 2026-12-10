
package com.citymart.controller;

import com.citymart.dto.StoreResponse;
import com.citymart.service.PublicStoreService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stores")
@CrossOrigin(origins = "http://localhost:5173")
public class PublicStoreController {

    private final PublicStoreService publicStoreService;

    public PublicStoreController(PublicStoreService publicStoreService) {
        this.publicStoreService = publicStoreService;
    }

    // Get all approved stores
    @GetMapping
    public List<StoreResponse> getApprovedStores() {
        return publicStoreService.getApprovedStores();
    }

    // Get one approved store
    @GetMapping("/{id}")
    public StoreResponse getApprovedStore(@PathVariable Long id) {
        return publicStoreService.getApprovedStore(id);
    }

    // Search approved stores by city, area, state or postal code
    @GetMapping("/search")
    public List<StoreResponse> searchStores(
            @RequestParam String location) {

        return publicStoreService.searchStores(location);
    }

    // Find approved stores near the customer's GPS location
    @GetMapping("/nearby")
    public List<StoreResponse> getNearbyStores(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(defaultValue = "10") Double radius) {

        return publicStoreService.getNearbyStores(
                latitude, longitude, radius);
    }
}
