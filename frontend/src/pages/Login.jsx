
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { pregnancyPhoto } from "../data/siteImages";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const colors = {
        green: "#455B50",
        sage: "#8EAD98",
        sageLight: "#EAF2EC",
        pink: "#D98CA6",
        pinkLight: "#F9EAF0",
        lavender: "#B9A5D4",
        lavenderLight: "#F0EBF7",
        muted: "#718078",
        background: "#FFFDF9",
    };

    const inputStyle = {
        borderRadius: "12px",
        padding: "13px 14px",
        border: "1px solid #E5EAE5",
    };

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                "accounts/login/",
                formData
            );

            const { access, refresh, user } = response.data;

            // Save authentication details
            localStorage.setItem("access_token", access);
            localStorage.setItem("refresh_token", refresh);

            // Keep compatibility with the existing Axios setup
            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);

            localStorage.setItem("user", JSON.stringify(user));

            // Redirect according to user role
            if (user.role === "mother") {
                navigate("/mother-dashboard");
            } else if (
                ["nurse", "midwife", "doctor", "admin"].includes(user.role)
            ) {
                navigate("/staff-dashboard");
            } else {
                navigate("/");
            }
        } catch (err) {
            console.error("Login error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.non_field_errors?.[0] ||
                err.response?.data?.message ||
                "Invalid username or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="container-fluid d-flex align-items-center justify-content-center py-4 py-md-5"
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container">
                <div
                    className="row justify-content-center align-items-stretch g-0 mx-auto"
                    style={{ maxWidth: "1000px" }}
                >

                    {/* Welcome panel */}
                    <div className="col-lg-5 d-none d-lg-block">
                        <div
                            className="h-100 rounded-start-4 p-5 d-flex flex-column justify-content-between"
                            style={{ background: colors.sageLight }}
                        >
                            <div>
                                <div className="d-flex align-items-center gap-2 mb-5">
                                    <span style={{ fontSize: "2rem" }}>

                                    </span>

                                    <h4
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        Mama Care
                                    </h4>
                                </div>

                                <p
                                    className="fw-semibold small mb-2"
                                    style={{ color: colors.pink }}
                                >
                                    WELCOME TO MAMA CARE
                                </p>

                                <h1
                                    className="fw-bold mb-3"
                                    style={{
                                        color: colors.green,
                                        lineHeight: "1.3",
                                    }}
                                >
                                    Your journey.
                                    <br />
                                    Your care.
                                    <br />
                                    Your wellbeing.
                                </h1>

                                <p
                                    style={{
                                        color: colors.muted,
                                        lineHeight: "1.8",
                                    }}
                                >
                                    A supportive space for mothers and
                                    healthcare professionals through every
                                    stage of maternal care.
                                </p>
                            </div>

                            <img
                                className="mc-photo-auth"
                                src={pregnancyPhoto}
                                alt="An expectant mother holding her belly"
                            />

                            <div
                                className="rounded-4 p-4 mt-5"
                                style={{ background: "#FFFFFF" }}
                            >
                                <div
                                    className="d-flex align-items-center gap-3 mb-2"
                                >
                                    <span style={{ fontSize: "1.8rem" }}>

                                    </span>

                                    <h6
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        Caring for mothers
                                    </h6>
                                </div>

                                <p
                                    className="small mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Supporting healthier mothers, happier
                                    babies and stronger families.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Login form */}
                    <div className="col-lg-7">
                        <div
                            className="card border-0 shadow-sm rounded-4 h-100"
                            style={{ background: "#FFFFFF" }}
                        >
                            <div className="card-body p-4 p-md-5 d-flex flex-column justify-content-center">

                                {/* Mobile logo */}
                                <div className="text-center d-lg-none mb-4">
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                                        style={{
                                            width: "75px",
                                            height: "75px",
                                            background: colors.sageLight,
                                            fontSize: "2.5rem",
                                        }}
                                    >

                                    </div>

                                    <h3
                                        className="fw-bold mb-1"
                                        style={{ color: colors.green }}
                                    >
                                        Mama Care
                                    </h3>
                                </div>

                                <div className="mb-4">
                                    <p
                                        className="small fw-semibold mb-2"
                                        style={{ color: colors.pink }}
                                    >
                                        YOUR MATERNAL CARE SPACE
                                    </p>

                                    <h2
                                        className="fw-bold mb-2"
                                        style={{ color: colors.green }}
                                    >
                                        Welcome Back
                                    </h2>

                                    <p style={{ color: colors.muted }}>
                                        Sign in to continue your Mama Care journey.
                                    </p>
                                </div>

                                {/* Error message */}
                                {error && (
                                    <div className="alert alert-danger rounded-3">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>

                                    {/* Username */}
                                    <div className="mb-3">
                                        <label
                                            className="form-label fw-semibold"
                                            style={{ color: colors.green }}
                                        >
                                            Username or Email
                                        </label>

                                        <input
                                            type="text"
                                            name="username"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your username or email"
                                            value={formData.username}
                                            onChange={handleChange}
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                    {/* Password */}
                                    <div className="mb-4">
                                        <label
                                            className="form-label fw-semibold"
                                            style={{ color: colors.green }}
                                        >
                                            Password
                                        </label>

                                        <div className="input-group">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                className="form-control"
                                                style={inputStyle}
                                                placeholder="Enter your password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                autoComplete="current-password"
                                                required
                                            />

                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary rounded-3 ms-2"
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                                style={{
                                                    borderColor: "#E5EAE5",
                                                }}
                                            >
                                                {showPassword ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="text-end mb-3">
                                        <Link
                                            to="/password-reset"
                                            className="small text-decoration-none"
                                            style={{ color: colors.pink }}
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>

                                    {/* Login button */}
                                    <button
                                        type="submit"
                                        className="btn btn-lg w-100 rounded-pill py-3"
                                        disabled={loading}
                                        style={{
                                            background: colors.green,
                                            color: "#FFFFFF",
                                            border: "none",
                                            fontWeight: "600",
                                        }}
                                    >
                                        {loading
                                            ? "Signing in..."
                                            : "Login to Mama Care"}
                                    </button>
                                </form>

                                {/* Registration link */}
                                <div className="text-center mt-4">
                                    <p
                                        className="mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Don't have an account?{" "}
                                        <Link
                                            to="/register"
                                            className="fw-semibold text-decoration-none"
                                            style={{ color: colors.pink }}
                                        >
                                            Register here
                                        </Link>
                                    </p>
                                </div>

                                <div className="text-center mt-5">
                                    <p
                                        className="small mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Caring for mothers, nurturing tomorrow.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
