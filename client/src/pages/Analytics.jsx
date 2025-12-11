import { useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';

export default function Analytics() {
    const { stats, expenses, fetchExpenses, fetchStats } = useExpenses();

    useEffect(() => {
        fetchExpenses();
        fetchStats();
    }, [fetchExpenses, fetchStats]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    // Category breakdown data
    const categoryData = stats?.categoryBreakdown
        ? Object.entries(stats.categoryBreakdown)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
        : [];

    // Monthly trend data
    const monthlyData = stats?.monthlyData
        ? Object.entries(stats.monthlyData).map(([month, data]) => ({
            month,
            income: data.income,
            expense: data.expense,
            savings: data.income - data.expense
        }))
        : [];

    // Daily spending for current month
    const today = new Date();
    const currentMonthExpenses = expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getMonth() === today.getMonth() &&
            expDate.getFullYear() === today.getFullYear() &&
            exp.type === 'expense';
    });

    const dailyData = [];
    for (let i = 1; i <= today.getDate(); i++) {
        const dayExpenses = currentMonthExpenses.filter(exp =>
            new Date(exp.date).getDate() === i
        );
        const total = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        dailyData.push({ day: i, amount: total });
    }

    const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#facc15'];

    const totalExpenses = stats?.totalExpense || 0;
    const avgDaily = currentMonthExpenses.length > 0
        ? currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0) / today.getDate()
        : 0;

    return (
        <div className="main-content">
            <div className="page-header">
                <h1 className="page-title">Analytics</h1>
                <p className="page-subtitle">Insights into your spending habits</p>
            </div>

            {/* Summary Cards */}
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card" style={{ borderTop: '3px solid var(--primary)' }}>
                    <div className="stat-card-label">This Month's Expenses</div>
                    <div className="stat-card-value" style={{ color: 'var(--danger)' }}>
                        {formatCurrency(currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0))}
                    </div>
                </div>
                <div className="stat-card" style={{ borderTop: '3px solid var(--info)' }}>
                    <div className="stat-card-label">Daily Average</div>
                    <div className="stat-card-value">{formatCurrency(avgDaily)}</div>
                </div>
                <div className="stat-card" style={{ borderTop: '3px solid var(--warning)' }}>
                    <div className="stat-card-label">Top Category</div>
                    <div className="stat-card-value" style={{ fontSize: '1.25rem' }}>
                        {categoryData[0]?.name || 'N/A'}
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>

                {/* Spending Trend */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">📈 Monthly Trend</h3>
                    </div>
                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                                <YAxis stroke="#71717a" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                                    formatter={(value) => formatCurrency(value)}
                                />
                                <Area type="monotone" dataKey="income" stroke="#22c55e" fill="url(#incomeGradient)" />
                                <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#expenseGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state">
                            <p className="empty-state-text">Not enough data yet</p>
                        </div>
                    )}
                </div>

                {/* Category Breakdown */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">🥧 Spending by Category</h3>
                    </div>
                    {categoryData.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                                        formatter={(value) => formatCurrency(value)}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {categoryData.slice(0, 5).map((cat, index) => (
                                    <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div className="category-dot" style={{ background: COLORS[index % COLORS.length] }}></div>
                                            <span style={{ fontSize: '0.875rem' }}>{cat.name}</span>
                                        </div>
                                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(cat.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">
                            <p className="empty-state-text">Add expenses to see breakdown</p>
                        </div>
                    )}
                </div>

                {/* Daily Spending */}
                <div className="chart-container" style={{ gridColumn: 'span 2' }}>
                    <div className="chart-header">
                        <h3 className="chart-title">📊 Daily Spending This Month</h3>
                    </div>
                    {dailyData.some(d => d.amount > 0) ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
                                <YAxis stroke="#71717a" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                                    formatter={(value) => formatCurrency(value)}
                                    labelFormatter={(label) => `Day ${label}`}
                                />
                                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state">
                            <p className="empty-state-text">No expenses recorded this month</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
