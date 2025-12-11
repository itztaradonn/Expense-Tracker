import { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';

const DEFAULT_CATEGORIES = {
    expense: [
        { name: 'Food & Dining', icon: '🍔', color: '#ef4444' },
        { name: 'Shopping', icon: '🛍️', color: '#f59e0b' },
        { name: 'Transportation', icon: '🚗', color: '#3b82f6' },
        { name: 'Entertainment', icon: '🎬', color: '#8b5cf6' },
        { name: 'Bills & Utilities', icon: '💡', color: '#06b6d4' },
        { name: 'Healthcare', icon: '🏥', color: '#22c55e' },
    ],
    income: [
        { name: 'Salary', icon: '💼', color: '#22c55e' },
        { name: 'Freelance', icon: '💻', color: '#6366f1' },
        { name: 'Investment', icon: '📈', color: '#f59e0b' },
        { name: 'Gift', icon: '🎁', color: '#ec4899' },
    ]
};

export default function Categories() {
    const { categories, fetchCategories, addCategory, deleteCategory } = useExpenses();
    const [showModal, setShowModal] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', icon: '📁', color: '#6366f1', type: 'expense' });
    const [activeTab, setActiveTab] = useState('expense');

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleAddCategory = async (e) => {
        e.preventDefault();
        if (!newCategory.name.trim()) return;

        try {
            await addCategory(newCategory);
            setNewCategory({ name: '', icon: '📁', color: '#6366f1', type: 'expense' });
            setShowModal(false);
        } catch (error) {
            alert('Failed to add category: ' + error.message);
        }
    };

    const handleAddDefault = async (cat, type) => {
        try {
            await addCategory({ ...cat, type });
        } catch (error) {
            alert('Failed to add category: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this category?')) {
            try {
                await deleteCategory(id);
            } catch (error) {
                alert('Failed to delete: ' + error.message);
            }
        }
    };

    const filteredCategories = categories.filter(c => c.type === activeTab);

    const EMOJI_OPTIONS = ['📁', '🍔', '🛍️', '🚗', '🎬', '💡', '🏥', '💼', '💻', '📈', '🎁', '✈️', '🏠', '📚', '🎮', '💪', '☕', '🎵'];
    const COLOR_OPTIONS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#06b6d4'];

    return (
        <div className="main-content">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="page-title">Categories</h1>
                    <p className="page-subtitle">Organize your transactions</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    ➕ Add Category
                </button>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ maxWidth: '300px', marginBottom: '1.5rem' }}>
                <button
                    className={`tab ${activeTab === 'expense' ? 'active' : ''}`}
                    onClick={() => setActiveTab('expense')}
                    style={activeTab === 'expense' ? { background: 'var(--danger)' } : {}}
                >
                    💸 Expense
                </button>
                <button
                    className={`tab ${activeTab === 'income' ? 'active' : ''}`}
                    onClick={() => setActiveTab('income')}
                    style={activeTab === 'income' ? { background: 'var(--success)' } : {}}
                >
                    💰 Income
                </button>
            </div>

            {/* Categories Grid */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Your {activeTab === 'expense' ? 'Expense' : 'Income'} Categories</h3>
                    <span className="card-subtitle">{filteredCategories.length} categories</span>
                </div>

                {filteredCategories.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                        {filteredCategories.map(cat => (
                            <div key={cat._id} className="card" style={{
                                padding: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                borderLeft: `4px solid ${cat.color}`
                            }}>
                                <span style={{ fontSize: '1.5rem' }}>{cat.icon}</span>
                                <span style={{ flex: 1, fontWeight: 500 }}>{cat.name}</span>
                                <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(cat._id)}>
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">🏷️</div>
                        <h3 className="empty-state-title">No categories yet</h3>
                        <p className="empty-state-text">Add custom categories or use our suggested ones below</p>
                    </div>
                )}
            </div>

            {/* Suggested Categories */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header">
                    <h3 className="card-title">💡 Suggested Categories</h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {DEFAULT_CATEGORIES[activeTab].map(cat => {
                        const exists = categories.some(c => c.name === cat.name && c.type === activeTab);
                        return (
                            <button
                                key={cat.name}
                                className="btn btn-secondary btn-sm"
                                style={{
                                    opacity: exists ? 0.5 : 1,
                                    pointerEvents: exists ? 'none' : 'auto'
                                }}
                                onClick={() => handleAddDefault(cat, activeTab)}
                                disabled={exists}
                            >
                                {cat.icon} {cat.name} {exists ? '✓' : '+'}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Add Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Add Category</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleAddCategory}>
                            <div className="modal-body">
                                <div className="tabs" style={{ marginBottom: '1rem' }}>
                                    <button
                                        type="button"
                                        className={`tab ${newCategory.type === 'expense' ? 'active' : ''}`}
                                        onClick={() => setNewCategory({ ...newCategory, type: 'expense' })}
                                        style={newCategory.type === 'expense' ? { background: 'var(--danger)' } : {}}
                                    >
                                        Expense
                                    </button>
                                    <button
                                        type="button"
                                        className={`tab ${newCategory.type === 'income' ? 'active' : ''}`}
                                        onClick={() => setNewCategory({ ...newCategory, type: 'income' })}
                                        style={newCategory.type === 'income' ? { background: 'var(--success)' } : {}}
                                    >
                                        Income
                                    </button>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Category Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g. Groceries"
                                        value={newCategory.name}
                                        onChange={e => setNewCategory({ ...newCategory, name: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Icon</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {EMOJI_OPTIONS.map(emoji => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                style={{
                                                    width: 40,
                                                    height: 40,
                                                    fontSize: '1.25rem',
                                                    background: newCategory.icon === emoji ? 'var(--primary)' : 'var(--bg-tertiary)',
                                                    border: 'none',
                                                    borderRadius: 'var(--radius-md)',
                                                    cursor: 'pointer'
                                                }}
                                                onClick={() => setNewCategory({ ...newCategory, icon: emoji })}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Color</label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {COLOR_OPTIONS.map(color => (
                                            <button
                                                key={color}
                                                type="button"
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    background: color,
                                                    border: newCategory.color === color ? '3px solid white' : 'none',
                                                    borderRadius: '50%',
                                                    cursor: 'pointer'
                                                }}
                                                onClick={() => setNewCategory({ ...newCategory, color })}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Add Category
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
