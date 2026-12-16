
package com.citymart.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "stores")
public class Store {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "public_id", unique = true, nullable = false, length = 12, updatable = false)
    private String publicId;

    @Column(nullable = false, length = 150)
    private String storeName;

    @Column(length = 1000)
    private String description;

    @Column(length = 20)
    private String phoneNumber;

    // Optional store contact email
    @Column(length = 150)
    private String storeEmail;

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String city;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = true)
    private Category category;

    @Column(length = 100)
    private String state;

    @Column(length = 15)
    private String postalCode;

    @Column(length = 100)
    private String country;

    @Column
    private Double latitude;

    @Column
    private Double longitude;

    // Store image URLs
    private String logoUrl;

    private String coverImageUrl;

    @Column(length = 500)
    private String image1Url;

    @Column(length = 500)
    private String image2Url;

    @Column(length = 500)
    private String image3Url;

    @Column(length = 500)
    private String image4Url;

    // Cloudinary public IDs for image replacement and deletion
    @Column(length = 255)
    private String logoPublicId;

    @Column(length = 255)
    private String coverImagePublicId;

    @Column(length = 255)
    private String image1PublicId;

    @Column(length = 255)
    private String image2PublicId;

    @Column(length = 255)
    private String image3PublicId;

    @Column(length = 255)
    private String image4PublicId;

    // Tracks basic setup separately from public publication
    @Column(nullable = false)
    private boolean basicSetupCompleted = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StoreStatus status = StoreStatus.BUILDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private AppUser owner;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "slot_id", unique = true)
    private ShopSlot slot;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // =========================================
    // GETTERS AND SETTERS
    // =========================================

    public Long getId() {
        return id;
    }
    
    public String getPublicId() {
        return publicId;
    }
    
    public void setPublicId(String publicId) {
        this.publicId = publicId;
    }

    public String getStoreName() {
        return storeName;
    }

    public void setStoreName(String storeName) {
        this.storeName = storeName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getStoreEmail() {
        return storeEmail;
    }

    public void setStoreEmail(String storeEmail) {
        this.storeEmail = storeEmail;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public void setPostalCode(String postalCode) {
        this.postalCode = postalCode;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    public String getImage1Url() {
        return image1Url;
    }

    public void setImage1Url(String image1Url) {
        this.image1Url = image1Url;
    }

    public String getImage2Url() {
        return image2Url;
    }

    public void setImage2Url(String image2Url) {
        this.image2Url = image2Url;
    }

    public String getImage3Url() {
        return image3Url;
    }

    public void setImage3Url(String image3Url) {
        this.image3Url = image3Url;
    }

    public String getImage4Url() {
        return image4Url;
    }

    public void setImage4Url(String image4Url) {
        this.image4Url = image4Url;
    }

    public String getLogoPublicId() {
        return logoPublicId;
    }

    public void setLogoPublicId(String logoPublicId) {
        this.logoPublicId = logoPublicId;
    }

    public String getCoverImagePublicId() {
        return coverImagePublicId;
    }

    public void setCoverImagePublicId(String coverImagePublicId) {
        this.coverImagePublicId = coverImagePublicId;
    }

    public String getImage1PublicId() {
        return image1PublicId;
    }

    public void setImage1PublicId(String image1PublicId) {
        this.image1PublicId = image1PublicId;
    }

    public String getImage2PublicId() {
        return image2PublicId;
    }

    public void setImage2PublicId(String image2PublicId) {
        this.image2PublicId = image2PublicId;
    }

    public String getImage3PublicId() {
        return image3PublicId;
    }

    public void setImage3PublicId(String image3PublicId) {
        this.image3PublicId = image3PublicId;
    }

    public String getImage4PublicId() {
        return image4PublicId;
    }

    public void setImage4PublicId(String image4PublicId) {
        this.image4PublicId = image4PublicId;
    }

    public StoreStatus getStatus() {
        return status;
    }

    public void setStatus(StoreStatus status) {
        this.status = status;
    }

    public boolean isBasicSetupCompleted() {
        return basicSetupCompleted;
    }

    public void setBasicSetupCompleted(boolean basicSetupCompleted) {
        this.basicSetupCompleted = basicSetupCompleted;
    }

    public AppUser getOwner() {
        return owner;
    }

    public void setOwner(AppUser owner) {
        this.owner = owner;
    }

    public ShopSlot getSlot() {
        return slot;
    }

    public void setSlot(ShopSlot slot) {
        this.slot = slot;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // =========================================
    // IMAGE VALIDATION
    // =========================================

    // Gallery images are optional.
    public boolean hasAllGalleryImages() {
        return image1Url != null && !image1Url.isBlank()
                && image2Url != null && !image2Url.isBlank()
                && image3Url != null && !image3Url.isBlank()
                && image4Url != null && !image4Url.isBlank();
    }

    // Basic setup requires store information, logo and cover image.
    // Store email and gallery images are optional.
    public boolean isStoreDetailsComplete() {
        return storeName != null && !storeName.isBlank()
                && description != null && !description.isBlank()
                && phoneNumber != null && !phoneNumber.isBlank()
                && address != null && !address.isBlank()
                && city != null && !city.isBlank()
                && state != null && !state.isBlank()
                && postalCode != null && !postalCode.isBlank()
                && country != null && !country.isBlank()
                && category != null
                && logoUrl != null && !logoUrl.isBlank()
                && coverImageUrl != null && !coverImageUrl.isBlank();
    }
}
