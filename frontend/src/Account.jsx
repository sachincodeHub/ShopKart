
import { useState, useEffect } from "react";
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
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addresses, setAddresses] = useState([]);

  const [editAddressId, setEditAddressId] = useState(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: savedUser?.name || "",
    phone: savedUser?.phone || ""
  });

  const [addressData, setAddressData] = useState({
    fullName: savedUser?.name || "",
    phone: savedUser?.phone || "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India"
  });

  // LOAD SAVED ADDRESSES
  useEffect(() => {
    const fetchAddresses = async () => {
      const token = localStorage.getItem("shopkartToken");

      if (!token) return;

      try {
        const response = await axios.get(
          "http://localhost:5000/api/auth/addresses",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setAddresses(response.data.addresses || []);
      } catch (err) {
        console.log(
          "Address loading:",
          err.response?.data?.message
        );
      }
    };

    if (user) {
      fetchAddresses();
    }
  }, [user]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("shopkartToken");
    localStorage.removeItem("shopkartUser");
    alert("Logout successful!");
    navigate("/");
  };

  // PROFILE INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ADDRESS INPUT CHANGE
  const handleAddressChange = (e) => {
    setAddressData({
      ...addressData,
      [e.target.name]: e.target.value
    });
  };

  // UPDATE PROFILE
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

  // RESET ADDRESS FORM
  const resetAddressForm = () => {
    setAddressData({
      fullName: user?.name || "",
      phone: user?.phone || "",
      street: "",
      city: "",
      state: "",
      pincode: "",
      country: "India"
    });

    setEditAddressId(null);
    setShowAddressForm(false);
  };

  // ADD OR UPDATE ADDRESS
  const handleSaveAddress = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setAddressLoading(true);

    try {
      const token = localStorage.getItem("shopkartToken");

      let response;

      if (editAddressId) {
        // UPDATE EXISTING ADDRESS
        response = await axios.put(
          `http://localhost:5000/api/auth/update-address/${editAddressId}`,
          addressData,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      } else {
        // ADD NEW ADDRESS
        response = await axios.post(
          "http://localhost:5000/api/auth/add-address",
          addressData,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      }

      setAddresses(response.data.addresses || []);

      if (editAddressId) {
        setSuccess("Address updated successfully!");
      } else {
        setSuccess("Address added successfully!");
      }

      resetAddressForm();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Address could not be saved."
      );
    } finally {
      setAddressLoading(false);
    }
  };

  // OPEN EDIT ADDRESS FORM
  const handleEditAddress = (address) => {
    setAddressData({
      fullName: address.fullName || "",
      phone: address.phone || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      country: address.country || "India"
    });

    setEditAddressId(address._id);
    setShowAddressForm(true);

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE ADDRESS
  const handleDeleteAddress = async (addressId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmDelete) return;

    setError("");
    setSuccess("");
    setDeleteLoadingId(addressId);

    try {
      const token = localStorage.getItem("shopkartToken");

      const response = await axios.delete(
        `http://localhost:5000/api/auth/delete-address/${addressId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAddresses(response.data.addresses || []);
      setSuccess("Address deleted successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Address could not be deleted."
      );
    } finally {
      setDeleteLoadingId(null);
    }
  };

  // LOGIN CHECK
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
        <div className="col-md-9 col-lg-7">

          <div className="card border-0 shadow p-4">

            {/* ACCOUNT HEADER */}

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

            {/* SUCCESS MESSAGE */}

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            {/* PROFILE SECTION */}

            <h4 className="fw-bold mb-3">
              Personal Information
            </h4>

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
                  className="btn btn-primary w-100 mb-3"
                >
                  Edit Profile
                </button>
              </>
            ) : (
              <form onSubmit={handleUpdate}>

                <div className="mb-3">
                  <label className="form-label">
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
                  <label className="form-label">
                    Email Address
                  </label>

                  <input
                    type="email"
                    className="form-control"
                    value={user.email}
                    disabled
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100 mb-2"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary w-100 mb-3"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>

              </form>
            )}

            <hr />

            {/* ADDRESS SECTION */}

            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold mb-0">
                My Addresses
              </h4>

              {!showAddressForm && (
                <button
                  className="btn btn-dark btn-sm"
                  onClick={() => {
                    setError("");
                    setSuccess("");

                    setAddressData({
                      fullName: user.name || "",
                      phone: user.phone || "",
                      street: "",
                      city: "",
                      state: "",
                      pincode: "",
                      country: "India"
                    });

                    setEditAddressId(null);
                    setShowAddressForm(true);
                  }}
                >
                  + Add Address
                </button>
              )}
            </div>

            {/* NO ADDRESS MESSAGE */}

            {addresses.length === 0 && !showAddressForm && (
              <div className="text-center border rounded p-4 mb-3">
                <h5>No Address Saved</h5>

                <p className="text-muted mb-0">
                  Add your delivery address.
                </p>
              </div>
            )}

            {/* SAVED ADDRESSES */}

            {addresses.map((address) => (
              <div
                key={address._id}
                className="border rounded p-3 mb-3"
              >
                <h6 className="fw-bold">
                  {address.fullName}
                </h6>

                <p className="mb-1">
                  {address.street}
                </p>

                <p className="mb-1">
                  {address.city}, {address.state} - {address.pincode}
                </p>

                <p className="mb-1">
                  Phone: {address.phone}
                </p>

                <small className="text-muted d-block mb-3">
                  {address.country}
                </small>

                {/* EDIT AND DELETE BUTTONS */}

                <div className="d-flex gap-2">

                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm flex-fill"
                    onClick={() => handleEditAddress(address)}
                  >
                    Edit Address
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm flex-fill"
                    onClick={() => handleDeleteAddress(address._id)}
                    disabled={deleteLoadingId === address._id}
                  >
                    {deleteLoadingId === address._id
                      ? "Deleting..."
                      : "Delete Address"}
                  </button>

                </div>
              </div>
            ))}

            {/* ADD / EDIT ADDRESS FORM */}

            {showAddressForm && (
              <div className="border rounded p-3 mb-3">

                <h5 className="fw-bold mb-3">
                  {editAddressId
                    ? "Edit Address"
                    : "Add New Address"}
                </h5>

                <form onSubmit={handleSaveAddress}>

                  <div className="mb-3">
                    <label className="form-label">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="fullName"
                      className="form-control"
                      value={addressData.fullName}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={addressData.phone}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      House / Street Address
                    </label>

                    <textarea
                      name="street"
                      className="form-control"
                      rows="2"
                      value={addressData.street}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      City
                    </label>

                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      value={addressData.city}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      State
                    </label>

                    <input
                      type="text"
                      name="state"
                      className="form-control"
                      value={addressData.state}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      PIN Code
                    </label>

                    <input
                      type="text"
                      name="pincode"
                      className="form-control"
                      value={addressData.pincode}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Country
                    </label>

                    <input
                      type="text"
                      name="country"
                      className="form-control"
                      value={addressData.country}
                      onChange={handleAddressChange}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100 mb-2"
                    disabled={addressLoading}
                  >
                    {addressLoading
                      ? "Saving..."
                      : editAddressId
                        ? "Update Address"
                        : "Save Address"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={resetAddressForm}
                    disabled={addressLoading}
                  >
                    Cancel
                  </button>

                </form>
              </div>
            )}

            <hr />

            {/* BOTTOM BUTTONS */}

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

          </div>
        </div>
      </div>
    </div>
  );
}

export default Account;
