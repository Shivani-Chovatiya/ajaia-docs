import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./app.js";

if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env");
await mongoose.connect(process.env.MONGODB_URI);
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
