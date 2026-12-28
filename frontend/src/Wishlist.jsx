
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Wishlist() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("shopkartToken");

  const fetchWishlist = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/wishlist",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts(response.data.wishlist || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Wishlist load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/wishlist/remove/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) => product._id !== productId
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Product remove nahi hua."
      );
    }
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading Wishlist...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>❤️ My Wishlist</h2>
        <Link to="/" className="btn btn-outline-primary">
          Continue Shopping
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-5">
          <h4>Your Wishlist is Empty!</h4>
          <p className="text-muted">
            Add your favourite products to Wishlist.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {products.map((product) => (
            <div className="col-6 col-md-4 col-lg-3" key={product._id}>
              <div className="card h-100 shadow-sm">
                <img
                  src={
                    product.images?.[0]?.url ||
                    "https://placehold.co/400x300?text=ShopKart"
                  }
                  className="card-img-top"
                  alt={product.name}
                  style={{ height: "200px", objectFit: "contain" }}
                />

                <div className="card-body d-flex flex-column">
                  <h6>{product.name}</h6>

                  <h5 className="text-primary">
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </h5>

                  <button
                    className="btn btn-outline-danger mt-auto"
                    onClick={() => removeFromWishlist(product._id)}
                  >
                    ❤️ Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
