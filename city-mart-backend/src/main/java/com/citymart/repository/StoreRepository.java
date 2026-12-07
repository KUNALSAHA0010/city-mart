package com.citymart.repository;

import com.citymart.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StoreRepository extends JpaRepository<Store, Long> {

    List<Store> findAllByOwner_Id(Long ownerId);

    Store findByIdAndOwner_Id(Long id, Long ownerId);
}