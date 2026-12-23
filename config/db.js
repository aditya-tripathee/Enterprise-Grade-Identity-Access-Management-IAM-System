import mongoose from "mongoose";

const connectDB = async () => {
    const url = process.env.MONGODB_URI;
    if(!url){
        throw new Error("Please provide the MONODB_URL in the .env file")
    }
    try {
        await mongoose.connect(url);
        console.log("Mongodb connected");
    } catch (error) {
        console.log(`Mongodb connection error ${error}`);
        process.exit(1);
    }
};

export default connectDB;