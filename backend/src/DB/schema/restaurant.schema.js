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

// const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const HOUR_12_REGEX = /^(0[1-9]|1[0-2]):00 (AM|PM)$/;

export const DEFAULT_OPENING = "12:00 PM";
export const DEFAULT_CLOSING = "11:00 PM";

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
    },
    openingTime: {
        type: String,
        default: DEFAULT_OPENING,
        match: [HOUR_12_REGEX, "Time must be a full hour in 12-hour format, e.g. 07:00 PM"]
    },
    closingTime: {
        type: String,
        default: DEFAULT_CLOSING,
        match: [HOUR_12_REGEX, "Time must be a full hour in 12-hour format, e.g. 07:00 PM"]
    },


}, { timestamps: true });

export const RestaurantModel = mongoose.model("Restaurant", restaurantSchema);