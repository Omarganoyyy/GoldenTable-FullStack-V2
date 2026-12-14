import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';
import { AuthPagesImage } from '../components/AuthPagesImage';

export const LoginPage = () => {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(form.email, form.password);
            const to = location.state?.from?.pathname || '/';
            navigate(to, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong, try again');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page-container">
            <form onSubmit={handleSubmit} className="login-container">
                <AuthPagesImage />

                <div className="login-data-box">
                    <p className="login-title">Welcome Back!</p>

                    <div className="login-inputs">
                        <label htmlFor="email-input">Email</label>
                        <input
                            id="email-input"
                            className="email-input"
                            type="email"
                            required
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                        />

                        <label htmlFor="password-input">Password</label>
                        <input
                            id="password-input"
                            className="password-input"
                            type="password"
                            required
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                        />

                        {error && <p className="form-error">{error}</p>}
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                    <p className="auth-switch">
                        Don&apos;t have an account? <Link to="/signup">Sign up</Link>
                    </p>
                </div>
            </form>
        </div>
    );
};