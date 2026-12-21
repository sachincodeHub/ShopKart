
const express = require("express");

const router = express.Router();

const {
    createProduct
} = require("../controllers/productController");

// CREATE PRODUCT API
router.post("/create", createProduct);

module.exports = router;
