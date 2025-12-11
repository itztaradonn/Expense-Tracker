import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ activePage, setActivePage }) {
    const { user, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
        { id: 'transactions', icon: '💰', label: 'Transactions' },
        { id: 'analytics', icon: '📈', label: 'Analytics' },
        { id: 'categories', icon: '🏷️', label: 'Categories' },
    ];

    const handleNavClick = (id) => {
        setActivePage(id);
        setMobileOpen(false);
    };

    return (
        <>
            {/* Mobile Header */}
            <div className="mobile-header">
                <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
                    ☰
                </button>
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">💸</div>
                    <span className="sidebar-logo-text">ExpenseTracker</span>
                </div>
                <div style={{ width: 40 }}></div>
            </div>

            {/* Sidebar */}
            <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="sidebar-logo-icon">💸</div>
                        <span className="sidebar-logo-text">ExpenseTracker</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map(item => (
                        <div
                            key={item.id}
                            className={`sidebar-nav-item ${activePage === item.id ? 'active' : ''}`}
                            onClick={() => handleNavClick(item.id)}
                        >
                            <span className="sidebar-nav-item-icon">{item.icon}</span>
                            <span className="sidebar-nav-item-text">{item.label}</span>
                        </div>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user?.name || 'User'}</div>
                            <div className="sidebar-user-email">{user?.email || ''}</div>
                        </div>
                    </div>
                    <button
                        className="btn btn-ghost btn-sm"
                        style={{ width: '100%', marginTop: '0.75rem' }}
                        onClick={logout}
                    >
                        🚪 Logout
                    </button>
                </div>
            </aside>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        zIndex: 99
                    }}
                    onClick={() => setMobileOpen(false)}
                />
            )}
        </>
    );
}
