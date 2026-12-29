/*
TODO:
start storing each game as a separate game in database
add hotstreak mark (?)
pull games and add stats
background process that catches if a game is missing and adding it

give players a LAST REPAIRED (timestamp) and then only run overhead on them when it exceeds a certain amount of time

add +/-
*/
require("dotenv").config();

// initialize firestore singleton
const { firestore } = require("./database/firestore");

// initialize redis singleton
const redis = require("./cache/redis");
(async () => {
  // await redis.clear();
  // await redis.del("services:rankTracker");
  // console.log(await redis.get('services:rankTracker:log'));
  // console.log(await redis.keys("service", { sort: true }));
  // for (let key of await redis.keys("service", { sort: true })) {
  //   await redis.del(key);
  // }
  // console.log(await redis.del("services:rankTracker"));
  // console.log(await redis.get("services:rankTracker"))
  // console.log(await redis.keys());
  // console.log(await redis.del('services:rankTracker:users:bgYQggIxUXi6zgmL9b62rky1Sw9TfagDdPE-FTwt0FTb3b6I0t8PemfTnXbm7WTO4ngmTzyh1UJ6LQ'))
  // require("fs").writeFileSync("hydrofootprint.txt", JSON.stringify(await redis.get('services:rankTracker:users:H8DBaygO1ywhnT4WqxiS29dYSAD0PLZstExfGXuc9bjGqgQPCJZAwR2JW_wZ9xa7OLPr89huafr7Yg')));
})();

const serviceRunner = require("./src/libraries/serviceRunner");
serviceRunner.runServices();

// Load required modules
const path = require("path");
const express = require("express");
const bodyParser = require("body-parser");

// Load route handlers
const deckBuilderRoutes = require("./src/routes/deckBuilderRoutes");
const mangoChessRoutes = require("./src/routes/mangoChessRoutes");
const rankTrackerRoutes = require("./src/routes/rankTrackerRoutes");

// Initialize Express app
const app = express();

// Use environment variable for port or default to 5500
const port = process.env.PORT || 5500;

// Configure view engine and views directory for server-side templating
app.set("views", path.join(__dirname, "src", "views"));
app.set("view engine", "ejs");

// Use bodyParser middleware to parse request bodies to JSON
app.use(bodyParser.json());

// Define routes for specific paths
app.use("/", deckBuilderRoutes);
app.use("/deckbuilder", deckBuilderRoutes);
// app.use("/deck-builder", deckBuilderRoutes);
app.use("/mangochess", mangoChessRoutes);
app.use("/ranktracker", rankTrackerRoutes);

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));
app.use('/card', express.static(path.join(__dirname, "cards")));
// app.use('/asset', express.static(path.join(__dirname, "assets")));

const server = app.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});

// Setup Socket.IO with proper CORS
const { Server } = require("socket.io");
const io = new Server(server, {
  cors: {
    origin: "*", // Change to specific origin if needed
    methods: ["GET", "POST"],
  },
});

// Handle Socket.IO connections
io.on("connection", (socket) => {
  console.log(`New client connected: ${socket.id}`);

  // Listen for mouse data from client
  socket.on("mouse", (data) => {
    console.log(`Mouse data from ${socket.id}: x=${data.x}, y=${data.y}`);

    // Broadcast to everyone except sender
    socket.broadcast.emit("mouse", data);

    // If you want to send to everyone including sender:
    // io.emit('mouse', data);
  });

  // Handle disconnects
  socket.on("disconnect", (reason) => {
    console.log(`Client disconnected: ${socket.id} (${reason})`);
  });
});

module.exports = app;
