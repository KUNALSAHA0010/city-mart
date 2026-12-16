
package com.citymart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;

public interface StoreRepository extends JpaRepository<Store, Long> {

    // Owner methods
    List<Store> findAllByOwner_Id(Long ownerId);

    Store findByIdAndOwner_Id(Long id, Long ownerId);

    // Store status methods
    List<Store> findAllByStatus(StoreStatus status);

    Store findByIdAndStatus(Long id, StoreStatus status);

    // Public location search
    List<Store> findAllByStatusAndCityContainingIgnoreCase(
            StoreStatus status, String city);

    List<Store> findAllByStatusAndStateContainingIgnoreCase(
            StoreStatus status, String state);

    List<Store> findAllByStatusAndPostalCodeContaining(
            StoreStatus status, String postalCode);

    List<Store> findAllByStatusAndAddressContainingIgnoreCase(
            StoreStatus status, String address);

    // Slot management
    boolean existsBySlot_Id(Long slotId);

    Store findBySlot_Id(Long slotId);
    
    boolean existsByPublicId(String publicId);
}
