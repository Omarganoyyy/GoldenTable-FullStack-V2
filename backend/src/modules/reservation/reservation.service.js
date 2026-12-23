import { RestaurantModel } from "../../DB/schema/restaurant.schema.js"
import { buildCells, buildSlots, isValidSlot, todayCairo } from "../../utils/timeSlots/restaurant.timeSlot.js"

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

        const restaurant = await RestaurantModel.findOne({
            _id: restaurantId,
            isDeleted: false,
            cells: {
                $in: requestedCells
            }
        })

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" })
        }

        const restaurantTime = isValidSlot({ startTime: startTime, openingTime: restaurant.openingTime, closingTime: restaurant.closingTime })

        if (!restaurantTime) {
            return res.status(400).json({ message: "Time slot not available" })
        }

        const requestedCells = buildCells(startTime, date)

        return res.status(200).json({
            message: "Done",
            alreadyReservedCells
        })

    } catch (error) {
        return next(error)
    }

}