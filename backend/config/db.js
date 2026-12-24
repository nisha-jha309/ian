import mongoose from "mongoose";

let cachedConnectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!cachedConnectionPromise) {
        const mongoUri = process.env.MONGO_URI?.trim();
        if (!mongoUri) {
            throw new Error("MONGO_URI is not configured.");
        }

        cachedConnectionPromise = mongoose
            .connect(mongoUri, {
                bufferCommands: false,
                serverSelectionTimeoutMS: 8000,
            })
            .then((conn) => {
                console.log(`MongoDB Connected: ${conn.connection.host}`);
                return conn.connection;
            })
            .catch((error) => {
                cachedConnectionPromise = null;
                console.error("MongoDB Connection Failed:", error.message);
                throw error;
            });
    }

    return cachedConnectionPromise;
};

export default connectDB;