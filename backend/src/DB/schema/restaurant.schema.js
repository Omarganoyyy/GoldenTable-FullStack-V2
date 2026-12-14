import mongoose from "mongoose";

export const vibesOptions = [
    "romantic",
    "family",
    "casual",
    "fine-dining",
    "outdoor",
    "rooftop",
    "business",
    "live-music"
];

const restaurantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    location: {
        type: String,
        required: true
    },

    vibe: [{
        type: String
    }],

    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    isAvailable: {
        type: Boolean,
        default: true
    },

    featured: {
        type: Boolean,
        default: false
    },


    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }


}, { timestamps: true });

export const RestaurantModel = mongoose.model("Restaurant", restaurantSchema);