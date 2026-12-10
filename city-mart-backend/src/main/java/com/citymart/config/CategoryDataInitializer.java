
package com.citymart.config;

import com.citymart.entity.Category;
import com.citymart.repository.CategoryRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CategoryDataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public CategoryDataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {

        createCategory("Grocery", "grocery");
        createCategory("Fashion", "fashion");
        createCategory("Electronics", "electronics");
        createCategory("Restaurants", "restaurants");
        createCategory("Medical", "medical");
        createCategory("Beauty", "beauty");
        createCategory("Services", "services");
        createCategory("Other Shops", "other-shops");
    }

    private void createCategory(String name, String slug) {

        if (!categoryRepository.existsBySlug(slug)) {

            Category category = new Category();

            category.setName(name);
            category.setSlug(slug);
            category.setActive(true);

            categoryRepository.save(category);
        }
    }
}
