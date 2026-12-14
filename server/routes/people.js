const express = require("express");
const router = express.Router();

const Person = require("../models/Person");
const Expense = require("../models/Expense");

// GET all people
router.get("/", async (req, res) => {
    try {
        const people = await Person.find().sort({ name: 1 });
        res.status(200).json(people);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST add a person
router.post("/", async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Person name is required"
            });
        }

        const existingPerson = await Person.findOne({
            name: { $regex: `^${name.trim()}$`, $options: "i" }
        });

        if (existingPerson) {
            return res.status(400).json({
                message: "Person already exists"
            });
        }

        const person = await Person.create({
            name: name.trim()
        });

        res.status(201).json(person);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE a person
router.delete("/:id", async (req, res) => {
    try {
        const person = await Person.findByIdAndDelete(req.params.id);

        if (!person) {
            return res.status(404).json({
                message: "Person not found"
            });
        }

        await Expense.deleteMany({ paidBy: person._id });

        res.status(200).json({
            message: "Person and related expenses deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;