import { ReservationModel } from "../../DB/schema/reservation.schema.js"
import { RestaurantModel } from "../../DB/schema/restaurant.schema.js"
import TableModel from "../../DB/schema/table.schema.js"
import UserModel from "../../DB/schema/user.schema.js"
import { buildCells, buildSlots, isPastSlot, isValidSlot, to24h, todayCairo } from "../../utils/timeSlots/restaurant.timeSlot.js"

export const availableTimeSlots = async (req, res, next) => {
    try {
        const { restaurantId } = req.params

        const { date } = req.query

        const restaurant = await RestaurantModel.findOne({
            _id: restaurantId,
            isDeleted: false
        })

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" })
        }

        if (date < todayCairo()) {
            return res.status(400).json({
                success: false,
                message: 'Cannot retrieve slots for a past date'
            });
        }

        const availableTimeSlots = buildSlots({
            openingTime: restaurant.openingTime,
            closingTime: restaurant.closingTime,
            date
        })

        return res.status(200).json({
            message: "Done",
            availableTimeSlots,
            date
        })

    } catch (error) {
        return next(error)
    }
}

export const availableTables = async (req, res, next) => {
    try {
        const { restaurantId } = req.params
        const { date, startTime } = req.query

        const restaurant = await RestaurantModel.findOne({ _id: restaurantId, isDeleted: false })
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" })
        }

        if (!isValidSlot({ startTime, openingTime: restaurant.openingTime, closingTime: restaurant.closingTime })) {
            return res.status(400).json({ message: "Time slot not available" })
        }

        if (isPastSlot(date, startTime)) {
            return res.status(400).json({ message: "Cannot check a time in the past" })
        }

        const requestedCells = buildCells(to24h(startTime), date)

        const busyTableIds = await ReservationModel.find({
            restaurantId,
            status: "confirmed",
            cells: { $in: requestedCells }
        }).distinct("tableId")

        const tables = await TableModel.find({
            restaurantId,
            isDeleted: { $ne: true },
            _id: { $nin: busyTableIds },
        }).sort({ tableNumber: 1 })

        return res.status(200).json({ message: "Done", tables })
    } catch (error) {
        return next(error)
    }
}

export const reserve = async (req, res, next) => {
    try {

        const { restaurantId, tableId, date, startTime, notes } = req.body

        const userId = req.user._id

        const restaurant = await RestaurantModel.findOne({
            _id: restaurantId,
            isDeleted: false
        })

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" })
        }

        const checkSlots = isValidSlot({ startTime, openingTime: restaurant.openingTime, closingTime: restaurant.closingTime })


        const table = await TableModel.findOne({
            _id: tableId,
            isDeleted: false
        })

        if (!table) {
            return res.status(404).json({ message: "Table not found" })
        }

        const alreadyReservations = await ReservationModel.find({
            restaurantId,
            status: "confirmed",
            cells: { $in: requestedCells }
        })

    } catch (error) {
        return next(error)
    }
}