import { useState } from "react";
import { Link } from "react-router-dom"; // Import Link for routing
import axios from "axios";

export const SignupPage = () => {
    const [signupData, setSignupData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phone: ""
    });

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleFormData = (e) => {
        const { name, value } = e.target;
        setSignupData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");
        setLoading(true);

        try {
            const response = await axios.post("http://localhost:3000/auth/signup", signupData);

            const msg = typeof response.data?.message === "string"
                ? response.data.message
                : "Signup successful!";
            setSuccessMessage(msg);

            setSignupData({
                firstName: "",
                lastName: "",
                email: "",
                password: "",
                phone: ""
            });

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
        <form onSubmit={handleSubmit} className="signup-container">
            <p className="signup-title">Create An Account</p>

            {errorMessage && <p className="error-text" style={{ color: "red" }}>{errorMessage}</p>}
            {successMessage && <p className="success-text" style={{ color: "green" }}>{successMessage}</p>}

            <div className="signup-inputs-container">
                <label htmlFor="first-name-input">First Name</label>
                <input
                    id="first-name-input"
                    className="first-name-input"
                    type="text"
                    name="firstName"
                    value={signupData.firstName}
                    onChange={handleFormData}
                    required
                />

                <label htmlFor="last-name-input">Last Name</label>
                <input
                    id="last-name-input"
                    className="last-name-input"
                    type="text"
                    name="lastName"
                    value={signupData.lastName}
                    onChange={handleFormData}
                    required
                />

                <label htmlFor="email-input">Email</label>
                <input
                    id="email-input"
                    className="email-input"
                    type="email"
                    name="email"
                    value={signupData.email}
                    onChange={handleFormData}
                    required
                />

                <label htmlFor="password-input">Password</label>
                <div className="password-wrapper" style={{ position: "relative" }}>
                    <input
                        id="password-input"
                        className="password-input"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={signupData.password}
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

                <label htmlFor="phone-input">Phone</label>
                <input
                    id="phone-input"
                    className="phone-input"
                    type="tel"
                    name="phone"
                    value={signupData.phone}
                    onChange={handleFormData}
                    required
                />
            </div>

            <button type="submit" disabled={loading} className="signup-button">
                {loading ? "Registering..." : "Register"}
            </button>

            {/* Login Navigation Link */}
            <p className="auth-redirect-text" style={{ marginTop: "15px", textAlign: "center" }}>
                Already have an account? <Link to="/login" className="auth-link">Log in here</Link>
            </p>
        </form>
    );
};