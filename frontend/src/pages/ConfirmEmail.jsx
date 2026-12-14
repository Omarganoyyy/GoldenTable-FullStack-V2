import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import './ConfirmEmail.css';

export const ConfirmEmailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { completeLogin } = useAuth();

    const userId = location.state?.userId;

    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleOtp = (e) => {
        const digits = e.target.value
            .replace(/\D/g, '')
            .slice(0, 6);

        setOtp(digits);
        setError('');
    };

    // Verify OTP and automatically log in.
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || resending) return;

        setError('');
        setNotice('');

        if (!userId) {
            setError('Verification session not found. Please log in again.');
            return;
        }

        if (otp.length !== 6) {
            setError('The code must be 6 digits.');
            return;
        }

        setLoading(true);

        try {
            const { data } = await api.post(
                '/auth/confirm-email',
                {
                    userId,
                    otp
                }
            );

            if (!data.success || !data.credentials) {
                throw new Error(
                    'Authentication credentials were not returned.'
                );
            }

            // Save credentials and load user profile.
            await completeLogin(data.credentials);

            // Redirect after successful authentication.
            navigate('/', { replace: true });

        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    // Resend verification code.
    const handleResend = async () => {
        if (loading || resending) return;

        setError('');
        setNotice('');

        if (!userId) {
            setError('Verification session not found. Please log in again.');
            return;
        }

        setResending(true);

        try {
            const { data } = await api.post(
                '/auth/resend-confirm-email',
                {
                    userId
                }
            );

            setNotice(
                data.message ?? 'A new verification code has been sent.'
            );

            setOtp('');

        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setResending(false);
        }
    };

    if (!userId) {
        return (
            <div className="confirm-page-container">
                <div className="confirm-container">
                    <h1 className="confirm-title">
                        Verification Session Expired
                    </h1>

                    <p className="confirm-subtitle">
                        Log in with your email and password to continue
                        verifying your account.
                    </p>

                    <Link to="/login">
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="confirm-page-container">
            <form
                onSubmit={handleSubmit}
                className="confirm-container"
            >
                <h1 className="confirm-title">
                    Confirm Your Email
                </h1>

                <p className="confirm-subtitle">
                    Enter the 6-digit code we sent to your email.
                    The code expires 10 minutes after it was sent.
                </p>

                <label htmlFor="otp-input">
                    Verification Code
                </label>

                <input
                    id="otp-input"
                    className="otp-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    required
                    value={otp}
                    onChange={handleOtp}
                    placeholder="000000"
                    disabled={loading || resending}
                />

                {error && (
                    <p className="form-error">{error}</p>
                )}

                {notice && (
                    <p className="form-notice">{notice}</p>
                )}

                <button
                    type="submit"
                    disabled={loading || resending || otp.length !== 6}
                >
                    {loading ? 'Verifying...' : 'Verify Email'}
                </button>

                <p className="auth-switch">
                    Didn't receive the code?{' '}
                    <button
                        type="button"
                        className="link-btn"
                        onClick={handleResend}
                        disabled={loading || resending}
                    >
                        {resending ? 'Sending...' : 'Resend Code'}
                    </button>
                </p>

                <p className="auth-switch">
                    <Link to="/login">
                        Back to login
                    </Link>
                </p>
            </form>
        </div>
    );
};