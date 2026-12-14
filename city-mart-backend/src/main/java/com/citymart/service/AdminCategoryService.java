
package com.citymart.service;

import com.citymart.dto.CategoryRequest;
import com.citymart.entity.Category;
import com.citymart.repository.CategoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;

    public AdminCategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAllByOrderByNameAsc();
    }

    @Transactional
    public Category createCategory(CategoryRequest request) {

        String name = request.name().trim();
        String slug = normalizeSlug(request.slug());

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A category with this name already exists"
            );
        }

        if (categoryRepository.existsBySlug(slug)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A category with this slug already exists"
            );
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setActive(true);

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(Long id, CategoryRequest request) {

        Category category = findCategory(id);

        String name = request.name().trim();
        String slug = normalizeSlug(request.slug());

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another category already uses this name"
            );
        }

        if (categoryRepository.existsBySlugAndIdNot(slug, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another category already uses this slug"
            );
        }

        category.setName(name);
        category.setSlug(slug);

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategoryStatus(Long id, boolean active) {

        Category category = findCategory(id);
        category.setActive(active);

        return categoryRepository.save(category);
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));
    }

    private String normalizeSlug(String slug) {

        return slug.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", "-");
    }
}
