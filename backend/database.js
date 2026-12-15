
const mongoose = require("mongoose");

async function connectToDB() {
    try {
        const mongoUri = process.env.MONGO_URI;

        if (!mongoUri) {
            console.log("❌ MONGO_URI is not defined in .env");
            return;
        }

        await mongoose.connect(mongoUri);

        console.log("✅ Connected to Database");
    } catch (err) {
        console.log("❌ Database connection error:");
        console.log(err.message);
    }
}

module.exports = connectToDB;

