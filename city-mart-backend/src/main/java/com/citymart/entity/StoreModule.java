
package com.citymart.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "store_modules",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_store_category_module",
            columnNames = {"store_id", "category_module_id"}
        )
    }
)
public class StoreModule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "store_id", nullable = false)
    private Store store;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_module_id", nullable = false)
    private CategoryModule categoryModule;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StoreModuleStatus status = StoreModuleStatus.NOT_STARTED;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Store getStore() {
        return store;
    }

    public void setStore(Store store) {
        this.store = store;
    }

    public CategoryModule getCategoryModule() {
        return categoryModule;
    }

    public void setCategoryModule(CategoryModule categoryModule) {
        this.categoryModule = categoryModule;
    }

    public StoreModuleStatus getStatus() {
        return status;
    }

    public void setStatus(StoreModuleStatus status) {
        this.status = status;

        if (status == StoreModuleStatus.COMPLETED) {
            this.completedAt = LocalDateTime.now();
        } else {
            this.completedAt = null;
        }
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
