
const express = require("express");
const router = express.Router();

const {
    placeOrder,
    getMyOrders
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");

// PLACE NEW ORDER
router.post("/place", authMiddleware, placeOrder);

// GET MY ORDERS
router.get("/myorders", authMiddleware, getMyOrders);

module.exports = router;
