import express from "express"
import connectDB from './DB/DB.connection.js'
import authController from './modules/auth/auth.controller.js'
import userController from './modules/user/user.controller.js'
import restaurantController from './modules/restaurant/restaurant.controller.js'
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

    app.use(cors({
        origin: 'http://localhost:5173',
        credentials: true,
    }))

    await connectDB()

    app.use("/auth", authController)
    app.use("/user", userController)
    app.use("/restaurant", restaurantController)

    app.listen(port, () => {
        console.log(`Golden Table is listening on port ${port}`)
    })
}