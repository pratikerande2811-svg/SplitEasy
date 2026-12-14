const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Expense = require("../models/Expense");
const Person = require("../models/Person");

// GET all expenses
router.get("/", async (req, res) => {
    try {
        const expenses = await Expense.find()
            .populate("paidBy", "name")
            .sort({ date: -1 });

        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST add expense
router.post("/", async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (amount === undefined || amount === null ||
            amount === "" || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !mongoose.isValidObjectId(paidBy)) {
            return res.status(400).json({
                message: "Valid payer is required"
            });
        }

        const person = await Person.findById(paidBy);

        if (!person) {
            return res.status(400).json({
                message: "Selected person does not exist"
            });
        }

        const expense = await Expense.create({
            description: description.trim(),
            amount: Number(amount),
            paidBy: person._id
        });

        const savedExpense = await expense.populate("paidBy", "name");

        res.status(201).json(savedExpense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT update expense
router.put("/:id", async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Description is required"
            });
        }

        if (amount === undefined || amount === null ||
            amount === "" || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            });
        }

        if (!paidBy || !mongoose.isValidObjectId(paidBy)) {
            return res.status(400).json({
                message: "Valid payer is required"
            });
        }

        const person = await Person.findById(paidBy);

        if (!person) {
            return res.status(400).json({
                message: "Selected person does not exist"
            });
        }

        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            {
                description: description.trim(),
                amount: Number(amount),
                paidBy: person._id
            },
            { new: true, runValidators: true }
        ).populate("paidBy", "name");

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE expense
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID"
            });
        }

        const expense = await Expense.findByIdAndDelete(req.params.id);

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;