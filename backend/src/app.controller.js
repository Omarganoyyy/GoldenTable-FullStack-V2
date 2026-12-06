import express from "express"
import connectDB from './DB/DB.connection.js'
import authController from './modules/auth/auth.controller.js'
import cors from "cors"
//============================================
const app = express()
const port = 3000

export const bootstrap = async () => {

    app.use(express.json())

    app.use(cors())

    await connectDB()

    app.use("/auth", authController)

    app.listen(port, () => {
        console.log(`Golden Table is listening on port ${port}`)
    })
}