import { useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export default function Dashboard({ onAddTransaction }) {
    const { expenses, stats, fetchExpenses, fetchStats, loading } = useExpenses();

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

    const recentTransactions = expenses.slice(0, 5);

    // Prepare chart data
    const categoryData = stats?.categoryBreakdown
        ? Object.entries(stats.categoryBreakdown).map(([name, value]) => ({
            name,
            value
        }))
        : [];

    const monthlyChartData = stats?.monthlyData
        ? Object.entries(stats.monthlyData)
            .slice(-6)
            .map(([month, data]) => ({
                month,
                income: data.income,
                expense: data.expense
            }))
        : [];

    const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

    return (
        <div className="main-content">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Track your financial overview</p>
                </div>
                <button className="btn btn-primary" onClick={onAddTransaction}>
                    ➕ Add Transaction
                </button>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card income">
                    <div className="stat-card-icon">💰</div>
                    <div className="stat-card-label">Total Income</div>
                    <div className="stat-card-value">{formatCurrency(stats?.totalIncome || 0)}</div>
                </div>

                <div className="stat-card expense">
                    <div className="stat-card-icon">💸</div>
                    <div className="stat-card-label">Total Expenses</div>
                    <div className="stat-card-value">{formatCurrency(stats?.totalExpense || 0)}</div>
                </div>

                <div className="stat-card balance">
                    <div className="stat-card-icon">📊</div>
                    <div className="stat-card-label">Balance</div>
                    <div className="stat-card-value" style={{
                        color: (stats?.balance || 0) >= 0 ? 'var(--success)' : 'var(--danger)'
                    }}>
                        {formatCurrency(stats?.balance || 0)}
                    </div>
                </div>

                <div className="stat-card" style={{ borderTop: '3px solid var(--primary)' }}>
                    <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>📝</div>
                    <div className="stat-card-label">Transactions</div>
                    <div className="stat-card-value">{stats?.transactionCount || 0}</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Monthly Chart */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">Monthly Overview</h3>
                    </div>
                    {monthlyChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={monthlyChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                                <YAxis stroke="#71717a" fontSize={12} />
                                <Tooltip
                                    contentStyle={{
                                        background: '#1a1a1a',
                                        border: '1px solid #333',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">📊</div>
                            <p className="empty-state-text">No data to display yet</p>
                        </div>
                    )}
                </div>

                {/* Category Pie Chart */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">Expenses by Category</h3>
                    </div>
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: '#1a1a1a',
                                        border: '1px solid #333',
                                        borderRadius: '8px'
                                    }}
                                    formatter={(value) => formatCurrency(value)}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">🥧</div>
                            <p className="empty-state-text">Add expenses to see breakdown</p>
                        </div>
                    )}
                    {categoryData.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                            {categoryData.map((cat, index) => (
                                <div key={cat.name} className="category-tag">
                                    <div className="category-dot" style={{ background: COLORS[index % COLORS.length] }}></div>
                                    {cat.name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Recent Transactions</h3>
                    <span className="card-subtitle">{recentTransactions.length} items</span>
                </div>

                {loading ? (
                    <div className="empty-state animate-pulse">
                        <p>Loading...</p>
                    </div>
                ) : recentTransactions.length > 0 ? (
                    <div className="transaction-list">
                        {recentTransactions.map(tx => (
                            <div key={tx._id} className="transaction-item">
                                <div className="transaction-icon">
                                    {tx.type === 'income' ? '💰' : '💸'}
                                </div>
                                <div className="transaction-info">
                                    <div className="transaction-title">{tx.title}</div>
                                    <div className="transaction-meta">
                                        <span>{new Date(tx.date).toLocaleDateString()}</span>
                                        {tx.categoryName && <span className="category-tag">{tx.categoryName}</span>}
                                    </div>
                                </div>
                                <div className={`transaction-amount ${tx.type}`}>
                                    {tx.type === 'income' ? '+' : '-'}
                                    {formatCurrency(tx.amount)}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📝</div>
                        <h3 className="empty-state-title">No transactions yet</h3>
                        <p className="empty-state-text">Start tracking your expenses by adding your first transaction</p>
                        <button className="btn btn-primary" onClick={onAddTransaction}>
                            ➕ Add Transaction
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
