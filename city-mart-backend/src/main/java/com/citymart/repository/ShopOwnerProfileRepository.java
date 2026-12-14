package com.citymart.repository;

import com.citymart.entity.ShopOwnerProfile;
import com.citymart.entity.ShopOwnerVerificationStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShopOwnerProfileRepository
        extends JpaRepository<ShopOwnerProfile, Long> {

    ShopOwnerProfile findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    List<ShopOwnerProfile>
    findAllByVerificationStatusOrderBySubmittedAtAsc(
            ShopOwnerVerificationStatus status
    );

    List<ShopOwnerProfile> findAllByUser_IdIn(List<Long> userIds);
}