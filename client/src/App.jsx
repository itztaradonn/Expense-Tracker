import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Categories from './pages/Categories';
import Login from './pages/Login';
import Register from './pages/Register';
import TransactionModal from './components/Transactions/TransactionModal';

function AppContent() {
    const { user, loading } = useAuth();
    const { categories, fetchCategories, addExpense, updateExpense } = useExpenses();
    const [activePage, setActivePage] = useState('dashboard');
    const [authPage, setAuthPage] = useState('login');
    const [showModal, setShowModal] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--bg-primary)'
            }}>
                <div className="animate-pulse">
                    <div style={{ fontSize: '3rem' }}>💸</div>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        if (authPage === 'register') {
            return <Register onSwitchToLogin={() => setAuthPage('login')} />;
        }
        return <Login onSwitchToRegister={() => setAuthPage('register')} />;
    }

    const handleAddTransaction = () => {
        fetchCategories();
        setEditingTransaction(null);
        setShowModal(true);
    };

    const handleEditTransaction = (transaction) => {
        fetchCategories();
        setEditingTransaction({
            ...transaction,
            date: new Date(transaction.date).toISOString().split('T')[0]
        });
        setShowModal(true);
    };

    const handleSaveTransaction = async (data) => {
        if (editingTransaction) {
            await updateExpense(editingTransaction._id, data);
        } else {
            await addExpense(data);
        }
    };

    const renderPage = () => {
        switch (activePage) {
            case 'dashboard':
                return <Dashboard onAddTransaction={handleAddTransaction} />;
            case 'transactions':
                return (
                    <Transactions
                        onAddTransaction={handleAddTransaction}
                        onEditTransaction={handleEditTransaction}
                    />
                );
            case 'analytics':
                return <Analytics />;
            case 'categories':
                return <Categories />;
            default:
                return <Dashboard onAddTransaction={handleAddTransaction} />;
        }
    };

    return (
        <div className="app-container">
            <Sidebar activePage={activePage} setActivePage={setActivePage} />
            {renderPage()}

            <TransactionModal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingTransaction(null);
                }}
                onSave={handleSaveTransaction}
                transaction={editingTransaction}
                categories={categories}
            />
        </div>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <ExpenseProvider>
                <AppContent />
            </ExpenseProvider>
        </AuthProvider>
    );
}
