
package com.citymart.controller;

import com.citymart.dto.AdminShopOwnerResponse;
import com.citymart.service.AdminShopOwnerService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/shop-owners")
@PreAuthorize("hasRole('ADMIN')")
public class AdminShopOwnerController {

    private final AdminShopOwnerService adminShopOwnerService;

    public AdminShopOwnerController(
            AdminShopOwnerService adminShopOwnerService) {
        this.adminShopOwnerService = adminShopOwnerService;
    }

    // Get all shop owners
    @GetMapping
    public List<AdminShopOwnerResponse> getAllShopOwners() {
        return adminShopOwnerService.getAllShopOwners();
    }

    // Get one shop owner
    @GetMapping("/{ownerId}")
    public AdminShopOwnerResponse getShopOwnerById(
            @PathVariable Long ownerId) {
        return adminShopOwnerService.getShopOwnerById(ownerId);
    }
}
