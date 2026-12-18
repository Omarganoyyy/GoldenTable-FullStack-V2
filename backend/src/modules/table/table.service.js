import { RestaurantModel } from "../../DB/schema/restaurant.schema.js";
import TableModel from "../../DB/schema/table.schema.js";

export const addTable = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;
        const { tableNumber, capacity, shape, position, rotation } = req.body;

        const restaurant = await RestaurantModel.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }
        if (restaurant.isDeleted) {
            return res.status(400).json({ message: "Restaurant is Deleted" });
        }

        const table = await TableModel.create({
            restaurantId,
            tableNumber,
            capacity,
            shape,
            position,
            rotation
        });

        return res.status(201).json({ message: "Table has created Successfully", table });
    } catch (error) {
        return next(error);
    }
};

export const updateTable = async (req, res, next) => {
    try {
        const { tableId } = req.params;
        const { tableNumber, capacity, shape, position, rotation } = req.body;

        const table = await TableModel.findById(tableId);
        if (!table) {
            return res.status(404).json({ message: "Table not found" });
        }
        if (table.isDeleted) {
            return res.status(400).json({ message: "Table is Deleted" });
        }

        const updatedTable = await TableModel.findByIdAndUpdate(
            tableId,
            { $set: { tableNumber, capacity, shape, position, rotation } },
            { new: true, runValidators: true }
        );

        return res.status(200).json({ message: "Table has Updated Successfully", updatedTable });
    } catch (error) {
        return next(error);
    }
};

export const getTables = async (req, res, next) => {

    try {
        const { restaurantId } = req.params

        const restaurant = await RestaurantModel.findOne({
            _id: restaurantId,
            isDeleted: false
        })

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" })
        }

        const tables = await TableModel.find({
            restaurantId
        }).sort({ tableNumber: 1 })

        return res.status(200).json({ message: "Tables retrieved successfully", tables })

    } catch (error) {
        return next(error)
    }
}

export const deleteTable = async (req,res,next) => {
    try {
        const { tableId } = req.params

        const table =await TableModel.findByIdAndDelete(tableId)

        if (!table) {
            return res.status(404).json({ message: "Table not found" })
        }

        return res.status(200).json({ message: "Done" })
    } catch (error) {
        return next(error)
    }
}