const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const peopleRoutes = require("./routes/people");
const expenseRoutes = require("./routes/expenses");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/people", peopleRoutes);
app.use("/api/expenses", expenseRoutes);

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });

app.get("/", (req, res) => {
    res.send("SplitEasy Backend is Running!");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});