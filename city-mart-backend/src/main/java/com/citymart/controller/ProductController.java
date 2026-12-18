
package com.citymart.controller;

import com.citymart.dto.ProductRequest;
import com.citymart.dto.ProductResponse;
import com.citymart.service.ProductManagementService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shop-owner/stores/{storeId}/products")
public class ProductController {

    private final ProductManagementService productManagementService;

    public ProductController(
            ProductManagementService productManagementService) {

        this.productManagementService = productManagementService;
    }

    // ==========================================
    // CREATE PRODUCT
    // ==========================================

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @PathVariable Long storeId,
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        ProductResponse response =
                productManagementService.createProduct(
                        storeId,
                        request,
                        authentication
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // ==========================================
    // GET ALL PRODUCTS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getStoreProducts(
            @PathVariable Long storeId,
            Authentication authentication) {

        List<ProductResponse> products =
                productManagementService.getStoreProducts(
                        storeId,
                        authentication
                );

        return ResponseEntity.ok(products);
    }

    // ==========================================
    // GET AVAILABLE PRODUCTS
    // ==========================================

    @GetMapping("/available")
    public ResponseEntity<List<ProductResponse>> getAvailableProducts(
            @PathVariable Long storeId,
            Authentication authentication) {

        List<ProductResponse> products =
                productManagementService.getAvailableProducts(
                        storeId,
                        authentication
                );

        return ResponseEntity.ok(products);
    }

    // ==========================================
    // GET SINGLE PRODUCT
    // ==========================================

    @GetMapping("/{productId}")
    public ResponseEntity<ProductResponse> getProduct(
            @PathVariable Long storeId,
            @PathVariable Long productId,
            Authentication authentication) {

        ProductResponse response =
                productManagementService.getProduct(
                        storeId,
                        productId,
                        authentication
                );

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // UPDATE PRODUCT
    // ==========================================

    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long storeId,
            @PathVariable Long productId,
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        ProductResponse response =
                productManagementService.updateProduct(
                        storeId,
                        productId,
                        request,
                        authentication
                );

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // DELETE PRODUCT
    // ==========================================

    @DeleteMapping("/{productId}")
    public ResponseEntity<Map<String, String>> deleteProduct(
            @PathVariable Long storeId,
            @PathVariable Long productId,
            Authentication authentication) {

        productManagementService.deleteProduct(
                storeId,
                productId,
                authentication
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Product deleted successfully."
                )
        );
    }
}
