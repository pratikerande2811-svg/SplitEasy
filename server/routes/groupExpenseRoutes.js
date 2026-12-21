const express = require('express');
const router = express.Router();

const {
    getGroupExpenses,
    addGroupExpense,
    updateGroupExpense,
    deleteGroupExpense
} = require('../controllers/groupExpenseController');

const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/:id/expenses', getGroupExpenses);
router.post('/:id/expenses', addGroupExpense);
router.put('/:id/expenses/:expenseId', updateGroupExpense);
router.delete('/:id/expenses/:expenseId', deleteGroupExpense);

module.exports = router;