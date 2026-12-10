
package com.citymart.service;

import com.citymart.dto.StoreResponse;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.repository.StoreRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class PublicStoreService {

    private final StoreRepository storeRepository;

    public PublicStoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // Get all approved stores
    public List<StoreResponse> getApprovedStores() {
        return storeRepository.findAllByStatus(StoreStatus.APPROVED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get one approved store
    public StoreResponse getApprovedStore(Long id) {
        Store store = storeRepository.findByIdAndStatus(
                id, StoreStatus.APPROVED
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Approved store not found"
            );
        }

        return mapToResponse(store);
    }

    // Search approved stores by location
    public List<StoreResponse> searchStores(String location) {

        if (location == null || location.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location cannot be empty"
            );
        }

        String search = location.trim().toLowerCase(Locale.ROOT);

        return storeRepository.findAllByStatus(StoreStatus.APPROVED)
                .stream()
                .filter(store ->
                        contains(store.getCity(), search)
                        || contains(store.getState(), search)
                        || contains(store.getAddress(), search)
                        || contains(store.getPostalCode(), search)
                )
                .map(this::mapToResponse)
                .toList();
    }

    // Find approved stores within a GPS radius

	public List<StoreResponse> getNearbyStores(
	        Double latitude,
	        Double longitude,
	        Double radius) {
	
	    if (latitude == null || longitude == null
	            || radius == null
	            || !Double.isFinite(latitude)
	            || !Double.isFinite(longitude)
	            || !Double.isFinite(radius)
	            || latitude < -90 || latitude > 90
	            || longitude < -180 || longitude > 180
	            || radius <= 0 || radius > 500) {
	
	        throw new ResponseStatusException(
	                HttpStatus.BAD_REQUEST,
	                "Invalid coordinates or radius"
	        );
	    }
	
	    return storeRepository.findAllByStatus(StoreStatus.APPROVED)
	            .stream()
	            .filter(store ->
	                    store.getLatitude() != null
	                    && store.getLongitude() != null
	            )
	            .map(store -> {
	                double distance = calculateDistance(
	                        latitude,
	                        longitude,
	                        store.getLatitude(),
	                        store.getLongitude()
	                );
	
	                return new java.util.AbstractMap.SimpleEntry<>(
	                        store, distance
	                );
	            })
	            .filter(entry -> entry.getValue() <= radius)
	            .sorted(Comparator.comparingDouble(
	                    java.util.Map.Entry::getValue
	            ))
	            .map(entry -> mapToResponse(
	                    entry.getKey(),
	                    entry.getValue()
	            ))
	            .toList();
	}


    // Case-insensitive text matching
    private boolean contains(String value, String search) {
        return value != null
                && value.toLowerCase(Locale.ROOT).contains(search);
    }

    // Haversine distance calculation in kilometres
    private double calculateDistance(
            double latitude1,
            double longitude1,
            double latitude2,
            double longitude2) {

        final double EARTH_RADIUS = 6371.0;

        double latDistance = Math.toRadians(latitude2 - latitude1);
        double lonDistance = Math.toRadians(longitude2 - longitude1);

        double a = Math.sin(latDistance / 2)
                * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(latitude1))
                * Math.cos(Math.toRadians(latitude2))
                * Math.sin(lonDistance / 2)
                * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
        );

        return EARTH_RADIUS * c;
    }

    // Convert Store entity to response


	private StoreResponse mapToResponse(Store store) {
	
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
	            "Store details retrieved successfully",
	            store.getLatitude(),
	            store.getLongitude(),
	            null
	    );
    
    }
	    


	private StoreResponse mapToResponse(Store store, Double distanceKm) {
	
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
	            "Nearby store found successfully",
	            store.getLatitude(),
	            store.getLongitude(),
	            distanceKm
	    );

    }
}
