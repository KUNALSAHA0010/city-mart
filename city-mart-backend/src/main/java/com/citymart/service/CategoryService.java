
package com.citymart.service;

import com.citymart.entity.Category;
import com.citymart.repository.CategoryRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Get all active categories
    public List<Category> getActiveCategories() {
        return categoryRepository.findAllByActiveTrueOrderByNameAsc();
    }
}
