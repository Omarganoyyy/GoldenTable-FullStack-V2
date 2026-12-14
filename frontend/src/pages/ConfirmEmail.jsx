import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import './ConfirmEmail.css';

export const ConfirmEmailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(location.state?.email ?? '');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [done, setDone] = useState(false);

    const handleOtp = (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
        setOtp(digits);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setNotice('');

        if (!email) {
            setError('Enter the email you signed up with');
            return;
        }

        if (otp.length !== 6) {
            setError('The code is 6 digits');
            return;
        }

        setLoading(true);

        try {
            await api.post('/auth/confirm-email', { email, otp });
            setDone(true);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError('');
        setNotice('');

        if (!email) {
            setError('Enter the email you signed up with');
            return;
        }

        setResending(true);

        try {
            const { data } = await api.post('/auth/resend-confirm-email', { email });
            setNotice(data.message ?? 'A new code is on its way.');
            setOtp('');
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setResending(false);
        }
    };

    if (done) {
        return (
            <div className="confirm-page-container">
                <div className="confirm-container">
                    <h1 className="confirm-title">Email Confirmed</h1>

                    <p className="confirm-subtitle">
                        Your account is ready. Log in to start booking.
                    </p>

                    <button type="button" onClick={() => navigate('/login')}>
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="confirm-page-container">
            <form onSubmit={handleSubmit} className="confirm-container">
                <h1 className="confirm-title">Confirm Your Email</h1>

                <p className="confirm-subtitle">
                    Enter the 6-digit code we sent to {email || 'your email'}. It expires 10 minutes after it was sent.
                </p>

                {!location.state?.email && (
                    <>
                        <label htmlFor="confirm-email-input">Email</label>
                        <input
                            id="confirm-email-input"
                            className="confirm-email-input"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </>
                )}

                <label htmlFor="otp-input">Verification code</label>
                <input
                    id="otp-input"
                    className="otp-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="\d{6}"
                    required
                    value={otp}
                    onChange={handleOtp}
                    placeholder="000000"
                />

                {error && <p className="form-error">{error}</p>}
                {notice && <p className="form-notice">{notice}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Confirming...' : 'Confirm Email'}
                </button>

                <p className="auth-switch">
                    Didn't get it?{' '}
                    <button type="button" className="link-btn" onClick={handleResend} disabled={resending}>
                        {resending ? 'Sending...' : 'Send a new code'}
                    </button>
                </p>

                <p className="auth-switch">
                    <Link to="/login">Back to login</Link>
                </p>
            </form>
        </div>
    );
};
