
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            unique: true,
            lowercase: true
        },

        description: {
            type: String,
            required: true
        },

        images: [
            {
                url: {
                    type: String,
                    required: true
                },
                alt: {
                    type: String,
                    default: ""
                }
            }
        ],

        price: {
            type: Number,
            required: true
        },

        originalPrice: {
            type: Number,
            required: true
        },

        discount: {
            type: Number,
            default: 0
        },

        category: {
            type: String,
            required: true
        },

        subCategory: {
            type: String,
            default: ""
        },

        brand: {
            type: String,
            required: true
        },

        sku: {
            type: String,
            required: true,
            unique: true
        },

        stock: {
            type: Number,
            required: true,
            default: 0
        },

        sizes: [String],

        colors: [String],

        rating: {
            type: Number,
            default: 0
        },

        numReviews: {
            type: Number,
            default: 0
        },

        tags: [String],

        isFeatured: {
            type: Boolean,
            default: false
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
