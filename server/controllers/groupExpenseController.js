const Group = require('../models/Group');
const Expense = require('../models/Expense');

// Get Group Expenses
exports.getGroupExpenses = async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!group) {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        const expenses = await Expense.find({
            group: group._id
        }).sort({ date: -1 });

        res.status(200).json({ expenses });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch expenses.'
        });
    }
};

// Add Group Expense
exports.addGroupExpense = async (req, res) => {
    try {
        const { description, amount, paidBy } = req.body;

        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!group) {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        if (!description || !paidBy ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({
                message: 'Valid description, amount and paidBy are required.'
            });
        }

        if (!group.members.includes(paidBy.trim())) {
            return res.status(400).json({
                message: 'PaidBy must be a group member.'
            });
        }

        const expense = await Expense.create({
            description: description.trim(),
            amount: Number(amount),
            paidBy: paidBy.trim(),
            group: group._id
        });

        res.status(201).json({
            message: 'Expense added successfully.',
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add expense.'
        });
    }
};

// Update Group Expense
exports.updateGroupExpense = async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!group) {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        const expense = await Expense.findOne({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found.'
            });
        }

        const { description, amount, paidBy } = req.body;

        if (description !== undefined) {
            if (typeof description !== 'string' || !description.trim()) {
                return res.status(400).json({
                    message: 'Valid description is required.'
                });
            }
            expense.description = description.trim();
        }

        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    message: 'Valid amount is required.'
                });
            }
            expense.amount = Number(amount);
        }

        if (paidBy !== undefined) {
            if (typeof paidBy !== 'string' ||
                !group.members.includes(paidBy.trim())) {
                return res.status(400).json({
                    message: 'PaidBy must be a group member.'
                });
            }
            expense.paidBy = paidBy.trim();
        }

        await expense.save();

        res.status(200).json({
            message: 'Expense updated successfully.',
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update expense.'
        });
    }
};

// Delete Group Expense
exports.deleteGroupExpense = async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!group) {
            return res.status(404).json({
                message: 'Group not found.'
            });
        }

        const expense = await Expense.findOneAndDelete({
            _id: req.params.expenseId,
            group: group._id
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found.'
            });
        }

        res.status(200).json({
            message: 'Expense deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete expense.'
        });
    }
};