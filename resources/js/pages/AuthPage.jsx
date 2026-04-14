import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const baseForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
};

const authHighlights = [
    'Join tournaments in one click',
    'Track rating, wins, and losses',
    'Chat with teammates instantly',
];

export default function AuthPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { login, register, isAuthenticated } = useAuth();
    const [mode, setMode] = useState(location.pathname.includes('register') ? 'register' : 'login');
    const [form, setForm] = useState(baseForm);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setMode(location.pathname.includes('register') ? 'register' : 'login');
    }, [location.pathname]);

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (mode === 'register') {
                await register(form);
            } else {
                await login({
                    email: form.email,
                    password: form.password,
                });
            }

            navigate('/', { replace: true });
        } catch (err) {
            const responseErrors = err.response?.data?.errors;
            const firstError = responseErrors ? Object.values(responseErrors).flat()[0] : null;
            setError(firstError || err.response?.data?.message || 'Something went wrong. Check your data and try again.');
        } finally {
            setLoading(false);
        }
    };

    const update = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    return (
        <div className="auth-shell">
            <div className="auth-orb auth-orb-a" aria-hidden="true" />
            <div className="auth-orb auth-orb-b" aria-hidden="true" />

            <div className="auth-card glass">
                <section className="auth-copy">
                    <div className="badge">GameBuddy platform</div>
                    <h1 className="auth-title">
                        Manage players, invitations, and tournaments in one clean dashboard.
                    </h1>
                    <p className="auth-text">
                        Sign in or create your account to search players, chat, join tournaments, and track your stats.
                    </p>

                    <div className="auth-highlights">
                        {authHighlights.map((item) => (
                            <span key={item} className="auth-highlight">
                                {item}
                            </span>
                        ))}
                    </div>
                </section>

                <section className="auth-form-panel glass-card">
                    <div className="toolbar auth-toolbar">
                        <button type="button" className={mode === 'login' ? 'btn' : 'btn-secondary'} onClick={() => setMode('login')}>
                            Login
                        </button>
                        <button type="button" className={mode === 'register' ? 'btn' : 'btn-secondary'} onClick={() => setMode('register')}>
                            Register
                        </button>
                    </div>

                    <form className="form-grid" onSubmit={submit}>
                        {mode === 'register' && (
                            <label className="field">
                                <span>Name</span>
                                <input value={form.name} onChange={update('name')} placeholder="Your name" />
                            </label>
                        )}

                        <label className="field">
                            <span>Email</span>
                            <input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" />
                        </label>

                        <label className="field">
                            <span>Password</span>
                            <input type="password" value={form.password} onChange={update('password')} placeholder="********" />
                        </label>

                        {mode === 'register' && (
                            <label className="field">
                                <span>Confirm password</span>
                                <input
                                    type="password"
                                    value={form.password_confirmation}
                                    onChange={update('password_confirmation')}
                                    placeholder="********"
                                />
                            </label>
                        )}

                        {error && <div className="notice-banner notice-banner-error">{error}</div>}

                        <button className="btn auth-submit" type="submit" disabled={loading}>
                            {loading ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Login'}
                        </button>

                        <p className="muted auth-footer">
                            {mode === 'login' ? (
                                <>
                                    No account yet? <Link to="/register" className="gradient-text">Register</Link>
                                </>
                            ) : (
                                <>
                                    Already have an account? <Link to="/login" className="gradient-text">Login</Link>
                                </>
                            )}
                        </p>
                    </form>
                </section>
            </div>
        </div>
    );
}
