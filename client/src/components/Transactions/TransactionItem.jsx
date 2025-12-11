export default function TransactionItem({ transaction, onEdit, onDelete }) {
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    return (
        <div className="transaction-item">
            <div className="transaction-icon">
                {transaction.type === 'income' ? '💰' : '💸'}
            </div>

            <div className="transaction-info">
                <div className="transaction-title">{transaction.title}</div>
                <div className="transaction-meta">
                    <span>{formatDate(transaction.date)}</span>
                    {transaction.categoryName && (
                        <span className="category-tag">
                            {transaction.categoryName}
                        </span>
                    )}
                </div>
            </div>

            <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === 'income' ? '+' : '-'}
                {formatAmount(transaction.amount)}
            </div>

            <div className="transaction-actions">
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onEdit(transaction)}>
                    ✏️
                </button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(transaction._id)}>
                    🗑️
                </button>
            </div>
        </div>
    );
}
