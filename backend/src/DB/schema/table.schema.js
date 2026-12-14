import mongoose from "mongoose";

export const tableShapeEnum = {
    CIRCLE: "circle",
    SQUARE: "square",
    RECTANGLE: "rectangle"
};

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
            enum: [tableShapeEnum.CIRCLE, tableShapeEnum.SQUARE, tableShapeEnum.RECTANGLE],
            required: true
        },

        position: {
            x: {
                type: Number,
                required: false,
                min: 0,
                default: 0
            },
            y: {
                type: Number,
                required: false,
                min: 0,
                default: 0
            }
        },
        rotation: {
            type: Number,
            enum: [0, 90],
            default: 0
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
        deletedAt: {
            type: Date,
            default: null
        },
    },
    { timestamps: true }
);

tableSchema.index(
    { restaurantId: 1, tableNumber: 1 },
    { unique: true }
);

const TableModel = mongoose.model("Table", tableSchema);

export default TableModel;
