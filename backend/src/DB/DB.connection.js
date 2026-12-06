import mongoose from "mongoose"

const connectDB = async () => {
    try {
        const connectDB = await mongoose.connect(process.env.DB_URI)
        console.log("DB Connected Successfully")
    } catch (error) {
        console.log(error)
        throw error
    }
}

export default connectDB