
import { useCart } from "./CartContext";
import { useNavigate } from "react-router-dom";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartCount
  } = useCart();

  const navigate = useNavigate();

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="container py-5">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">My Shopping Cart 🛒</h2>

        <button
          className="btn btn-outline-dark"
          onClick={() => navigate("/")}
        >
          Continue Shopping
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <h4>Your Cart is Empty!</h4>
          <p className="text-muted">
            Add some products to your cart.
          </p>

          <button
            className="btn btn-primary"
            onClick={() => navigate("/")}
          >
            Shop Now
          </button>
        </div>
      ) : (
        <div className="row g-4">

          {/* CART ITEMS */}
          <div className="col-lg-8">

            {cartItems.map((item) => {
              const image =
                item.images?.[0]?.url ||
                "https://placehold.co/200x200?text=ShopKart";

              return (
                <div
                  className="card border-0 shadow-sm mb-3"
                  key={item._id}
                >
                  <div className="card-body">
                    <div className="row align-items-center g-3">

                      <div className="col-4 col-md-3">
                        <img
                          src={image}
                          alt={item.name}
                          className="img-fluid rounded"
                          style={{
                            height: "130px",
                            width: "100%",
                            objectFit: "contain"
                          }}
                        />
                      </div>

                      <div className="col-8 col-md-9">
                        <h5 className="fw-bold">
                          {item.name}
                        </h5>

                        <p className="text-success fw-bold mb-2">
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </p>

                        <div className="d-flex align-items-center flex-wrap gap-2">

                          <button
                            className="btn btn-outline-secondary btn-sm"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity - 1
                              )
                            }
                          >
                            −
                          </button>

                          <span className="fw-bold">
                            {item.quantity}
                          </span>

                          <button
                            className="btn btn-outline-secondary btn-sm"
                            disabled={item.quantity >= item.stock}
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity + 1
                              )
                            }
                          >
                            +
                          </button>

                          <button
                            className="btn btn-outline-danger btn-sm ms-md-3"
                            onClick={() =>
                              removeFromCart(item._id)
                            }
                          >
                            Remove
                          </button>

                        </div>

                        <p className="mt-2 mb-0 fw-semibold">
                          Subtotal: ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>

                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

          </div>

          {/* ORDER SUMMARY */}
          <div className="col-lg-4">

            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">

                <h4 className="fw-bold mb-4">
                  Order Summary
                </h4>

                <div className="d-flex justify-content-between mb-3">
                  <span>Total Items</span>
                  <strong>{cartCount}</strong>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Subtotal</span>
                  <strong>
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Delivery</span>
                  <strong className="text-success">
                    FREE
                  </strong>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-4">
                  <h5 className="fw-bold">Total Amount</h5>

                  <h5 className="fw-bold text-success">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </h5>
                </div>

                <button
                  className="btn btn-primary btn-lg w-100"
                  onClick={() =>
                    alert("Checkout feature coming soon!")
                  }
                >
                  Proceed to Checkout
                </button>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Cart;
