
package com.citymart.service;

import com.citymart.dto.CategoryModuleRequest;
import com.citymart.dto.CategoryModuleResponse;

import com.citymart.entity.Category;
import com.citymart.entity.CategoryModule;

import com.citymart.repository.CategoryModuleRepository;
import com.citymart.repository.CategoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class AdminCategoryModuleService {

    private final CategoryModuleRepository categoryModuleRepository;
    private final CategoryRepository categoryRepository;

    public AdminCategoryModuleService(
            CategoryModuleRepository categoryModuleRepository,
            CategoryRepository categoryRepository
    ) {
        this.categoryModuleRepository = categoryModuleRepository;
        this.categoryRepository = categoryRepository;
    }

    // ==========================================
    // GET ALL MODULES FOR A CATEGORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<CategoryModuleResponse> getCategoryModules(Long categoryId) {

        Category category = findCategory(categoryId);

        return categoryModuleRepository
                .findAllByCategory_IdOrderByDisplayOrderAsc(categoryId)
                .stream()
                .map(module -> convertToResponse(module, category))
                .toList();
    }

    // ==========================================
    // CREATE CATEGORY MODULE
    // ==========================================

    @Transactional
    public CategoryModuleResponse createModule(
            Long categoryId,
            CategoryModuleRequest request
    ) {

        Category category = findCategory(categoryId);

        String moduleKey = normalizeModuleKey(request.moduleKey());

        if (categoryModuleRepository.existsByCategory_IdAndModuleKey(
                categoryId,
                moduleKey
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This module already exists for the selected category."
            );
        }

        CategoryModule module = new CategoryModule();

        module.setCategory(category);
        module.setModuleKey(moduleKey);
        module.setModuleName(request.moduleName().trim());
        module.setDescription(request.description());
        module.setRequired(request.required());
        module.setActive(request.active());
        module.setDisplayOrder(request.displayOrder());

        CategoryModule savedModule =
                categoryModuleRepository.save(module);

        return convertToResponse(savedModule, category);
    }

    // ==========================================
    // UPDATE CATEGORY MODULE
    // ==========================================

    @Transactional
    public CategoryModuleResponse updateModule(
            Long categoryId,
            Long moduleId,
            CategoryModuleRequest request
    ) {

        Category category = findCategory(categoryId);
        CategoryModule module = findModule(moduleId);

        if (!module.getCategory().getId().equals(categoryId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Module does not belong to this category."
            );
        }

        String moduleKey = normalizeModuleKey(request.moduleKey());

        if (categoryModuleRepository
                .existsByCategory_IdAndModuleKeyAndIdNot(
                        categoryId,
                        moduleKey,
                        moduleId
                )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another module already uses this key in this category."
            );
        }

        module.setModuleKey(moduleKey);
        module.setModuleName(request.moduleName().trim());
        module.setDescription(request.description());
        module.setRequired(request.required());
        module.setActive(request.active());
        module.setDisplayOrder(request.displayOrder());

        CategoryModule savedModule =
                categoryModuleRepository.save(module);

        return convertToResponse(savedModule, category);
    }

    // ==========================================
    // UPDATE MODULE ACTIVE STATUS
    // ==========================================

    @Transactional
    public CategoryModuleResponse updateModuleStatus(
            Long categoryId,
            Long moduleId,
            boolean active
    ) {

        Category category = findCategory(categoryId);
        CategoryModule module = findModule(moduleId);

        if (!module.getCategory().getId().equals(categoryId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Module does not belong to this category."
            );
        }

        module.setActive(active);

        CategoryModule savedModule =
                categoryModuleRepository.save(module);

        return convertToResponse(savedModule, category);
    }

    // ==========================================
    // FIND CATEGORY
    // ==========================================

    private Category findCategory(Long categoryId) {

        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found."
                ));
    }

    // ==========================================
    // FIND MODULE
    // ==========================================

    private CategoryModule findModule(Long moduleId) {

        return categoryModuleRepository.findById(moduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category module not found."
                ));
    }

    // ==========================================
    // NORMALIZE MODULE KEY
    // ==========================================

    private String normalizeModuleKey(String moduleKey) {

        return moduleKey.trim()
                .toUpperCase(Locale.ROOT)
                .replaceAll("\\s+", "_");
    }

    // ==========================================
    // CONVERT TO RESPONSE
    // ==========================================

    private CategoryModuleResponse convertToResponse(
            CategoryModule module,
            Category category
    ) {

        return new CategoryModuleResponse(
                module.getId(),
                category.getId(),
                category.getName(),
                module.getModuleKey(),
                module.getModuleName(),
                module.getDescription(),
                module.isRequired(),
                module.isActive(),
                module.getDisplayOrder(),
                module.getCreatedAt(),
                module.getUpdatedAt()
        );
    }
}
