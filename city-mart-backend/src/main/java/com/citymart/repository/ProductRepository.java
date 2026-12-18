
package com.citymart.repository;

import com.citymart.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByStoreId(Long storeId);

    List<Product> findByStoreIdAndAvailableTrue(Long storeId);

    Optional<Product> findByIdAndStoreId(Long id, Long storeId);

    long countByStoreId(Long storeId);
}
