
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

    // View all stores
    @GetMapping
    public List<StoreResponse> getAllStores() {
        return adminStoreService.getAllStores();
    }

    // View a specific store
    @GetMapping("/{storeId}")
    public StoreResponse getStoreById(
            @PathVariable Long storeId) {
        return adminStoreService.getStoreById(storeId);
    }
}
