package com.citymart.repository;

import com.citymart.entity.ShopOwnerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ShopOwnerProfileRepository
        extends JpaRepository<ShopOwnerProfile, Long> {

}
