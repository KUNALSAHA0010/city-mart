
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { openGoogleMaps } from "../utils/googleMaps";

import {
  MapPin,
  Search,
  ArrowRight,
  ShoppingBasket,
  Shirt,
  Smartphone,
  Utensils,
  Pill,
  Sparkles,
  Store,
  Wrench,
  Navigation
} from "lucide-react";

import "./Home.css";

const categories = [
  { name: "Grocery", icon: ShoppingBasket, color: "green" },
  { name: "Fashion", icon: Shirt, color: "pink" },
  { name: "Electronics", icon: Smartphone, color: "blue" },
  { name: "Restaurants", icon: Utensils, color: "orange" },
  { name: "Medical", icon: Pill, color: "cyan" },
  { name: "Beauty", icon: Sparkles, color: "purple" },
  { name: "Services", icon: Wrench, color: "yellow" },
  { name: "Other Shops", icon: Store, color: "gray" }
];

function Home() {
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams] = useSearchParams();
  const locationQuery = (
    searchParams.get("location") || ""
  ).trim().toLowerCase();

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/stores");

        if (!response.ok) {
          throw new Error("Unable to load stores.");
        }

        const data = await response.json();
        setStores(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, []);

  const filteredStores = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return stores.filter((store) => {
      const storeName = (store.storeName || "").toLowerCase();
      const city = (store.city || "").toLowerCase();
      const state = (store.state || "").toLowerCase();
      const description = (store.description || "").toLowerCase();
      const address = (store.address || "").toLowerCase();
      const postalCode = (store.postalCode || "").toLowerCase();

      const matchesSearch =
        !search ||
        storeName.includes(search) ||
        city.includes(search) ||
        state.includes(search) ||
        description.includes(search);

      const matchesLocation =
        !locationQuery ||
        locationQuery === "current location" ||
        city.includes(locationQuery) ||
        state.includes(locationQuery) ||
        address.includes(locationQuery) ||
        postalCode.includes(locationQuery);

      return matchesSearch && matchesLocation;
    });
  }, [stores, searchTerm, locationQuery]);

  const scrollToStores = () => {
    document.getElementById("local-stores")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const scrollToCategories = () => {
    document.getElementById("categories")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <div className="citymart-home">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-eyebrow">
            YOUR CITY. YOUR STORES.
          </span>

          <h1>
            Discover Local Stores,
            <br />
            All in <span>One Place.</span>
          </h1>

          <p className="hero-description">
            Explore your favourite local shops, discover amazing
            businesses and connect directly with shop owners.
          </p>

          <div className="hero-buttons">
            <button onClick={scrollToStores} className="primary-button">
              Explore Stores <ArrowRight size={19} />
            </button>

            <button
              onClick={scrollToCategories}
              className="secondary-button"
            >
              Browse Categories
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{stores.length}+</strong>
              <span>Local Stores</span>
            </div>

            <div>
              <strong>{categories.length}+</strong>
              <span>Categories</span>
            </div>

            <div>
              <strong>1</strong>
              <span>Platform</span>
            </div>
          </div>
        </div>

        <div className="hero-image-wrapper">
          <img
            src="/images/citymart-hero.jpg"
            alt="Local clothing and retail shop"
            className="hero-image"
          />

          <div className="support-card">
            <div className="support-icon">
              <Store size={25} />
            </div>
            <div>
              <strong>Support Local</strong>
              <span>Shop from your neighbourhood</span>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="home-search">
        <div className="search-heading">
          <h2>Find Your Favourite Store</h2>
          <p>Search local shops and businesses in one place.</p>
        </div>

        <div className="search-box">
          <Search size={21} />

          <input
            type="text"
            placeholder="Search stores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                scrollToStores();
              }
            }}
          />

          <button onClick={scrollToStores}>Search</button>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">EXPLORE BY CATEGORY</span>
            <h2>Shop by Categories</h2>
            <p>Discover businesses across different categories.</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                className="category-card"
                key={category.name}
                onClick={() => {
                  setSearchTerm(category.name);
                  scrollToStores();
                }}
              >
                <div className={`category-icon ${category.color}`}>
                  <Icon size={29} />
                </div>
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* LOCAL STORES SECTION */}
      <section className="local-stores-section" id="local-stores">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DISCOVER NEAR YOU</span>
            <h2>Explore Local Stores</h2>
            <p>Find and connect with your favourite local businesses.</p>
          </div>

          <span className="store-count">
            {filteredStores.length} Stores
          </span>
        </div>

        {loading && (
          <p className="status-message">Loading stores...</p>
        )}

        {error && (
          <p className="status-message error">{error}</p>
        )}

        {!loading && !error && filteredStores.length === 0 && (
          <p className="status-message">No matching stores found.</p>
        )}

        {!loading && !error && filteredStores.length > 0 && (
          <div className="shop-icon-grid">

            {filteredStores.map((store) => (
              <div className="shop-icon-card" key={store.id}>
                <Link
                  to={`/store/${store.id}`}
                  className="shop-details-link"
                >
                  <div className="shop-logo">
                    {store.logoUrl ? (
                      <img src={store.logoUrl} alt={store.storeName} />
                    ) : (
                      <Store size={38} />
                    )}
                  </div>

                  <h3 className="shop-name">{store.storeName}</h3>

                  <p className="shop-location">
                    <MapPin size={14} />
                    {store.city}, {store.state}
                  </p>

                  <span className="shop-category">
                    {store.category || "Category not added"}
                  </span>
                </Link>

                <button
                  className="directions-button"
                  onClick={() => openGoogleMaps(store)}
                >
                  <Navigation size={17} />
                  Get Directions
                </button>
              </div>
              ))}

          </div>
        )}
      </section>

      {/* LOCAL SUPPORT BANNER */}
      <section className="local-banner">
        <div>
          <span>GROW TOGETHER</span>
          <h2>Give Your Local Business a Digital Home.</h2>
          <p>
            Join City Mart and help customers discover your business.
          </p>
        </div>

        <Link to="/register" className="banner-button">
          Register Your Store <ArrowRight size={18} />
        </Link>
      </section>

    </div>
  );
}

export default Home;
