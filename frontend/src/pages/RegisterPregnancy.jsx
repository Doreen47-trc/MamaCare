
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function RegisterPregnancy() {
    const [lastMenstrualPeriod, setLastMenstrualPeriod] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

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

    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await api.post("pregnancy/", {
                last_menstrual_period: lastMenstrualPeriod,
            });

            navigate("/pregnancy-tracker");
        } catch (err) {
            console.error("Pregnancy registration error:", err);

            const data = err.response?.data;

            if (data && typeof data === "object") {
                setError(
                    data.detail ||
                    data.message ||
                    Object.entries(data)
                        .map(([field, messages]) =>
                            `${field}: ${
                                Array.isArray(messages)
                                    ? messages.join(", ")
                                    : messages
                            }`
                        )
                        .join(" | ") ||
                    "Unable to register pregnancy. Please try again."
                );
            } else {
                setError(
                    "Unable to register pregnancy. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">

                        {/* Registration card */}
                        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">

                            {/* Card heading */}
                            <div
                                className="text-center p-4 p-md-5"
                                style={{ background: colors.sageLight }}
                            >
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                                    style={{
                                        width: "90px",
                                        height: "90px",
                                        background: "#FFFFFF",
                                        fontSize: "3rem",
                                    }}
                                >
                                    🤰🏽
                                </div>

                                <p
                                    className="fw-semibold mb-1"
                                    style={{ color: colors.pink }}
                                >
                                    MAMA CARE · YOUR JOURNEY BEGINS
                                </p>

                                <h2
                                    className="fw-bold mb-2"
                                    style={{ color: colors.green }}
                                >
                                    Register Your Pregnancy
                                </h2>

                                <p
                                    className="mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Let's personalise your motherhood journey.
                                </p>
                            </div>

                            {/* Form */}
                            <div className="card-body p-4 p-md-5">

                                {error && (
                                    <div className="alert alert-danger rounded-3">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label
                                            className="form-label fw-semibold"
                                            style={{ color: colors.green }}
                                        >
                                            First day of your last menstrual period
                                        </label>

                                        <input
                                            type="date"
                                            className="form-control form-control-lg rounded-3"
                                            value={lastMenstrualPeriod}
                                            onChange={(e) =>
                                                setLastMenstrualPeriod(e.target.value)
                                            }
                                            max={getToday()}
                                            required
                                            disabled={loading}
                                            style={{
                                                border: "1px solid #E5EAE5",
                                            }}
                                        />

                                        <div
                                            className="form-text mt-2"
                                            style={{ color: colors.muted }}
                                        >
                                            Enter the first day of your last menstrual
                                            period. This helps us estimate your
                                            pregnancy week and due date.
                                        </div>
                                    </div>

                                    {/* Information note */}
                                    <div
                                        className="rounded-4 p-3 mb-4"
                                        style={{
                                            background: colors.lavenderLight,
                                        }}
                                    >
                                        <div className="d-flex gap-2">
                                            <span style={{ fontSize: "1.3rem" }}>
                                                💡
                                            </span>

                                            <div>
                                                <h6
                                                    className="fw-bold mb-1"
                                                    style={{ color: colors.green }}
                                                >
                                                    Why do we need this date?
                                                </h6>

                                                <p
                                                    className="small mb-0"
                                                    style={{ color: colors.muted }}
                                                >
                                                    It helps Mama Care estimate how
                                                    far along your pregnancy is and
                                                    when your baby may be due.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-lg w-100 rounded-pill py-3"
                                        disabled={loading || !lastMenstrualPeriod}
                                        style={{
                                            background: colors.green,
                                            color: "#FFFFFF",
                                            border: "none",
                                            fontWeight: "600",
                                        }}
                                    >
                                        {loading
                                            ? "Registering..."
                                            : "Register My Pregnancy 🤰"}
                                    </button>
                                </form>

                                <div className="text-center mt-4">
                                    <p
                                        className="small mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        Your motherhood journey matters. We're
                                        here to support you. 💚
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-center mt-4">
                            <p
                                className="small"
                                style={{ color: colors.muted }}
                            >
                                Mama Care · Caring for mothers, nurturing tomorrow.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPregnancy;
