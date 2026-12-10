
package com.citymart.controller;

import com.citymart.entity.Category;
import com.citymart.service.CategoryService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // Get all active categories
    @GetMapping
    public List<Category> getCategories() {
        return categoryService.getActiveCategories();
    }
}
