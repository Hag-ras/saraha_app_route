import mongoose from "mongoose"
import { DB_URI, PORT } from "../config.js"
import { connectRedis } from "./redis.connection.js";

export const bootStrapDB = async(app)=>{
    try {
        await mongoose.connect(DB_URI)
        await connectRedis()
        app.listen(PORT, ()=>{
        })

    } catch (error) {
        process.exit(1)
    }
}