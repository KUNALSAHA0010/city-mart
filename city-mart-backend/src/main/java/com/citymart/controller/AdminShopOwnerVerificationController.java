package com.citymart.controller;

import com.citymart.dto.AdminShopOwnerVerificationResponse;
import com.citymart.dto.ShopOwnerVerificationDecisionRequest;
import com.citymart.service.AdminShopOwnerVerificationService;
import com.citymart.service.ShopOwnerProfileService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/shop-owner-verifications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminShopOwnerVerificationController {

    private final AdminShopOwnerVerificationService verificationService;

    public AdminShopOwnerVerificationController(
            AdminShopOwnerVerificationService verificationService) {
        this.verificationService = verificationService;
    }

    @GetMapping("/pending")
    public List<AdminShopOwnerVerificationResponse> getPendingApplications() {
        return verificationService.getPendingApplications();
    }

    @GetMapping("/{ownerId}")
    public AdminShopOwnerVerificationResponse getApplication(
            @PathVariable Long ownerId) {
        return verificationService.getApplication(ownerId);
    }

    @GetMapping("/{ownerId}/document")
    public ResponseEntity<byte[]> getIdentityDocument(
            @PathVariable Long ownerId) {

        ShopOwnerProfileService.IdentityDocumentFile document =
                verificationService.getIdentityDocument(ownerId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(document.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + document.filename() + "\""
                )
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header("X-Content-Type-Options", "nosniff")
                .body(document.content());
    }

    @PutMapping("/{ownerId}/approve")
    public AdminShopOwnerVerificationResponse approveApplication(
            @PathVariable Long ownerId) {

        return verificationService.approveApplication(ownerId);
    }

    @PutMapping("/{ownerId}/reject")
    public AdminShopOwnerVerificationResponse rejectApplication(
            @PathVariable Long ownerId,
            @RequestBody ShopOwnerVerificationDecisionRequest request) {

        return verificationService.rejectApplication(
                ownerId,
                request.reason()
        );
    }
}