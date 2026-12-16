
package com.citymart.repository;

import com.citymart.entity.CategoryModule;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryModuleRepository
        extends JpaRepository<CategoryModule, Long> {

    List<CategoryModule>
    findAllByCategory_IdOrderByDisplayOrderAsc(Long categoryId);

    List<CategoryModule>
    findAllByCategory_IdAndActiveTrueOrderByDisplayOrderAsc(
            Long categoryId
    );

    CategoryModule findByCategory_IdAndModuleKey(
            Long categoryId,
            String moduleKey
    );

    boolean existsByCategory_IdAndModuleKey(
            Long categoryId,
            String moduleKey
    );

    boolean existsByCategory_IdAndModuleKeyAndIdNot(
            Long categoryId,
            String moduleKey,
            Long id
    );
}
