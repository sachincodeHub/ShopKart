
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Account() {
  const navigate = useNavigate();

  let savedUser = null;

  try {
    savedUser = JSON.parse(localStorage.getItem("shopkartUser"));
  } catch {
    savedUser = null;
  }

  const [user, setUser] = useState(savedUser);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: savedUser?.name || "",
    phone: savedUser?.phone || ""
  });

  const handleLogout = () => {
    localStorage.removeItem("shopkartToken");
    localStorage.removeItem("shopkartUser");
    alert("Logout successful!");
    navigate("/");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const token = localStorage.getItem("shopkartToken");

      const response = await axios.put(
        "http://localhost:5000/api/auth/update-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedUser = {
        ...user,
        ...response.data.user
      };

      setUser(updatedUser);

      localStorage.setItem(
        "shopkartUser",
        JSON.stringify(updatedUser)
      );

      setSuccess("Profile updated successfully!");
      setIsEditing(false);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Profile update failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h3>Please Login First</h3>
        <p>Login to view your account details.</p>
        <Link to="/login" className="btn btn-dark">
          Login Now
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">

          <div className="card border-0 shadow p-4">

            <div className="text-center mb-4">
              <div
                className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: "80px",
                  height: "80px",
                  fontSize: "32px"
                }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </div>

              <h2 className="fw-bold">My Account</h2>
              <p className="text-muted">
                Welcome to ShopKart
              </p>
            </div>

            <hr />

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            {!isEditing ? (
              <>
                <p>
                  <strong>Full Name:</strong> {user.name}
                </p>

                <p>
                  <strong>Email:</strong> {user.email}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {user.phone || "Not added"}
                </p>

                <p>
                  <strong>Account Type:</strong>{" "}
                  {user.role || "user"}
                </p>

                <hr />

                <button
                  onClick={() => {
                    setFormData({
                      name: user.name || "",
                      phone: user.phone || ""
                    });
                    setError("");
                    setSuccess("");
                    setIsEditing(true);
                  }}
                  className="btn btn-primary w-100 mb-2"
                >
                  Edit Profile
                </button>

                <Link
                  to="/"
                  className="btn btn-outline-dark w-100 mb-2"
                >
                  Continue Shopping
                </Link>

                <button
                  onClick={handleLogout}
                  className="btn btn-danger w-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <h4 className="fw-bold mb-3">
                  Edit Your Profile
                </h4>

                <form onSubmit={handleUpdate}>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Email Address
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      value={user.email}
                      disabled
                    />

                    <small className="text-muted">
                      Email cannot be changed here.
                    </small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100 mb-2"
                    disabled={loading}
                  >
                    {loading
                      ? "Saving Changes..."
                      : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={() => {
                      setIsEditing(false);
                      setError("");
                    }}
                  >
                    Cancel
                  </button>

                </form>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default Account;
