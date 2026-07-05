import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

console.log("🔍 Testing MongoDB Connection...\n");
console.log(`Connection String: ${process.env.MONGO.replace(/:[^:]*@/, ":***@")}`);
console.log("Timeouts: 30s for server selection, 45s for socket\n");

mongoose
  .connect(process.env.MONGO, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
  })
  .then(() => {
    console.log("✅ SUCCESS! MongoDB Connected!\n");
    console.log("Database Info:");
    console.log(`  - Status: ${mongoose.connection.readyState === 1 ? "Connected" : "Not connected"}`);
    console.log(`  - Host: ${mongoose.connection.host}`);
    console.log(`  - Database: ${mongoose.connection.name}`);
    console.log(`  - MongoDB Version: ${mongoose.connection.db?.version || "unknown"}`);
    
    process.exit(0);
  })
  .catch((err) => {
    console.log("❌ Connection Failed!\n");
    console.log("Error Details:");
    console.log(`  - Message: ${err.message}`);
    console.log(`  - Code: ${err.code || "N/A"}`);
    console.log(`  - Type: ${err.name}`);
    
    if (err.message.includes("DNS")) {
      console.log("\n💡 Hint: DNS resolution failed. Check MongoDB Atlas IP whitelist!");
    } else if (err.message.includes("authentication")) {
      console.log("\n💡 Hint: Authentication failed. Check username and password!");
    }
    
    process.exit(1);
  });

// Handle timeout
setTimeout(() => {
  console.log("❌ Connection timeout after 35 seconds!");
  console.log("Possible causes:");
  console.log("  - IP not whitelisted in MongoDB Atlas");
  console.log("  - Network firewall blocking connection");
  console.log("  - MongoDB Atlas cluster is paused");
  process.exit(1);
}, 35000);
