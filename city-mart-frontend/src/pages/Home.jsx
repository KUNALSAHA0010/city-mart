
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

const categories = [
  { name: "Grocery", icon: ShoppingBasket },
  { name: "Fashion", icon: Shirt },
  { name: "Electronics", icon: Smartphone },
  { name: "Restaurants", icon: Coffee },
  { name: "Healthcare", icon: HeartPulse },
  { name: "Home & Living", icon: Sofa }
];

const stores = [
  {
    name: "Fresh Mart",
    category: "Grocery & Daily Needs",
    location: "Local Market",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600"
  },
  {
    name: "Fashion Hub",
    category: "Clothing & Fashion",
    location: "Shopping District",
    rating: "4.6",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600"
  },
  {
    name: "Tech World",
    category: "Electronics",
    location: "Main Road",
    rating: "4.7",
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600"
  },
  {
    name: "Coffee Corner",
    category: "Cafe & Restaurant",
    location: "City Centre",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=600"
  }
];

function Home() {
  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR CITY. YOUR STORES.
          </span>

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
            <div>
              <strong>100+</strong>
              <small>Local Stores</small>
            </div>
            <div>
              <strong>20+</strong>
              <small>Categories</small>
            </div>
            <div>
              <strong>1</strong>
              <small>Platform</small>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="Modern shopping store"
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

      {/* Categories */}
      <section className="section" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE</span>
            <h2>Browse Categories</h2>
            <p>Find exactly what you are looking for.</p>
          </div>
          <a href="#stores" className="text-link">
            View All <ArrowRight size={16} />
          </a>
        </div>

        <div className="category-grid">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div className="category-card" key={category.name}>
                <div className="category-icon">
                  <Icon size={27} />
                </div>
                <h3>{category.name}</h3>
                <ArrowRight size={16} className="category-arrow" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Stores */}
      <section className="section stores-section" id="stores">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER BUSINESSES</span>
            <h2>Popular Local Stores</h2>
            <p>Explore businesses from your neighbourhood.</p>
          </div>

          <a href="#stores" className="text-link">
            Explore All <ArrowRight size={16} />
          </a>
        </div>

        <div className="store-grid">
          {stores.map((store) => (
            <article className="store-card" key={store.name}>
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

                <button className="visit-btn">
                  Visit Store <ArrowRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Shop Owner Banner */}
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
