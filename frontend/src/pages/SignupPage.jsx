
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthPagesImage } from '../components/AuthPagesImage';
import api, { errorMessage } from '../api/client';
import './SignupPage.css';

export const SignupPage = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleFormData = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                ...formData,
                email: formData.email.trim().toLowerCase()
            };

            const { data } = await api.post(
                '/auth/signup',
                payload
            );

            if (!data.userId) {
                throw new Error(
                    'Signup response is missing user ID'
                );
            }

            navigate('/confirm-email', {
                state: {
                    userId: data.userId
                },
                replace: true
            });

        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-page-container">
            <form
                onSubmit={handleSubmit}
                className="signup-container"
            >
                <div className="signup-data-box">

                    <p className="signup-title">
                        Create Your Account
                    </p>

                    <div className="signup-inputs">

                        <label htmlFor="first-name-input">
                            First Name
                        </label>

                        <input
                            id="first-name-input"
                            className="first-name-input"
                            type="text"
                            required
                            name="firstName"
                            autoComplete="given-name"
                            value={formData.firstName}
                            onChange={handleFormData}
                        />

                        <label htmlFor="last-name-input">
                            Last Name
                        </label>

                        <input
                            id="last-name-input"
                            className="last-name-input"
                            type="text"
                            required
                            name="lastName"
                            autoComplete="family-name"
                            value={formData.lastName}
                            onChange={handleFormData}
                        />

                        <label htmlFor="phone-input">
                            Phone
                        </label>

                        <input
                            id="phone-input"
                            className="phone-input"
                            type="tel"
                            required
                            name="phone"
                            autoComplete="tel"
                            value={formData.phone}
                            onChange={handleFormData}
                        />

                        <label htmlFor="email-input">
                            Email
                        </label>

                        <input
                            id="email-input"
                            className="email-input"
                            type="email"
                            required
                            name="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleFormData}
                        />

                        <label htmlFor="password-input">
                            Password
                        </label>

                        <div className="password-input-wrapper">
                            <input
                                id="password-input"
                                className="password-input"
                                type={showPassword ? 'text' : 'password'}
                                required
                                name="password"
                                autoComplete="new-password"
                                value={formData.password}
                                onChange={handleFormData}
                            />

                            <button
                                type="button"
                                className="toggle-password-btn"
                                onClick={() =>
                                    setShowPassword((prev) => !prev)
                                }
                                aria-label={
                                    showPassword ? 'Hide password' : 'Show password'
                                }
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>

                        <label htmlFor="confirm-password-input">
                            Confirm Password
                        </label>

                        <div className="password-input-wrapper">
                            <input
                                id="confirm-password-input"
                                className="confirm-password-input"
                                type={showConfirmPassword ? 'text' : 'password'}
                                required
                                name="confirmPassword"
                                autoComplete="new-password"
                                value={formData.confirmPassword}
                                onChange={handleFormData}
                            />

                            <button
                                type="button"
                                className="toggle-password-btn"
                                onClick={() =>
                                    setShowConfirmPassword((prev) => !prev)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? 'Hide confirm password'
                                        : 'Show confirm password'
                                }
                            >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>

                        {error && (
                            <p className="form-error">
                                {error}
                            </p>
                        )}

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <p className="auth-switch">
                        Already have an account?{' '}
                        <Link to="/login">Login</Link>
                    </p>

                </div>

                <AuthPagesImage />
            </form>
        </div>
    );
};
