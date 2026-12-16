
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
import java.util.AbstractMap;
import java.util.Map;

@Service
public class PublicStoreService {

    private final StoreRepository storeRepository;

    public PublicStoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // ==========================================
    // GET ALL COMPLETED STORES
    // ==========================================

    public List<StoreResponse> getApprovedStores() {

        return storeRepository
                .findAllByStatus(StoreStatus.COMPLETED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET ONE COMPLETED STORE
    // ==========================================

    public StoreResponse getApprovedStore(Long id) {

        Store store = storeRepository.findByIdAndStatus(
                id,
                StoreStatus.COMPLETED
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Completed store not found."
            );
        }

        return mapToResponse(store);
    }

    // ==========================================
    // SEARCH STORES BY LOCATION
    // ==========================================

    public List<StoreResponse> searchStores(String location) {

        if (location == null || location.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location cannot be empty."
            );
        }

        String search = location.trim().toLowerCase(Locale.ROOT);

        return storeRepository
                .findAllByStatus(StoreStatus.COMPLETED)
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

    // ==========================================
    // FIND COMPLETED STORES WITHIN GPS RADIUS
    // ==========================================

    public List<StoreResponse> getNearbyStores(
            Double latitude,
            Double longitude,
            Double radius) {

        if (latitude == null
                || longitude == null
                || radius == null
                || !Double.isFinite(latitude)
                || !Double.isFinite(longitude)
                || !Double.isFinite(radius)
                || latitude < -90
                || latitude > 90
                || longitude < -180
                || longitude > 180
                || radius <= 0
                || radius > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid coordinates or radius."
            );
        }

        return storeRepository
                .findAllByStatus(StoreStatus.COMPLETED)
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

                    return new AbstractMap.SimpleEntry<>(
                            store,
                            distance
                    );
                })
                .filter(entry -> entry.getValue() <= radius)
                .sorted(Comparator.comparingDouble(
                        Map.Entry::getValue
                ))
                .map(entry -> mapToResponse(
                        entry.getKey(),
                        entry.getValue()
                ))
                .toList();
    }

    // ==========================================
    // CASE-INSENSITIVE TEXT MATCHING
    // ==========================================

    private boolean contains(String value, String search) {

        return value != null
                && value.toLowerCase(Locale.ROOT).contains(search);
    }

    // ==========================================
    // HAVERSINE DISTANCE CALCULATION
    // Distance in kilometres
    // ==========================================

    private double calculateDistance(
            double latitude1,
            double longitude1,
            double latitude2,
            double longitude2) {

        final double EARTH_RADIUS = 6371.0;

        double latDistance = Math.toRadians(
                latitude2 - latitude1
        );

        double lonDistance = Math.toRadians(
                longitude2 - longitude1
        );

        double a =
                Math.sin(latDistance / 2)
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

    // ==========================================
    // CONVERT STORE ENTITY TO RESPONSE
    // ==========================================


	private StoreResponse mapToResponse(Store store) {
	
	    return new StoreResponse(
	            store.getId(),
	            store.getPublicId(),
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
	            store.isBasicSetupCompleted()
	                    || store.getStatus() == StoreStatus.COMPLETED,
	            store.getOwner().getId(),
	            store.getOwner().getPublicId(),
	            store.getOwner().getName(),
	            store.getOwner().getEmail(),
	            store.getCreatedAt(),
	            "Store details retrieved successfully.",
	            store.getLatitude(),
	            store.getLongitude(),
	            null,
	            store.getStoreEmail(),
	            store.getImage1Url(),
	            store.getImage2Url(),
	            store.getImage3Url(),
	            store.getImage4Url()
	    );
	}


    // ==========================================
    // CONVERT NEARBY STORE TO RESPONSE
    // ==========================================


	private StoreResponse mapToResponse(
	        Store store,
	        Double distanceKm) {
	
	    return new StoreResponse(
	            store.getId(),
	            store.getPublicId(),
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
	            store.isBasicSetupCompleted()
	                    || store.getStatus() == StoreStatus.COMPLETED,
	            store.getOwner().getId(),
	            store.getOwner().getPublicId(),
	            store.getOwner().getName(),
	            store.getOwner().getEmail(),
	            store.getCreatedAt(),
	            "Nearby store found successfully.",
	            store.getLatitude(),
	            store.getLongitude(),
	            distanceKm,
	            store.getStoreEmail(),
	            store.getImage1Url(),
	            store.getImage2Url(),
	            store.getImage3Url(),
	            store.getImage4Url()
	    );
	}

}
