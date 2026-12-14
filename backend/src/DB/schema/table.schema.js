import mongoose from 'mongoose'

const tableSchema = new mongoose.Schema({
    restaurantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant",
        required: true
    },

    tableNumber: {
        type: String,
        required: true
    },

    capacity: {
        type: Number,
        required: true
    },

    shape: {
        type: String,
        enum: ["circle", "square", "rectangle",],
        required: true
    },

    position: {
        x: Number,
        y: Number
    },


}, { timestamps: true });

export const TableModel = mongoose.model("Restaurant", tableSchema);