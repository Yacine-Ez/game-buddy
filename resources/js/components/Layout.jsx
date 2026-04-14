import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { to: '/', label: 'Home', hint: 'Live feed', short: 'HM' },
    { to: '/tournaments', label: 'Tournaments', hint: 'Play & join', short: 'TR' },
    { to: '/profile', label: 'Profile', hint: 'Your stats', short: 'PR' },
    { to: '/chat', label: 'Chat', hint: 'Messages', short: 'CH' },
    { to: '/invitations', label: 'Invitations', hint: 'Requests', short: 'IN' },
];

const THEME_KEY = 'gamebuddy_theme';
const AVATAR_KEY = 'gamebuddy_avatar_url';
const DEFAULT_AVATAR =
    'https://img.freepik.com/premium-vector/cyborg-pro-player-esport-gaming-mascot-logo-template_1189562-233.jpg';

function PeopleIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M9 11a4 4 0 1 0-0.001-8.001A4 4 0 0 0 9 11Zm6 1a3 3 0 1 0-0.001-6.001A3 3 0 0 0 15 12Zm-6 1c-3.31 0-6 2.239-6 5v1h12v-1c0-2.761-2.69-5-6-5Zm6 1c-.65 0-1.26.1-1.82.27C19.1 15.04 21 16.76 21 19v1h-4v-1c0-1.42-.55-2.73-1.5-3.7.48-.18 1.01-.3 1.5-.3Z"
                fill="currentColor"
            />
        </svg>
    );
}

function BellIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M12 22a2.25 2.25 0 0 0 2.21-1.75H9.79A2.25 2.25 0 0 0 12 22Zm7-5.75V11a7 7 0 1 0-14 0v5.25L3.5 18v1h17v-1L19 16.25ZM12 4a5 5 0 0 1 5 5v6H7V9a5 5 0 0 1 5-5Z"
                fill="currentColor"
            />
        </svg>
    );
}

function ChatIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H10l-4.2 3.15A1 1 0 0 1 4 18.35V5.5Z"
                fill="currentColor"
            />
        </svg>
    );
}

export default function Layout() {
    const { user, logout } = useAuth();
    const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark');
    const [activePanel, setActivePanel] = useState('friends');
    const [avatarSrc, setAvatarSrc] = useState(() => localStorage.getItem(AVATAR_KEY) || DEFAULT_AVATAR);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem(THEME_KEY, theme);
    }, [theme]);

    useEffect(() => {
        let mounted = true;

        api.get('/profile')
            .then(({ data }) => {
                if (!mounted) {
                    return;
                }

                const storedAvatar = localStorage.getItem(AVATAR_KEY);
                const profileAvatar = data.profile?.avatar_url || '';
                const normalizedAvatar = profileAvatar.includes('gamebuddy-avatar.svg') ? DEFAULT_AVATAR : profileAvatar;
                const nextAvatar = normalizedAvatar || (storedAvatar?.includes('gamebuddy-avatar.svg') ? DEFAULT_AVATAR : storedAvatar) || DEFAULT_AVATAR;
                setAvatarSrc(nextAvatar);
                localStorage.setItem(AVATAR_KEY, nextAvatar);
            })
            .catch(() => {
                if (mounted) {
                    const storedAvatar = localStorage.getItem(AVATAR_KEY) || '';
                    setAvatarSrc(storedAvatar.includes('gamebuddy-avatar.svg') ? DEFAULT_AVATAR : storedAvatar || DEFAULT_AVATAR);
                }
            });

        const syncAvatar = () => {
            const storedAvatar = localStorage.getItem(AVATAR_KEY) || '';
            setAvatarSrc(storedAvatar.includes('gamebuddy-avatar.svg') ? DEFAULT_AVATAR : storedAvatar || DEFAULT_AVATAR);
        };

        window.addEventListener('gamebuddy:avatar-updated', syncAvatar);
        window.addEventListener('storage', syncAvatar);

        return () => {
            mounted = false;
            window.removeEventListener('gamebuddy:avatar-updated', syncAvatar);
            window.removeEventListener('storage', syncAvatar);
        };
    }, []);

    const initials = useMemo(() => user?.name?.slice(0, 2)?.toUpperCase() || 'GB', [user?.name]);
    const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode';
    const themeIcon = theme === 'dark' ? '☀' : '☾';

    return (
        <div className="dashboard-layout">
            <aside className="sidebar-shell">
                <Link to="/" className="brand brand-vertical">
                    <span className="brand-mark brand-mark-lg">GB</span>
                    <span>
                        <p className="brand-title brand-title-lg">GAMEBUDDY</p>
                        <p className="brand-subtitle">Find players and tournaments</p>
                    </span>
                </Link>

                <nav className="sidebar-menu">
                    {navItems.map((item) => (
                        <NavLink
                            key={`${item.to}-${item.label}`}
                            to={item.to}
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            end={item.to === '/'}
                        >
                            <span className="sidebar-icon">{item.short}</span>
                            <span className="sidebar-link-copy">
                                <strong>{item.label}</strong>
                                <small>{item.hint}</small>
                            </span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-user-card glass-card">
                    <div className="sidebar-user-avatar-wrap">
                        <img className="sidebar-user-avatar sidebar-user-avatar-image" src={avatarSrc} alt={user?.name || 'Player avatar'} />
                        <span className="sidebar-user-badge" aria-hidden="true">
                            <span className="sidebar-user-badge-icon">⦿</span>
                        </span>
                    </div>

                    <div className="sidebar-user-copy">
                        <p className="sidebar-user-name">{user?.name || 'Player'}</p>
                        <p className="sidebar-user-meta">{user?.email || 'Ready to play'}</p>
                    </div>

                    <span className="status-dot" aria-hidden="true" />
                </div>

                <button className="theme-toggle-btn" type="button" onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}>
                    <span className="theme-toggle-icon">{themeIcon}</span>
                    <span>
                        <strong>{themeLabel}</strong>
                        <small>{theme === 'dark' ? 'Switch to light UI' : 'Switch to dark UI'}</small>
                    </span>
                </button>
            </aside>

            <div className="dashboard-main">
                <header className="content-topbar">
                    <div className="topbar-actions">
                        <button
                            className={`topbar-chip topbar-chip-friends ${activePanel === 'friends' ? 'active' : ''}`}
                            type="button"
                            aria-label="Friends"
                            onClick={() => setActivePanel((current) => (current === 'friends' ? '' : 'friends'))}
                        >
                            <PeopleIcon />
                        </button>
                        <button
                            className={`topbar-chip topbar-chip-notifications ${activePanel === 'notifications' ? 'active' : ''}`}
                            type="button"
                            aria-label="Notifications"
                            onClick={() => setActivePanel((current) => (current === 'notifications' ? '' : 'notifications'))}
                        >
                            <BellIcon />
                        </button>
                        <button
                            className={`topbar-chip topbar-chip-messages ${activePanel === 'messages' ? 'active' : ''}`}
                            type="button"
                            aria-label="Messages"
                            onClick={() => setActivePanel((current) => (current === 'messages' ? '' : 'messages'))}
                        >
                            <ChatIcon />
                        </button>
                        <div className="topbar-profile">
                            <img className="topbar-profile-avatar" src={avatarSrc} alt={user?.name || 'Player avatar'} />
                            <div className="topbar-profile-copy">
                                <strong>{user?.name || 'Player'}</strong>
                                <span>{user?.email || 'Ready to play'}</span>
                            </div>
                        </div>
                        <button className="btn-ghost logout-btn" type="button" onClick={logout}>
                            Logout
                        </button>
                    </div>
                </header>

                {activePanel && (
                    <div className="topbar-panel glass-card">
                        {activePanel === 'friends' && (
                            <>
                                <div>
                                    <h3>Friends</h3>
                                    <p>Stay connected with players you meet in tournaments.</p>
                                </div>
                                <div className="topbar-panel-stats">
                                    <span className="meta">Online: 0</span>
                                    <span className="meta">Invites: 0</span>
                                    <span className="meta">Total: 0</span>
                                </div>
                            </>
                        )}

                        {activePanel === 'notifications' && (
                            <>
                                <div>
                                    <h3>Notifications</h3>
                                    <p>Latest updates, match results, and tournament alerts.</p>
                                </div>
                                <div className="topbar-panel-list">
                                    <span className="topbar-panel-item">No new notifications right now.</span>
                                </div>
                            </>
                        )}

                        {activePanel === 'messages' && (
                            <>
                                <div>
                                    <h3>Messages</h3>
                                    <p>Quick access to your latest conversations.</p>
                                </div>
                                <div className="topbar-panel-list">
                                    <span className="topbar-panel-item">Open the chat page to send a message.</span>
                                </div>
                            </>
                        )}
                    </div>
                )}

                <main className="content-body">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
