
package com.citymart.repository;

import com.citymart.entity.ShopSlot;
import com.citymart.entity.SlotStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShopSlotRepository extends JpaRepository<ShopSlot, Long> {

    List<ShopSlot> findAllByOwner_IdOrderByCreatedAtDesc(Long ownerId);

    List<ShopSlot> findAllByOwner_IdAndStatus(
            Long ownerId, SlotStatus status);

    long countByOwner_IdAndStatus(Long ownerId, SlotStatus status);

    ShopSlot findByIdAndOwner_Id(Long slotId, Long ownerId);

    // Select and lock one available slot during store creation
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    ShopSlot findFirstByOwner_IdAndStatusOrderByCreatedAtAsc(
            Long ownerId, SlotStatus status);
}
