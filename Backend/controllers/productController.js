
const Product = require("../models/Product");

// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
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

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createProduct
};
