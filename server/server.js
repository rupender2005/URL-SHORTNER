require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createUrlRouter } = require("./routes/urlRoutes");
const { connectDB } = require("./config/db");
const { ResponseHandler } = require("./helpers/responseHandler");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => ResponseHandler(res, 200, true, "Server is running"));
app.use("/api", createUrlRouter());
app.use((req, res) => ResponseHandler(res, 404, false, "Route not found"));

connectDB().then(() => {
  app.listen(port, () => console.log("Server listening on port " + port));
});
