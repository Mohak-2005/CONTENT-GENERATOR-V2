const mongoose = require("mongoose");
const dns = require("dns");

let cachedConn = global.__mongooseConn || null;
let cachedPromise = global.__mongoosePromise || null;

const connectDB = async () => {
  if (cachedConn && mongoose.connection.readyState === 1) {
    return cachedConn;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("Error connecting to mongoDB: MONGO_URI is not set");
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw new Error("MONGO_URI environment variable is missing");
  }

  try {
    // Use public DNS resolvers locally when Windows DNS refuses SRV queries
    if (!process.env.VERCEL) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }

    if (!cachedPromise) {
      cachedPromise = mongoose.connect(mongoUri);
      global.__mongoosePromise = cachedPromise;
    }

    cachedConn = await cachedPromise;
    global.__mongooseConn = cachedConn;
    console.log(`mongoDB connected ${cachedConn.connection.host}`);
    return cachedConn;
  } catch (error) {
    cachedPromise = null;
    global.__mongoosePromise = null;
    console.error(`Error connecting to mongoDB ${error.message}`);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};

module.exports = connectDB;
