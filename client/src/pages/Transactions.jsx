import { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import TransactionItem from '../components/Transactions/TransactionItem';

export default function Transactions({ onAddTransaction, onEditTransaction }) {
    const { expenses, fetchExpenses, deleteExpense, loading } = useExpenses();
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    const filteredExpenses = expenses.filter(exp => {
        const matchesFilter = filter === 'all' || exp.type === filter;
        const matchesSearch = exp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            exp.categoryName?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            try {
                await deleteExpense(id);
            } catch (error) {
                alert('Failed to delete: ' + error.message);
            }
        }
    };

    return (
        <div className="main-content">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 className="page-title">Transactions</h1>
                    <p className="page-subtitle">Manage your income and expenses</p>
                </div>
                <button className="btn btn-primary" onClick={onAddTransaction}>
                    ➕ Add Transaction
                </button>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="🔍 Search transactions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ maxWidth: '300px' }}
                    />

                    <div className="tabs" style={{ marginBottom: 0, flex: 1, maxWidth: '300px' }}>
                        <button
                            className={`tab ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button
                            className={`tab ${filter === 'income' ? 'active' : ''}`}
                            onClick={() => setFilter('income')}
                            style={filter === 'income' ? { background: 'var(--success)' } : {}}
                        >
                            Income
                        </button>
                        <button
                            className={`tab ${filter === 'expense' ? 'active' : ''}`}
                            onClick={() => setFilter('expense')}
                            style={filter === 'expense' ? { background: 'var(--danger)' } : {}}
                        >
                            Expense
                        </button>
                    </div>
                </div>
            </div>

            {/* Transaction List */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">All Transactions</h3>
                    <span className="card-subtitle">{filteredExpenses.length} items</span>
                </div>

                {loading ? (
                    <div className="empty-state animate-pulse">
                        <p>Loading transactions...</p>
                    </div>
                ) : filteredExpenses.length > 0 ? (
                    <div className="transaction-list">
                        {filteredExpenses.map(tx => (
                            <TransactionItem
                                key={tx._id}
                                transaction={tx}
                                onEdit={onEditTransaction}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📝</div>
                        <h3 className="empty-state-title">No transactions found</h3>
                        <p className="empty-state-text">
                            {searchTerm || filter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Start by adding your first transaction'}
                        </p>
                        {!searchTerm && filter === 'all' && (
                            <button className="btn btn-primary" onClick={onAddTransaction}>
                                ➕ Add Transaction
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
