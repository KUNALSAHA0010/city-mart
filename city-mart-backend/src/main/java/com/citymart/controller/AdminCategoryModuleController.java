
package com.citymart.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.citymart.dto.CategoryModuleRequest;
import com.citymart.dto.CategoryModuleResponse;
import com.citymart.service.AdminCategoryModuleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/categories/{categoryId}/modules")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryModuleController {

    private final AdminCategoryModuleService categoryModuleService;

    public AdminCategoryModuleController(
            AdminCategoryModuleService categoryModuleService
    ) {
        this.categoryModuleService = categoryModuleService;
    }

    // Get all modules for a category
    @GetMapping
    public List<CategoryModuleResponse> getCategoryModules(
            @PathVariable Long categoryId
    ) {
        return categoryModuleService.getCategoryModules(categoryId);
    }

    // Create a module for a category
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryModuleResponse createModule(
            @PathVariable Long categoryId,
            @Valid @RequestBody CategoryModuleRequest request
    ) {
        return categoryModuleService.createModule(categoryId, request);
    }

    // Update a category module
    @PutMapping("/{moduleId}")
    public CategoryModuleResponse updateModule(
            @PathVariable Long categoryId,
            @PathVariable Long moduleId,
            @Valid @RequestBody CategoryModuleRequest request
    ) {
        return categoryModuleService.updateModule(
                categoryId, moduleId, request
        );
    }

    // Activate or deactivate a category module
    @PatchMapping("/{moduleId}/status")
    public CategoryModuleResponse updateModuleStatus(
            @PathVariable Long categoryId,
            @PathVariable Long moduleId,
            @RequestParam boolean active
    ) {
        return categoryModuleService.updateModuleStatus(
                categoryId, moduleId, active
        );
    }
}
