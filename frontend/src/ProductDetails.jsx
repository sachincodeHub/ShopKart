
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "./CartContext";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PRODUCT
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/products/${id}`
        );

        setProduct(response.data.product);
      } catch (err) {
        console.error(err);
        setError("Product load nahi ho paaya.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // LOADING
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p>Loading product...</p>
      </div>
    );
  }

  // ERROR
  if (error || !product) {
    return (
      <div className="container py-5 text-center">
        <h4>{error || "Product not found"}</h4>

        <button
          className="btn btn-primary"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    );
  }

  const image =
    product.images?.[0]?.url ||
    "https://placehold.co/600x500?text=ShopKart";

  // ADD TO CART
  const handleAddToCart = () => {
    if (product.stock < 1) {
      alert("Sorry! Product is out of stock.");
      return;
    }

    addToCart(product);
    alert("Product added to cart successfully!");
  };

  return (
    <div className="container py-5">

      {/* BACK BUTTON */}
      <button
        className="btn btn-outline-dark mb-4"
        onClick={() => navigate("/")}
      >
        ← Back to Products
      </button>

      <div className="row g-5">

        {/* PRODUCT IMAGE */}
        <div className="col-md-6">
          <div className="bg-light rounded p-3">
            <img
              src={image}
              alt={product.name}
              className="img-fluid w-100"
              style={{
                height: "450px",
                objectFit: "contain"
              }}
            />
          </div>
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="col-md-6">

          <small className="text-primary fw-bold text-uppercase">
            {product.brand || product.category}
          </small>

          <h2 className="fw-bold mt-2">
            {product.name}
          </h2>

          <p className="text-muted">
            {product.category}
          </p>

          {/* PRICE */}
          <h3 className="text-success fw-bold">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h3>

          {product.originalPrice > product.price && (
            <p className="text-muted text-decoration-line-through">
              ₹{Number(product.originalPrice).toLocaleString("en-IN")}
            </p>
          )}

          <hr />

          {/* DESCRIPTION */}
          <h5>Product Description</h5>

          <p>
            {product.description || "No description available."}
          </p>

          {/* STOCK */}
          <p>
            <strong>Availability:</strong>{" "}
            {product.stock > 0 ? (
              <span className="text-success fw-semibold">
                In Stock
              </span>
            ) : (
              <span className="text-danger fw-semibold">
                Out of Stock
              </span>
            )}
          </p>

          {/* ADD TO CART BUTTON */}
          <button
            className="btn btn-primary btn-lg w-100 mt-3"
            onClick={handleAddToCart}
            disabled={product.stock < 1}
          >
            {product.stock > 0 ? "Add to Cart 🛒" : "Out of Stock"}
          </button>

        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
