import express from "express"
import connectDB from './DB/DB.connection.js'
import authController from './modules/auth/auth.controller.js'
import userController from './modules/user/user.controller.js'
import restaurantController from './modules/restaurant/restaurant.controller.js'
import tableController from './modules/table/table.controller.js'
import reservationController from './modules/reservation/reservation.controller.js'
import cors from "cors"
//============================================
import * as dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({
    path: path.resolve(currentDirectory, "../config/.env.dev")
});
//============================================
const app = express()
const port = process.env.PORT || 5000

export const bootstrap = async () => {

    app.use(express.json())

    const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())
    app.use(cors({
        origin: allowedOrigins,
        credentials: true,
    }))

    await connectDB()

    app.use("/auth", authController)
    app.use("/user", userController)
    app.use("/restaurant", restaurantController)
    app.use("/table", tableController)
    app.use("/reserve", reservationController)

    app.use((req, res) => res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "The requested resource was not found." } }))
    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error)
        const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500
        const message = status === 500 ? "Something went wrong. Please try again." : (error.message || "Request failed.")
        if (status === 500) console.error(error)
        return res.status(status).json({ success: false, error: { code: error.code || (status === 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_ERROR"), message } })
    })

    app.listen(port, () => {
        console.log(`Golden Table is listening on port ${port}`)
    })
}
