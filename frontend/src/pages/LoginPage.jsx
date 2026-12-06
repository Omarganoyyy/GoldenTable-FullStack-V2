import { useState } from "react";
import axios from 'axios';

export const LoginPage = () => {
    const [loginData, setLoginData] = useState({
        email: "",
        password: ""
    });

    const handleFormData = (e) => {
        const { name, value } = e.target;
        setLoginData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmitForm = async (e) => {

        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:3000/auth/login', loginData);
            console.log("Login Success:", response.data.user);

            setLoginData({
                email: "",
                password: ""
            });

        } catch (error) {
            console.error("Login Failed:", error.response?.data?.message || error.message);
        }
    };

    return (
        <form className="login-container" onSubmit={handleSubmitForm}>

            <p className="login-title">Welcome Back!</p>

            <div className="login-inputs">
                <label htmlFor="email-input">Email</label>
                <input
                    type="email"
                    className="email-input"
                    name="email"
                    value={loginData.email}
                    onChange={handleFormData}
                    required
                />

                <label htmlFor="password-input">Password</label>
                <input
                    type="password"
                    className="password-input"
                    name="password"
                    value={loginData.password}
                    onChange={handleFormData}
                    required
                />
            </div>

            <button type="submit" className="login-button">Login</button>

        </form>
    );
};