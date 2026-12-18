
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  Mail,
  Store,
  MessageSquare,
  CalendarDays,
  AlertCircle
} from "lucide-react";

import "./StoreDetails.css";

const API_URL = "http://localhost:8080/api";

function getRating(value) {
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 0 && rating <= 5
    ? rating
    : 0;
}

function StarDisplay({ rating = 0, size = 17 }) {
  const roundedRating = Math.round(getRating(rating));

  return (
    <span className="store-detail-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((number) => (
        <Star
          key={number}
          size={size}
          fill={number <= roundedRating ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function StoreDetails() {
  const { slug } = useParams();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchStore = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/stores/${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );

        if (response.status === 404) {
          throw new Error("Store not found or not available.");
        }

        if (!response.ok) {
          throw new Error("Unable to load store details.");
        }

        const data = await response.json();
        setStore(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchStore();

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <div className="store-details-loading">
        <div className="store-details-loader" />
        <p>Loading store details...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <main className="store-details-error-page">
        <div className="store-details-error-card">
          <AlertCircle size={42} />
          <h2>{error || "Store not found."}</h2>
          <p>
            The store may not be available at the moment.
            Please try again later.
          </p>
          <Link to="/" className="store-details-primary-btn">
            <ArrowLeft size={17} />
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  // Support common field names without assuming a specific
  // ratings/reviews backend implementation.
  const email = store.email || store.storeEmail || "";
  const phone = store.phoneNumber || store.phone || "";
  const rating = getRating(
    store.averageRating ?? store.rating ?? store.avgRating
  );

  const reviewCount = Number(
    store.totalReviews ?? store.reviewCount ?? store.reviewsCount ?? 0
  );

  const reviews = Array.isArray(store.reviews) ? store.reviews : [];

  const hasRating =
    store.averageRating != null ||
    store.rating != null ||
    store.avgRating != null;

  const hasReviewCount = Number.isFinite(reviewCount) && reviewCount >= 0;

  const fullAddress = [
    store.address,
    store.city,
    store.state,
    store.postalCode,
    store.country
  ]
    .filter(Boolean)
    .join(", ");

  const mapUrl = fullAddress
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
    : null;

  return (
    <main className="store-details-page">

      <div className="store-details-container">

        <Link to="/" className="store-details-back">
          <ArrowLeft size={17} />
          Back to Stores
        </Link>

        {/* COVER IMAGE */}

        <section className="store-details-cover-section">

          {store.coverImageUrl ? (
            <img
              src={store.coverImageUrl}
              alt={`${store.storeName} cover`}
              className="store-details-cover"
            />
          ) : (
            <div className="store-details-cover-placeholder">
              <Store size={55} />
              <span>{store.storeName}</span>
            </div>
          )}

          <div className="store-details-cover-overlay" />

          <div className="store-details-cover-content">
            <span className="store-details-category">
              {store.categoryName || "Local Store"}
            </span>
            <h1>{store.storeName}</h1>
            {store.city && (
              <p>
                <MapPin size={16} />
                {store.city}
                {store.state ? `, ${store.state}` : ""}
              </p>
            )}
          </div>

        </section>

        {/* STORE SUMMARY */}

        <section className="store-details-summary">

          <div className="store-details-logo-wrap">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={`${store.storeName} logo`}
                className="store-details-logo"
              />
            ) : (
              <div className="store-details-logo-placeholder">
                <Store size={32} />
              </div>
            )}
          </div>

          <div className="store-details-summary-info">
            <h2>{store.storeName}</h2>
            <p>
              {store.description ||
                "Discover products and services at this local store."}
            </p>
          </div>

          <div className="store-details-rating-box">
            <div className="store-details-rating-number">
              {hasRating ? rating.toFixed(1) : "—"}
              <Star size={20} fill="currentColor" />
            </div>

            <StarDisplay rating={rating} />

            <span>
              {hasRating && hasReviewCount
                ? `${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
                : "No ratings yet"}
            </span>
          </div>

        </section>

        {/* RATING SECTION */}

        <section className="store-details-section store-details-rating-section">

          <div className="store-details-section-heading">
            <div className="store-details-section-icon">
              <Star size={21} />
            </div>
            <div>
              <h2>Customer Rating</h2>
              <p>See what customers think about this store.</p>
            </div>
          </div>

          <div className="store-details-rating-content">

            <div className="store-details-big-rating">
              <strong>{hasRating ? rating.toFixed(1) : "—"}</strong>
              <StarDisplay rating={rating} size={21} />
              <span>
                {hasRating && hasReviewCount
                  ? `Based on ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
                  : "Customer ratings will appear here"}
              </span>
            </div>

            <div className="store-details-rating-message">
              <MessageSquare size={27} />
              <p>
                {reviewCount > 0
                  ? "Thank you to customers who have shared their experiences."
                  : "Be the first to share your experience when customer reviews become available."}
              </p>
            </div>

          </div>

        </section>

        {/* STORE INFORMATION */}

        <section className="store-details-section">

          <div className="store-details-section-heading">
            <div className="store-details-section-icon">
              <Store size={21} />
            </div>
            <div>
              <h2>Store Information</h2>
              <p>Contact and location details.</p>
            </div>
          </div>

          <div className="store-details-info-grid">

            <div className="store-details-info-card">
              <div className="store-details-info-icon">
                <Mail size={20} />
              </div>
              <div>
                <span>Email Address</span>
                {email ? (
                  <a href={`mailto:${email}`}>{email}</a>
                ) : (
                  <strong>Not available</strong>
                )}
              </div>
            </div>

            <div className="store-details-info-card">
              <div className="store-details-info-icon">
                <Phone size={20} />
              </div>
              <div>
                <span>Phone Number</span>
                {phone ? (
                  <a href={`tel:${phone}`}>{phone}</a>
                ) : (
                  <strong>Not available</strong>
                )}
              </div>
            </div>

            <div className="store-details-info-card store-details-address-card">
              <div className="store-details-info-icon">
                <MapPin size={20} />
              </div>
              <div>
                <span>Store Address</span>
                <strong>{fullAddress || "Address not available"}</strong>
                {mapUrl && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="store-details-map-link"
                  >
                    View on Google Maps
                  </a>
                )}
              </div>
            </div>

          </div>

        </section>

        {/* CUSTOMER REVIEWS */}

        <section className="store-details-section store-details-reviews-section">

          <div className="store-details-section-heading">
            <div className="store-details-section-icon">
              <MessageSquare size={21} />
            </div>
            <div>
              <h2>Customer Reviews</h2>
              <p>Experiences shared by customers.</p>
            </div>

            <span className="store-details-review-count">
              {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
            </span>
          </div>

          {reviews.length === 0 ? (

            <div className="store-details-empty-reviews">
              <div className="store-details-empty-icon">
                <MessageSquare size={30} />
              </div>
              <h3>No Reviews Yet</h3>
              <p>
                Customer reviews will appear here once customers start
                sharing their experiences with this store.
              </p>
            </div>

          ) : (

            <div className="store-details-reviews-list">

              {reviews.map((review, index) => {
                const reviewRating = getRating(
                  review.rating ?? review.stars
                );

                return (
                  <article
                    className="store-details-review-card"
                    key={review.id ?? index}
                  >

                    <div className="store-details-review-top">

                      <div className="store-details-review-avatar">
                        {(review.customerName || review.userName || "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="store-details-review-user">
                        <h3>
                          {review.customerName ||
                            review.userName ||
                            "Customer"}
                        </h3>

                        <span>
                          <CalendarDays size={13} />
                          {formatDate(
                            review.createdAt || review.reviewDate
                          )}
                        </span>
                      </div>

                      <div className="store-details-review-rating">
                        <StarDisplay rating={reviewRating} size={15} />
                      </div>

                    </div>

                    <p className="store-details-review-comment">
                      {review.comment ||
                        review.description ||
                        "No written comment provided."}
                    </p>

                  </article>
                );
              })}

            </div>

          )}

        </section>

      </div>

    </main>
  );
}

export default StoreDetails;
