
package com.citymart.controller;

import com.citymart.dto.StoreModuleResponse;
import com.citymart.entity.StoreModuleStatus;
import com.citymart.service.StoreModuleService;

import jakarta.validation.constraints.NotNull;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shop-owner/stores/{storeId}/modules")
public class StoreModuleController {

    private final StoreModuleService storeModuleService;

    public StoreModuleController(
            StoreModuleService storeModuleService
    ) {
        this.storeModuleService = storeModuleService;
    }

    // Get all active modules and their progress for a store
    @GetMapping
    public ResponseEntity<List<StoreModuleResponse>> getStoreModules(
            @PathVariable Long storeId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                storeModuleService.getStoreModules(
                        storeId,
                        authentication
                )
        );
    }

    // Update the progress of a store module
    @PatchMapping("/{moduleId}/status")
    public ResponseEntity<StoreModuleResponse> updateModuleStatus(
            @PathVariable Long storeId,
            @PathVariable Long moduleId,
            @RequestParam @NotNull StoreModuleStatus status,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                storeModuleService.updateModuleStatus(
                        storeId,
                        moduleId,
                        status,
                        authentication
                )
        );
    }
}
