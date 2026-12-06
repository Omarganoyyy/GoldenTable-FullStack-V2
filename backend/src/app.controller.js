import express from "express"
import connectDB from './DB/DB.connection.js'
import authController from './modules/auth/auth.controller.js'
//============================================

const app = express()
const port = process.env.PORT || 5000

export const bootstrap = async () => {

    app.use(express.json())

    app.use(cors())

    await connectDB()

    app.use("/auth",authController)

    app.listen(port, () => {
        console.log(`Golden Table is listening on port ${port}`)
    })
}