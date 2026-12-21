const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const peopleRoutes = require("./routes/people");
const expenseRoutes = require("./routes/expenses");
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const groupExpenseRoutes = require("./routes/groupExpenseRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Existing Routes
app.use("/api/people", peopleRoutes);
app.use("/api/expenses", expenseRoutes);

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/groups", groupExpenseRoutes);

app.get("/api/auth/test", (req, res) => {
    res.send("Auth Route Working Successfully!");
});

// MongoDB Connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });
app.get("/test", (req, res) => {
    res.send("SERVER TEST SUCCESSFUL!");
});

app.get("/", (req, res) => {
    res.send("SplitEasy Backend is Running!");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});