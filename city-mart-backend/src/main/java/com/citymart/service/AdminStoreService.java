package com.citymart.service;

import com.citymart.dto.StoreResponse;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.repository.StoreRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AdminStoreService {

    private final StoreRepository storeRepository;

    public AdminStoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // View all pending stores
    public List<StoreResponse> getPendingStores() {
        return storeRepository.findAllByStatus(StoreStatus.PENDING)
                .stream()
                .map(store -> convertToResponse(store, "Pending store"))
                .toList();
    }

    // View all stores
    public List<StoreResponse> getAllStores() {
        return storeRepository.findAll()
                .stream()
                .map(store -> convertToResponse(store, "Store details"))
                .toList();
    }

    // Approve a store
    public StoreResponse approveStore(Long storeId) {
        Store store = findStore(storeId);

        store.setStatus(StoreStatus.APPROVED);

        Store updatedStore = storeRepository.save(store);

        return convertToResponse(updatedStore, "Store approved successfully");
    }

    // Reject a store
    public StoreResponse rejectStore(Long storeId) {
        Store store = findStore(storeId);

        store.setStatus(StoreStatus.REJECTED);

        Store updatedStore = storeRepository.save(store);

        return convertToResponse(updatedStore, "Store rejected successfully");
    }

    private Store findStore(Long storeId) {
        Store store = storeRepository.findById(storeId).orElse(null);

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found"
            );
        }

        return store;
    }



	private StoreResponse convertToResponse(Store store, String message) {
	
	    return new StoreResponse(
	            store.getId(),
	            store.getStoreName(),
	            store.getDescription(),
	            store.getPhoneNumber(),
	            store.getAddress(),
	            store.getCity(),
	            store.getState(),
	            store.getPostalCode(),
	            store.getCountry(),
	
	            store.getCategory().getId(),
	            store.getCategory().getName(),
	
	            store.getLogoUrl(),
	            store.getCoverImageUrl(),
	            store.getStatus(),
	            store.getOwner().getId(),
	            store.getCreatedAt(),
	            message,
	            store.getLatitude(),
	            store.getLongitude(),
	            null
	    );

    }
}