
package com.citymart.repository;

import com.citymart.entity.StoreProduct;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StoreProductRepository
        extends JpaRepository<StoreProduct, Long> {

    List<StoreProduct> findAllByStore_IdOrderByCreatedAtDesc(Long storeId);

    List<StoreProduct> findAllByStore_IdAndActiveTrueOrderByCreatedAtDesc(
            Long storeId
    );

    List<StoreProduct> findAllByStore_IdAndAvailableTrueAndActiveTrue(
            Long storeId
    );

    StoreProduct findByIdAndStore_Id(Long id, Long storeId);

    boolean existsByStore_IdAndSku(Long storeId, String sku);

    long countByStore_IdAndActiveTrue(Long storeId);
}
