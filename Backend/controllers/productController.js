
const Product = require("../models/Product");

// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
        // Check request body
        console.log("Request Body:", req.body);

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Product data is required. Please send JSON data."
            });
        }

        const {
            name,
            slug,
            description,
            images,
            price,
            originalPrice,
            discount,
            category,
            subCategory,
            brand,
            sku,
            stock,
            sizes,
            colors,
            tags,
            isFeatured
        } = req.body;

        // Validate required fields
        if (
            !name ||
            !description ||
            price === undefined ||
            originalPrice === undefined ||
            !category ||
            !brand ||
            !sku
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product fields.",
                requiredFields: [
                    "name",
                    "description",
                    "price",
                    "originalPrice",
                    "category",
                    "brand",
                    "sku"
                ]
            });
        }

        // Create product
        const product = await Product.create({
            name,
            slug,
            description,
            images,
            price,
            originalPrice,
            discount,
            category,
            subCategory,
            brand,
            sku,
            stock,
            sizes,
            colors,
            tags,
            isFeatured
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        console.error("Create Product Error:", error);

        // Duplicate key error
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Product with this SKU or slug already exists."
            });
        }

        // Mongoose validation error
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};




// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        console.error("Get All Products Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE PRODUCT BY ID
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid product ID"
        });
    }
};


module.exports = {
    createProduct,
    getAllProducts,
    getProductById
};