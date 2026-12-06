
import { Link, useParams } from "react-router-dom";
import { MapPin, Phone, Clock, ArrowLeft, Star } from "lucide-react";
import { stores } from "../data/stores";

function StoreDetails() {
  const { slug } = useParams();

  const store = stores.find((item) => item.slug === slug);

  if (!store) {
    return (
      <div className="not-found">
        <h2>Store Not Found</h2>
        <p>This store may not exist or may have been removed.</p>
        <Link to="/" className="primary-btn">
          Back to Homepage
        </Link>
      </div>
    );
  }

  return (
    <main className="store-details">
      <Link to="/" className="back-link">
        <ArrowLeft size={17} /> Back to City Mart
      </Link>

      <div className="store-cover">
        <img src={store.image} alt={store.name} />
      </div>

      <section className="store-profile">
        <div>
          <span className="eyebrow">{store.category}</span>
          <h1>{store.name}</h1>
          <p>{store.description}</p>
        </div>

        <div className="profile-rating">
          <Star size={17} fill="currentColor" />
          {store.rating}
        </div>
      </section>

      <section className="store-contact">
        <div><MapPin /> <span>{store.address}</span></div>
        <div><Phone /> <span>{store.phone}</span></div>
        <div><Clock /> <span>{store.openingHours}</span></div>
      </section>

      <section className="section">
        <span className="eyebrow">OUR CATALOGUE</span>
        <h2>Products & Services</h2>

        {store.products.length > 0 ? (
          <div className="product-grid">
            {store.products.map((product) => (
              <article className="product-card" key={product.id}>
                <h3>{product.name}</h3>
                <strong>₹{product.price}</strong>
                <p>Available at {store.name}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-products">
            This store has not published its catalogue yet.
          </p>
        )}
      </section>

      <section className="contact-owner">
        <h2>Interested in this store?</h2>
        <p>Contact the shop owner directly.</p>
        <a
          href={`https://wa.me/${store.phone.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-btn"
        >
          Contact on WhatsApp
        </a>
      </section>
    </main>
  );
}

export default StoreDetails;
