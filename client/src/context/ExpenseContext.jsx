import { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ExpenseContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || '';

export function ExpenseProvider({ children }) {
    const { user } = useAuth();
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(false);

    const getAuthHeaders = useCallback(() => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user?.token}`
    }), [user?.token]);

    // Fetch all expenses
    const fetchExpenses = useCallback(async () => {
        if (!user?.token) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/expenses`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setExpenses(data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    }, [user?.token, getAuthHeaders]);

    // Fetch stats
    const fetchStats = useCallback(async () => {
        if (!user?.token) return;
        try {
            const res = await fetch(`${API_URL}/api/expenses/stats`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }, [user?.token, getAuthHeaders]);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        if (!user?.token) return;
        try {
            const res = await fetch(`${API_URL}/api/categories`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (res.ok) setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    }, [user?.token, getAuthHeaders]);

    // Add expense
    const addExpense = async (expenseData) => {
        const res = await fetch(`${API_URL}/api/expenses`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(expenseData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setExpenses(prev => [data, ...prev]);
        fetchStats();
        return data;
    };

    // Update expense
    const updateExpense = async (id, expenseData) => {
        const res = await fetch(`${API_URL}/api/expenses/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(expenseData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setExpenses(prev => prev.map(e => e._id === id ? data : e));
        fetchStats();
        return data;
    };

    // Delete expense
    const deleteExpense = async (id) => {
        const res = await fetch(`${API_URL}/api/expenses/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message);
        }
        setExpenses(prev => prev.filter(e => e._id !== id));
        fetchStats();
    };

    // Add category
    const addCategory = async (categoryData) => {
        const res = await fetch(`${API_URL}/api/categories`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(categoryData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setCategories(prev => [data, ...prev]);
        return data;
    };

    // Delete category
    const deleteCategory = async (id) => {
        const res = await fetch(`${API_URL}/api/categories/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message);
        }
        setCategories(prev => prev.filter(c => c._id !== id));
    };

    return (
        <ExpenseContext.Provider value={{
            expenses,
            categories,
            stats,
            loading,
            fetchExpenses,
            fetchStats,
            fetchCategories,
            addExpense,
            updateExpense,
            deleteExpense,
            addCategory,
            deleteCategory
        }}>
            {children}
        </ExpenseContext.Provider>
    );
}

export function useExpenses() {
    const context = useContext(ExpenseContext);
    if (!context) {
        throw new Error('useExpenses must be used within an ExpenseProvider');
    }
    return context;
}
