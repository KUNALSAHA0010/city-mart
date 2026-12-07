package com.citymart.controller;

import com.citymart.dto.StoreResponse;
import com.citymart.service.AdminStoreService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/stores")
public class AdminStoreController {

    private final AdminStoreService adminStoreService;

    public AdminStoreController(AdminStoreService adminStoreService) {
        this.adminStoreService = adminStoreService;
    }

    // View pending stores
    @GetMapping("/pending")
    public List<StoreResponse> getPendingStores() {
        return adminStoreService.getPendingStores();
    }

    // View all stores
    @GetMapping
    public List<StoreResponse> getAllStores() {
        return adminStoreService.getAllStores();
    }

    // Approve store
    @PutMapping("/{storeId}/approve")
    public StoreResponse approveStore(@PathVariable Long storeId) {
        return adminStoreService.approveStore(storeId);
    }

    // Reject store
    @PutMapping("/{storeId}/reject")
    public StoreResponse rejectStore(@PathVariable Long storeId) {
        return adminStoreService.rejectStore(storeId);
    }
}