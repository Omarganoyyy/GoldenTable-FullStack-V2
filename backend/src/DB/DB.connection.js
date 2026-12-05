import mongoose from "mongoose"

const connectDB = async () => {
    try {
        const connectDB = await mongoose.connect('mongodb://localhost:27017/GoldenTable')
        console.log("DB Connected Successfully")
    } catch (error) {
        console.log(error)
        throw error
    }
}

export default connectDB