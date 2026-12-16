
package com.citymart.repository;

import com.citymart.entity.StoreModule;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StoreModuleRepository
        extends JpaRepository<StoreModule, Long> {

    List<StoreModule>
    findAllByStore_IdOrderByCategoryModule_DisplayOrderAsc(
            Long storeId
    );

    StoreModule findByStore_IdAndCategoryModule_Id(
            Long storeId,
            Long categoryModuleId
    );

    boolean existsByStore_IdAndCategoryModule_Id(
            Long storeId,
            Long categoryModuleId
    );

    void deleteAllByStore_Id(Long storeId);
}
