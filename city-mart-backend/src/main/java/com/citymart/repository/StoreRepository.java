package com.citymart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;

public interface StoreRepository extends JpaRepository<Store, Long> {

    List<Store> findAllByOwner_Id(Long ownerId);

    Store findByIdAndOwner_Id(Long id, Long ownerId);
    
    List<Store> findAllByStatus(StoreStatus status);
    
    Store findByIdAndStatus(Long id, StoreStatus status);
}