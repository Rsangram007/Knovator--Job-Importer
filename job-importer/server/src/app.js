require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketIo = require("socket.io");
const cron = require("node-cron");
const cors = require("./middlewares/cors");
const importRoutes = require("./routes/importRoutes");
const { FEEDS } = require("./services/fetchService");
const { worker } = require("./queues/importQueue"); // Start worker

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "http://localhost:3000" } });

app.use(cors);
app.use(express.json());
app.use("/api", importRoutes);
 
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo connected"))
  .catch((err) => console.error(err));

// Make io available
global.io = io; // For services

// FIXED: Cron to every 10 seconds (6-field format: seconds, minutes, hours, day-of-month, month, day-of-week)
// FIXED: Cron to every 30 minutes (6-field format: seconds=0, minutes=0/30, hours=*, etc.)
// Run ALL feeds at 3 different time intervals
const TIME_INTERVALS = [
  // { pattern: "*/30 * * * * *", name: "30 seconds" },
   { pattern: "*/1 * * * *", name: "1 minute" },
  // { pattern: "0 */1 * * *", name: "1 hour" }
];

TIME_INTERVALS.forEach((intervalConfig) => {
  cron.schedule(intervalConfig.pattern, async () => {
    console.log(`Running ALL feeds import every ${intervalConfig.name}`);
    
    for (const feedUrl of FEEDS) {
      await require("./controllers/importController").triggerImport(
        { params: { feedUrl } },
        { json: () => {} }
      );
    }
  });
});

// Worker starts automatically with new Worker()
// No need for worker.run() - it was causing "already running" error

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server on ${PORT}`));

module.exports = { io };