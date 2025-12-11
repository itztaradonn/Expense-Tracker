import express from 'express';
import Expense from '../models/Expense.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/expenses
// @desc    Get all expenses for user
router.get('/', protect, async (req, res) => {
    try {
        const expenses = await Expense.find({ user: req.user._id })
            .populate('category', 'name icon color')
            .sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/expenses/stats
// @desc    Get expense statistics
router.get('/stats', protect, async (req, res) => {
    try {
        const expenses = await Expense.find({ user: req.user._id });

        const totalIncome = expenses
            .filter(e => e.type === 'income')
            .reduce((sum, e) => sum + e.amount, 0);

        const totalExpense = expenses
            .filter(e => e.type === 'expense')
            .reduce((sum, e) => sum + e.amount, 0);

        const balance = totalIncome - totalExpense;

        // Get category breakdown
        const categoryBreakdown = {};
        expenses.forEach(e => {
            if (e.type === 'expense') {
                const cat = e.categoryName || 'Uncategorized';
                categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + e.amount;
            }
        });

        // Get monthly data for charts
        const monthlyData = {};
        expenses.forEach(e => {
            const month = new Date(e.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!monthlyData[month]) {
                monthlyData[month] = { income: 0, expense: 0 };
            }
            if (e.type === 'income') {
                monthlyData[month].income += e.amount;
            } else {
                monthlyData[month].expense += e.amount;
            }
        });

        res.json({
            totalIncome,
            totalExpense,
            balance,
            categoryBreakdown,
            monthlyData,
            transactionCount: expenses.length
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/expenses
// @desc    Create an expense
router.post('/', protect, async (req, res) => {
    try {
        const { title, amount, type, category, categoryName, date, description } = req.body;

        const expense = await Expense.create({
            title,
            amount,
            type,
            category,
            categoryName,
            date: date || Date.now(),
            description,
            user: req.user._id
        });

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/expenses/:id
// @desc    Update an expense
router.put('/:id', protect, async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        if (expense.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updated = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
router.delete('/:id', protect, async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        if (expense.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await expense.deleteOne();
        res.json({ message: 'Expense removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
