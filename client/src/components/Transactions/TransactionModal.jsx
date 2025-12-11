import { useState } from 'react';

export default function TransactionModal({ isOpen, onClose, onSave, transaction, categories }) {
    const [formData, setFormData] = useState(transaction || {
        title: '',
        amount: '',
        type: 'expense',
        categoryName: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.title.trim()) {
            setError('Title is required');
            return;
        }
        if (!formData.amount || formData.amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        try {
            await onSave({
                ...formData,
                amount: parseFloat(formData.amount)
            });
            onClose();
        } catch (err) {
            setError(err.message);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">
                        {transaction ? 'Edit Transaction' : 'Add Transaction'}
                    </h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div style={{
                                padding: '0.75rem',
                                background: 'var(--danger-bg)',
                                color: 'var(--danger)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: '1rem',
                                fontSize: '0.875rem'
                            }}>
                                {error}
                            </div>
                        )}

                        {/* Type Tabs */}
                        <div className="tabs">
                            <button
                                type="button"
                                className={`tab ${formData.type === 'income' ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, type: 'income' })}
                                style={formData.type === 'income' ? { background: 'var(--success)' } : {}}
                            >
                                💰 Income
                            </button>
                            <button
                                type="button"
                                className={`tab ${formData.type === 'expense' ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, type: 'expense' })}
                                style={formData.type === 'expense' ? { background: 'var(--danger)' } : {}}
                            >
                                💸 Expense
                            </button>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Title</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. Grocery shopping"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Amount ($)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                    value={formData.amount}
                                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Category</label>
                            <select
                                className="form-select"
                                value={formData.categoryName}
                                onChange={e => setFormData({ ...formData, categoryName: e.target.value })}
                            >
                                <option value="">Select category</option>
                                {categories
                                    .filter(c => c.type === formData.type)
                                    .map(cat => (
                                        <option key={cat._id} value={cat.name}>
                                            {cat.icon} {cat.name}
                                        </option>
                                    ))}
                                <option value="Other">📁 Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description (optional)</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Add a note..."
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {transaction ? 'Update' : 'Add'} Transaction
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
