import { useState } from "react"
import axios from 'axios'
import { useNavigate } from "react-router-dom"

export const LoginPage = () => {
    const [loginData, setLoginData] = useState({
        email: "",
        password: ""
    })

    const navigate = useNavigate()

    const handleLoginData = (e) => {
        const { name, value } = e.target

        setLoginData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const response = await axios.post("http://localhost:3000/auth/login", loginData)
            
            localStorage.setItem("accessToken", response.data.credentials.accessToken)
            localStorage.setItem("refreshToken", response.data.credentials.refreshToken)

            console.log(response.data.message)

            setLoginData({
                email: "",
                password: ""
            })

            navigate("/")

        } catch (error) {
            console.log(error.response?.data?.message)
        }
    }

    console.log(loginData)

    return (
        <form onSubmit={handleSubmit} className="login-container">
            <p className="login-title">Welcome Back!</p>

            <div className="login-inputs">
                <label htmlFor="email-input">Email</label>
                <input
                    className="email-input"
                    type="email"
                    required
                    name="email"
                    value={loginData.email}
                    onChange={handleLoginData}
                ></input>

                <label htmlFor="password-input">Password</label>
                <input
                    className="password-input"
                    type="password"
                    required
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginData}

                ></input>
            </div>

            <button type="submit">Login</button>
        </form>
    )
}