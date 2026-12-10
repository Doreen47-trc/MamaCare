
import { useEffect, useState } from "react";
import api from "../api/axios";

function ClinicDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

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

    const fetchDashboard = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            }

            setError("");

            const response = await api.get("carehub/dashboard/");
            setDashboard(response.data);
        } catch (err) {
            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load clinic overview."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchDashboard();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    const statistics = [
        {
            title: "Registered Mothers",
            value: dashboard?.total_mothers ?? 0,
            icon: "🤰",
            color: colors.pinkLight,
        },
        {
            title: "Total Appointments",
            value: dashboard?.total_appointments ?? 0,
            icon: "📅",
            color: colors.sageLight,
        },
        {
            title: "Today's Appointments",
            value: dashboard?.todays_appointments ?? 0,
            icon: "🗓️",
            color: colors.lavenderLight,
        },
        {
            title: "Upcoming Appointments",
            value: dashboard?.upcoming_appointments ?? 0,
            icon: "⏰",
            color: colors.pinkLight,
        },
        {
            title: "Completed Appointments",
            value: dashboard?.completed_appointments ?? 0,
            icon: "✅",
            color: colors.sageLight,
        },
        {
            title: "Cancelled Appointments",
            value: dashboard?.cancelled_appointments ?? 0,
            icon: "❌",
            color: "#F5EEEE",
        },
    ];

    const chartData = [
        {
            label: "Scheduled",
            value: dashboard?.scheduled_appointments ?? 0,
            color: "#C49A50",
            background: "#FBF3E4",
        },
        {
            label: "Completed",
            value: dashboard?.completed_appointments ?? 0,
            color: "#779B82",
            background: colors.sageLight,
        },
        {
            label: "Cancelled",
            value: dashboard?.cancelled_appointments ?? 0,
            color: colors.pink,
            background: colors.pinkLight,
        },
    ];

    const maxValue = Math.max(
        ...chartData.map((item) => item.value),
        1
    );

    if (loading) {
        return (
            <div
                className="container py-5 text-center"
                style={{ background: colors.background }}
            >
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                ></div>

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading clinic overview...
                </p>
            </div>
        );
    }

    if (error && !dashboard) {
        return (
            <div
                className="container-fluid py-5"
                style={{
                    background: colors.background,
                    minHeight: "100vh",
                }}
            >
                <div className="container">
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>

                    <button
                        className="btn rounded-3 px-4"
                        onClick={() => fetchDashboard()}
                        style={{
                            background: colors.green,
                            color: "#FFFFFF",
                            border: "none",
                        }}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* Page heading */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
                        <p
                            className="fw-semibold mb-1"
                            style={{ color: colors.pink }}
                        >
                            MAMA CARE · CLINIC ADMINISTRATION
                        </p>

                        <h2
                            className="fw-bold mb-2"
                            style={{ color: colors.green }}
                        >
                            Clinic Overview 🏥
                        </h2>

                        <p
                            className="mb-0"
                            style={{ color: colors.muted }}
                        >
                            Welcome to your healthcare facility overview.
                        </p>
                    </div>

                    <button
                        className="btn rounded-3 px-4 py-2"
                        onClick={() => fetchDashboard(true)}
                        disabled={refreshing}
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                            border: "none",
                            fontWeight: "600",
                        }}
                    >
                        {refreshing ? "Refreshing..." : "↻ Refresh Overview"}
                    </button>
                </div>

                {error && (
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                )}

                {/* Facility information */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="row align-items-center g-3">
                            <div className="col-md-8">
                                <div className="d-flex align-items-center gap-3">
                                    <div
                                        className="rounded-4 d-flex align-items-center justify-content-center"
                                        style={{
                                            width: "65px",
                                            height: "65px",
                                            background: "#FFFFFF",
                                            fontSize: "2rem",
                                            flexShrink: 0,
                                        }}
                                    >
                                        🏥
                                    </div>

                                    <div>
                                        <p
                                            className="small mb-1"
                                            style={{ color: colors.muted }}
                                        >
                                            YOUR HEALTHCARE FACILITY
                                        </p>

                                        <h4
                                            className="fw-bold mb-0"
                                            style={{ color: colors.green }}
                                        >
                                            {dashboard?.facility || "Your Clinic"}
                                        </h4>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div
                                    className="rounded-4 p-3"
                                    style={{ background: "#FFFFFF" }}
                                >
                                    <p
                                        className="small mb-1"
                                        style={{ color: colors.muted }}
                                    >
                                        Active Healthcare Staff
                                    </p>

                                    <h3
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        👩‍⚕️ {dashboard?.total_staff ?? 0}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="mb-4">
                    <h4
                        className="fw-bold mb-1"
                        style={{ color: colors.green }}
                    >
                        Clinic Statistics
                    </h4>

                    <p style={{ color: colors.muted }}>
                        An overview of mothers and appointment activity.
                    </p>
                </div>

                <div className="row g-3 mb-5">
                    {statistics.map((item) => (
                        <div
                            className="col-12 col-sm-6 col-lg-4"
                            key={item.title}
                        >
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-4">
                                    <div className="d-flex align-items-center justify-content-between gap-2">
                                        <div>
                                            <p
                                                className="mb-2"
                                                style={{ color: colors.muted }}
                                            >
                                                {item.title}
                                            </p>

                                            <h2
                                                className="fw-bold mb-0"
                                                style={{ color: colors.green }}
                                            >
                                                {item.value}
                                            </h2>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "58px",
                                                height: "58px",
                                                background: item.color,
                                                fontSize: "1.8rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {item.icon}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Appointment overview */}
                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body p-3 p-md-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.lavenderLight,
                                    fontSize: "1.5rem",
                                }}
                            >
                                📊
                            </div>

                            <div>
                                <h5
                                    className="fw-bold mb-1"
                                    style={{ color: colors.green }}
                                >
                                    Appointment Overview
                                </h5>

                                <p
                                    className="small mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Appointment status across your facility.
                                </p>
                            </div>
                        </div>

                        {chartData.map((item) => (
                            <div className="mb-4" key={item.label}>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span
                                        className="fw-semibold"
                                        style={{ color: colors.green }}
                                    >
                                        {item.label}
                                    </span>

                                    <strong style={{ color: colors.green }}>
                                        {item.value}
                                    </strong>
                                </div>

                                <div
                                    className="progress"
                                    style={{
                                        height: "18px",
                                        borderRadius: "20px",
                                        background: item.background,
                                    }}
                                >
                                    <div
                                        className="progress-bar"
                                        role="progressbar"
                                        style={{
                                            width: `${(item.value / maxValue) * 100}%`,
                                            background: item.color,
                                            borderRadius: "20px",
                                        }}
                                        aria-valuenow={item.value}
                                        aria-valuemin="0"
                                        aria-valuemax={maxValue}
                                    ></div>
                                </div>
                            </div>
                        ))}

                        <div
                            className="rounded-3 p-3 mt-4"
                            style={{
                                background: colors.sageLight,
                                color: colors.green,
                            }}
                        >
                            <strong>
                                Keep your clinic records up to date 💚
                            </strong>

                            <p className="small mb-0 mt-1">
                                Regularly review appointments and update their
                                status as mothers attend their visits.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-5">
                    <p className="small" style={{ color: colors.muted }}>
                        Mama Care · Supporting healthier mothers and babies 💚
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ClinicDashboard;
