import { useState } from "react";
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

        try {
            const response = await axios.post("http://localhost:3000/auth/signup", signupData);

            // Ensure response message is explicitly a string
            setSuccessMessage(typeof response.data?.message === "string"
                ? response.data.message
                : "Signup successful!");

            setSignupData({
                firstName: "",
                lastName: "",
                email: "",
                password: "",
                phone: ""
            });

        } catch (error) {
            // Safely extract a string message from Axios error
            const message =
                error.response?.data?.message ||
                error.message ||
                "An unexpected error occurred.";

            setErrorMessage(message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="signup-container">
            <p className="signup-title">Create An Account</p>

            {/* Render ONLY string variables inside <p> */}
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
                <input
                    id="password-input"
                    className="password-input"
                    type="password"
                    name="password"
                    value={signupData.password}
                    onChange={handleFormData}
                    required
                />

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

            <button type="submit">Register</button>
        </form>
    );
};