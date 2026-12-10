
import { useState } from "react";
import { Link } from "react-router-dom";
import authService from "../auth/authService";

function Register() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone_number: "",
        password: "",
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [registered, setRegistered] = useState(false);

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

        setMessage("");
        setError("");
        setRegistered(false);
        setLoading(true);

        try {
            await authService.register(formData);

            setMessage(
                "Your account has been created successfully! You can now log in. 💚"
            );

            setRegistered(true);

            setFormData({
                username: "",
                email: "",
                phone_number: "",
                password: "",
            });
        } catch (err) {
            console.error("Registration error:", err);

            const errors = err.response?.data;

            if (errors && typeof errors === "object") {
                const errorMessages = Object.entries(errors)
                    .map(([field, messages]) => {
                        const readableField = field
                            .replaceAll("_", " ")
                            .replace(/\b\w/g, (letter) =>
                                letter.toUpperCase()
                            );

                        const details = Array.isArray(messages)
                            ? messages.join(", ")
                            : typeof messages === "object"
                            ? JSON.stringify(messages)
                            : messages;

                        return `${readableField}: ${details}`;
                    })
                    .join(" | ");

                setError(
                    errorMessages ||
                    "Registration failed. Please check your details."
                );
            } else {
                setError(
                    "Registration failed. Please try again."
                );
            }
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
                                        🤰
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
                                    YOUR JOURNEY STARTS HERE
                                </p>

                                <h1
                                    className="fw-bold mb-3"
                                    style={{
                                        color: colors.green,
                                        lineHeight: "1.3",
                                    }}
                                >
                                    A little care.
                                    <br />
                                    A lot of love.
                                    <br />
                                    A healthier future.
                                </h1>

                                <p
                                    style={{
                                        color: colors.muted,
                                        lineHeight: "1.8",
                                    }}
                                >
                                    Join Mama Care and access pregnancy
                                    tracking, maternal health education,
                                    clinic reminders and motherhood support.
                                </p>
                            </div>

                            <div
                                className="rounded-4 p-4 mt-5"
                                style={{ background: "#FFFFFF" }}
                            >
                                <div className="d-flex align-items-center gap-3 mb-2">
                                    <span style={{ fontSize: "1.8rem" }}>
                                        🌸
                                    </span>

                                    <h6
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        You are welcome here
                                    </h6>
                                </div>

                                <p
                                    className="small mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Every mother deserves information,
                                    care and support throughout her journey.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Registration form */}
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
                                        🤰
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
                                        JOIN THE MAMA CARE FAMILY
                                    </p>

                                    <h2
                                        className="fw-bold mb-2"
                                        style={{ color: colors.green }}
                                    >
                                        Create Your Account 🌸
                                    </h2>

                                    <p style={{ color: colors.muted }}>
                                        Enter your details to begin your
                                        maternal care journey.
                                    </p>
                                </div>

                                {/* Success message */}
                                {message && (
                                    <div
                                        className="alert border-0 rounded-3"
                                        style={{
                                            background: colors.sageLight,
                                            color: colors.green,
                                        }}
                                    >
                                        {message}

                                        {registered && (
                                            <div className="mt-3">
                                                <Link
                                                    to="/login"
                                                    className="btn rounded-pill px-4"
                                                    style={{
                                                        background: colors.green,
                                                        color: "#FFFFFF",
                                                        textDecoration: "none",
                                                    }}
                                                >
                                                    Go to Login →
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                )}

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
                                            Username
                                        </label>

                                        <input
                                            type="text"
                                            name="username"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Choose a username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="mb-3">
                                        <label
                                            className="form-label fw-semibold"
                                            style={{ color: colors.green }}
                                        >
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your email address"
                                            value={formData.email}
                                            onChange={handleChange}
                                            autoComplete="email"
                                            required
                                        />
                                    </div>

                                    {/* Phone number */}
                                    <div className="mb-3">
                                        <label
                                            className="form-label fw-semibold"
                                            style={{ color: colors.green }}
                                        >
                                            Phone Number
                                        </label>

                                        <input
                                            type="tel"
                                            name="phone_number"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your phone number"
                                            value={formData.phone_number}
                                            onChange={handleChange}
                                            autoComplete="tel"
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
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="password"
                                                className="form-control"
                                                style={inputStyle}
                                                placeholder="Create a password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                minLength="8"
                                                autoComplete="new-password"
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

                                        <small
                                            className="d-block mt-2"
                                            style={{ color: colors.muted }}
                                        >
                                            Use at least 8 characters.
                                        </small>
                                    </div>

                                    {/* Submit */}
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
                                            ? "Creating Account..."
                                            : "Create My Account"}
                                    </button>
                                </form>

                                {/* Login link */}
                                <div className="text-center mt-4">
                                    <p
                                        className="mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Already have an account?{" "}
                                        <Link
                                            to="/login"
                                            className="fw-semibold text-decoration-none"
                                            style={{ color: colors.pink }}
                                        >
                                            Login here
                                        </Link>
                                    </p>
                                </div>

                                <div className="text-center mt-5">
                                    <p
                                        className="small mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Caring for mothers, nurturing tomorrow. 💚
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

export default Register;
