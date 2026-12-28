const express = require("express");
const router = express.Router();

const {
    addToWishlist,
    getWishlist,
    removeFromWishlist
} = require("../controllers/wishlistController");

const authMiddleware = require("../middleware/authMiddleware");

// ADD TO WISHLIST
router.post("/add", authMiddleware, addToWishlist);

// GET WISHLIST
router.get("/", authMiddleware, getWishlist);

// REMOVE FROM WISHLIST
router.delete("/remove/:productId", authMiddleware, removeFromWishlist);

module.exports = router;