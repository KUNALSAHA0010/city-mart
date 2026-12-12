
package com.citymart.repository;

import com.citymart.entity.ShopOwnerOtp;
import com.citymart.entity.ShopOwnerOtpChannel;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ShopOwnerOtpRepository
        extends JpaRepository<ShopOwnerOtp, Long> {

    Optional<ShopOwnerOtp> findFirstByUser_IdAndChannelOrderByCreatedAtDesc(
            Long userId,
            ShopOwnerOtpChannel channel
    );

    void deleteByUser_IdAndChannel(
            Long userId,
            ShopOwnerOtpChannel channel
    );
}
