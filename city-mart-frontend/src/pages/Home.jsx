
import { useSearchParams, Link } from "react-router-dom";
import {
  ShoppingBasket,
  Shirt,
  Smartphone,
  Coffee,
  HeartPulse,
  Sofa,
  ArrowRight,
  MapPin,
  Star
} from "lucide-react";

import { stores } from "../data/stores";

const categories = [
  { name: "Grocery", icon: ShoppingBasket },
  { name: "Fashion", icon: Shirt },
  { name: "Electronics", icon: Smartphone },
  { name: "Restaurants", icon: Coffee },
  { name: "Healthcare", icon: HeartPulse },
  { name: "Home & Living", icon: Sofa }
];

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const filteredStores = stores.filter((store) => {
    const matchesSearch =
      store.name.toLowerCase().includes(search.toLowerCase()) ||
      store.category.toLowerCase().includes(search.toLowerCase()) ||
      store.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !category || store.category === category;

    return matchesSearch && matchesCategory;
  });

  function selectCategory(name) {
    const nextCategory = category === name ? "" : name;

    setSearchParams((previous) => {
      const updated = new URLSearchParams(previous);

      if (nextCategory) {
        updated.set("category", nextCategory);
      } else {
        updated.delete("category");
      }

      return updated;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">YOUR CITY. YOUR STORES.</span>

          <h1>
            Discover Local Stores,
            <br />
            All in <span>One Place.</span>
          </h1>

          <p>
            Explore your favourite local shops, discover amazing
            businesses and connect directly with shop owners.
          </p>

          <div className="hero-buttons">
            <a href="#stores" className="primary-btn">
              Explore Stores <ArrowRight size={18} />
            </a>
            <a href="#categories" className="secondary-btn">
              Browse Categories
            </a>
          </div>

          <div className="hero-stats">
            <div><strong>100+</strong><small>Local Stores</small></div>
            <div><strong>20+</strong><small>Categories</small></div>
            <div><strong>1</strong><small>Platform</small></div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="Shopping store"
          />
          <div className="floating-card">
            <span>🏪</span>
            <div>
              <strong>Support Local</strong>
              <small>Shop from your neighbourhood</small>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE</span>
            <h2>Browse Categories</h2>
            <p>Find exactly what you are looking for.</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map(({ name, icon: Icon }) => (
            <button
              className={`category-card ${category === name ? "active-category" : ""}`}
              key={name}
              onClick={() => selectCategory(name)}
            >
              <div className="category-icon">
                <Icon size={27} />
              </div>
              <h3>{name}</h3>
              <ArrowRight size={16} className="category-arrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="section stores-section" id="stores">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER BUSINESSES</span>
            <h2>
              {search || category ? "Search Results" : "Popular Local Stores"}
            </h2>
            <p>
              {filteredStores.length} store(s) found
            </p>
          </div>

          {(search || category) && (
            <button className="text-link clear-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>

        {filteredStores.length > 0 ? (
          <div className="store-grid">
            {filteredStores.map((store) => (
              <article className="store-card" key={store.id}>
                <div className="store-image">
                  <img src={store.image} alt={store.name} />
                  <span className="store-badge">Local Store</span>
                </div>

                <div className="store-info">
                  <div className="store-title">
                    <h3>{store.name}</h3>
                    <span className="rating">
                      <Star size={14} fill="currentColor" />
                      {store.rating}
                    </span>
                  </div>

                  <p>{store.category}</p>

                  <div className="store-location">
                    <MapPin size={15} />
                    {store.location}
                  </div>

                  <Link
                    to={`/store/${store.slug}`}
                    className="visit-btn"
                  >
                    Visit Store <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <ShoppingBasket size={40} />
            <h3>No stores found</h3>
            <p>Try another search term or category.</p>
            <button className="primary-btn" onClick={clearFilters}>
              Show All Stores
            </button>
          </div>
        )}
      </section>

      <section className="owner-banner">
        <div>
          <span className="eyebrow">FOR LOCAL BUSINESSES</span>
          <h2>Own a Local Business?</h2>
          <p>
            Bring your shop online. Create your digital storefront
            and reach more customers with City Mart.
          </p>
          <button className="owner-btn">
            Register Your Store <ArrowRight size={18} />
          </button>
        </div>
        <div className="owner-emoji">🏬</div>
      </section>
    </main>
  );
}

export default Home;
