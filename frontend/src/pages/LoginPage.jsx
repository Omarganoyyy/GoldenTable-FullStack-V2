import { useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios';

export const LoginPage = ({ loginData, setLoginData }) => {

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleFormData = (e) => {
        const { name, value } = e.target;
        if (typeof setLoginData === "function") {
            setLoginData((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/auth/login', loginData);

            // 1. Extract message and credentials from response payload
            const msg = typeof response.data?.message === "string"
                ? response.data.message
                : "Login successful!";
            
            const credentials = response.data?.credentials;

            // 2. Persist tokens in localStorage
            if (credentials?.accessToken) {
                localStorage.setItem("accessToken", credentials.accessToken);
            }
            if (credentials?.refreshToken) {
                localStorage.setItem("refreshToken", credentials.refreshToken);
            }

            setSuccessMessage(msg);
            console.log("Login Success. Credentials received:", credentials);

            // 3. Safely reset form input state
            if (typeof setLoginData === "function") {
                setLoginData({
                    email: "",
                    password: ""
                });
            }

        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                "An unexpected error occurred.";

            setErrorMessage(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="login-container" onSubmit={handleSubmitForm}>

            <p className="login-title">Welcome Back!</p>

            {errorMessage && <p className="error-text" style={{ color: "red" }}>{errorMessage}</p>}
            {successMessage && <p className="success-text" style={{ color: "green" }}>{successMessage}</p>}

            <div className="login-inputs">
                <label htmlFor="email-input">Email</label>
                <input
                    id="email-input"
                    type="email"
                    className="email-input"
                    name="email"
                    value={loginData?.email || ""}
                    onChange={handleFormData}
                    required
                />

                <label htmlFor="password-input">Password</label>
                <div className="password-wrapper" style={{ position: "relative" }}>
                    <input
                        id="password-input"
                        type={showPassword ? "text" : "password"}
                        className="password-input"
                        name="password"
                        value={loginData?.password || ""}
                        onChange={handleFormData}
                        required
                    />

                    <button
                        type="button"
                        className="show-auth"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? "Hide" : "Show"}
                    </button>
                </div>
            </div>

            <button type="submit" disabled={loading} className="login-button">
                {loading ? "Logging in..." : "Login"}
            </button>

            {/* Signup Navigation Link */}
            <p className="auth-redirect-text" style={{ marginTop: "15px", textAlign: "center" }}>
                Don't have an account? <Link to="/signup" className="auth-link">Sign up here</Link>
            </p>

        </form>
    );
};