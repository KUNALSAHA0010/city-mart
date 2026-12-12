
package com.citymart.repository;

import com.citymart.entity.ShopOwnerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopOwnerProfileRepository
        extends JpaRepository<ShopOwnerProfile, Long> {

    ShopOwnerProfile findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}
