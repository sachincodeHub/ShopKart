
const express = require("express");
const router = express.Router();

const {
    signup,
    login,
    updateProfile,
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/signup", signup);
router.post("/login", login);

router.put("/update-profile", authMiddleware, updateProfile);

router.post("/add-address", authMiddleware, addAddress);

router.get("/addresses", authMiddleware, getAddresses);

router.put("/update-address/:addressId", authMiddleware, updateAddress);

router.delete("/delete-address/:addressId", authMiddleware, deleteAddress);

module.exports = router;
