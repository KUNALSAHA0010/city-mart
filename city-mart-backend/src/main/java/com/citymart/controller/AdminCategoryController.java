
package com.citymart.controller;

import com.citymart.dto.CategoryRequest;
import com.citymart.entity.Category;
import com.citymart.service.AdminCategoryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/categories")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryController {

    private final AdminCategoryService adminCategoryService;

    public AdminCategoryController(
            AdminCategoryService adminCategoryService
    ) {
        this.adminCategoryService = adminCategoryService;
    }

    @GetMapping
    public List<Category> getAllCategories() {
        return adminCategoryService.getAllCategories();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Category createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        return adminCategoryService.createCategory(request);
    }

    @PutMapping("/{id}")
    public Category updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return adminCategoryService.updateCategory(id, request);
    }

    @PatchMapping("/{id}/status")
    public Category updateCategoryStatus(
            @PathVariable Long id,
            @RequestParam boolean active
    ) {
        return adminCategoryService.updateCategoryStatus(id, active);
    }
}
