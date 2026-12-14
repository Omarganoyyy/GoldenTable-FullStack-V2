import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
    {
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
            required: true,
            min: 1
        },

        shape: {
            type: String,
            enum: ["circle", "square", "rectangle"],
            required: true
        },

        position: {
            x: {
                type: Number,
                required: true,
                min: 0
            },
            y: {
                type: Number,
                required: true,
                min: 0
            }
        },

        // Table rotation: only 0 or 90 degrees
        rotation: {
            type: Number,
            enum: [0, 90],
            default: 0
        }
    },
    { timestamps: true }
);

tableSchema.index(
    { restaurantId: 1, tableNumber: 1 },
    { unique: true }
);

const TableModel = mongoose.model("Table", tableSchema);

export default TableModel;