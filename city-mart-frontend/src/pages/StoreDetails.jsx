
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function StoreDetails() {
  const { slug } = useParams();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/stores/${slug}`
        );

        if (response.status === 404) {
          throw new Error("Store not found or not approved.");
        }

        if (!response.ok) {
          throw new Error("Unable to load store details.");
        }

        const data = await response.json();
        setStore(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [slug]);

  if (loading) return <p>Loading store details...</p>;

  if (error) {
    return (
      <main>
        <h2>{error}</h2>
        <Link to="/">Back to Home</Link>
      </main>
    );
  }

  return (
    <main className="store-details-page">
      {store.coverImageUrl && (
        <img
          src={store.coverImageUrl}
          alt={`${store.storeName} cover`}
          className="store-cover"
        />
      )}

      <section>
        {store.logoUrl && (
          <img
            src={store.logoUrl}
            alt={`${store.storeName} logo`}
            className="store-logo"
          />
        )}

        <h1>{store.storeName}</h1>
        <p>{store.description}</p>

        <h3>Contact Information</h3>
        <p>Phone: {store.phoneNumber}</p>
        <p>Address: {store.address}</p>
        <p>City: {store.city}</p>
        <p>State: {store.state}</p>
        <p>Postal Code: {store.postalCode}</p>

        <Link to="/">Back to Home</Link>
      </section>
    </main>
  );
}

export default StoreDetails;
