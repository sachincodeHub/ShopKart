
const express = require("express");
const router = express.Router();

const {
    createProduct,
    getAllProducts,
    getProductById
} = require("../controllers/productController");

// CREATE PRODUCT
router.post("/create", createProduct);

// GET ALL PRODUCTS
router.get("/", getAllProducts);

// GET SINGLE PRODUCT BY ID
router.get("/:id", getProductById);

module.exports = router;
