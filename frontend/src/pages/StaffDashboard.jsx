
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import api from "../api/axios";
import authService from "../auth/authService";

function StaffDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const role = (storedUser.role || "").toLowerCase();
    const username = storedUser.username || "Staff Member";

    const colors = {
        pink: "#D98CA6",
        pinkLight: "#F9EAF0",
        green: "#8EAD98",
        greenLight: "#EAF2EC",
        lavender: "#B9A5D4",
        lavenderLight: "#F0EBF7",
        cream: "#FFFDF9",
        dark: "#455B50",
        muted: "#718078",
        white: "#FFFFFF",
    };

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get("carehub/dashboard/");
                setDashboard(response.data);
            } catch (err) {
                console.error("Dashboard error:", err);

                if (err.response?.status === 403) {
                    setError(
                        "You do not have permission to access this clinic dashboard."
                    );
                } else {
                    setError("Unable to load the clinic dashboard.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const handleLogout = () => {
        authService.logout();
        navigate("/login");
    };

    const goTo = (path) => {
        setMenuOpen(false);
        navigate(path);
    };

    const roleDetails = {
        admin: {
            title: "Clinic Administrator",
            description: "Manage your clinic, healthcare team and maternal care services.",
            icon: "🏥",
            links: [
                {
                    title: "Staff Management",
                    description: "Manage nurses, midwives and doctors in your facility.",
                    icon: "👩‍⚕️",
                    path: "/staff-management",
                    color: colors.lavender,
                    light: colors.lavenderLight,
                },
                {
                    title: "Clinic Appointments",
                    description: "View and manage appointments at your facility.",
                    icon: "📅",
                    path: "/clinic-appointments",
                    color: colors.pink,
                    light: colors.pinkLight,
                },
                {
                    title: "Registered Mothers",
                    description: "View mothers registered at your clinic.",
                    icon: "🤰",
                    path: "/clinic-mothers",
                    color: colors.green,
                    light: colors.greenLight,
                },
                {
                    title: "Clinical Visits",
                    description: "Access and manage antenatal visit records.",
                    icon: "🩺",
                    path: "/clinical-visits",
                    color: colors.green,
                    light: colors.greenLight,
                },
            ],
        },

        nurse: {
            title: "Nurse",
            description: "Support mothers through quality antenatal and maternal care.",
            icon: "👩‍⚕️",
            links: [
                {
                    title: "Clinic Appointments",
                    description: "View and manage clinic appointments.",
                    icon: "📅",
                    path: "/clinic-appointments",
                    color: colors.pink,
                    light: colors.pinkLight,
                },
                {
                    title: "Registered Mothers",
                    description: "View mothers registered at your facility.",
                    icon: "🤰",
                    path: "/clinic-mothers",
                    color: colors.green,
                    light: colors.greenLight,
                },
                {
                    title: "Clinical Visits",
                    description: "Record and review antenatal visits.",
                    icon: "🩺",
                    path: "/clinical-visits",
                    color: colors.lavender,
                    light: colors.lavenderLight,
                },
            ],
        },

        midwife: {
            title: "Midwife",
            description: "Provide compassionate care throughout pregnancy and childbirth.",
            icon: "🤱",
            links: [
                {
                    title: "Clinic Appointments",
                    description: "View and manage clinic appointments.",
                    icon: "📅",
                    path: "/clinic-appointments",
                    color: colors.pink,
                    light: colors.pinkLight,
                },
                {
                    title: "Registered Mothers",
                    description: "View mothers registered at your facility.",
                    icon: "🤰",
                    path: "/clinic-mothers",
                    color: colors.green,
                    light: colors.greenLight,
                },
                {
                    title: "Clinical Visits",
                    description: "Record and review antenatal visits.",
                    icon: "🩺",
                    path: "/clinical-visits",
                    color: colors.lavender,
                    light: colors.lavenderLight,
                },
            ],
        },

        doctor: {
            title: "Doctor",
            description: "Access maternal health records and support clinical care.",
            icon: "🩺",
            links: [
                {
                    title: "Clinic Appointments",
                    description: "View and manage clinic appointments.",
                    icon: "📅",
                    path: "/clinic-appointments",
                    color: colors.pink,
                    light: colors.pinkLight,
                },
                {
                    title: "Registered Mothers",
                    description: "View mothers registered at your facility.",
                    icon: "🤰",
                    path: "/clinic-mothers",
                    color: colors.green,
                    light: colors.greenLight,
                },
                {
                    title: "Clinical Visits",
                    description: "Record and review antenatal visits.",
                    icon: "🩺",
                    path: "/clinical-visits",
                    color: colors.lavender,
                    light: colors.lavenderLight,
                },
            ],
        },
    };

    const currentRole = roleDetails[role];

    const statistics = [
        {
            label: "Total Staff",
            value: dashboard?.total_staff ?? 0,
            icon: "👩‍⚕️",
            color: colors.lavender,
            light: colors.lavenderLight,
        },
        {
            label: "Registered Mothers",
            value: dashboard?.total_mothers ?? 0,
            icon: "🤰",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            label: "Total Appointments",
            value: dashboard?.total_appointments ?? 0,
            icon: "📅",
            color: colors.pink,
            light: colors.pinkLight,
        },
        {
            label: "Today's Appointments",
            value: dashboard?.todays_appointments ?? 0,
            icon: "🗓️",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            label: "Upcoming Appointments",
            value: dashboard?.upcoming_appointments ?? 0,
            icon: "⏰",
            color: colors.lavender,
            light: colors.lavenderLight,
        },
        {
            label: "Completed Appointments",
            value: dashboard?.completed_appointments ?? 0,
            icon: "✅",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            label: "Cancelled Appointments",
            value: dashboard?.cancelled_appointments ?? 0,
            icon: "❌",
            color: colors.pink,
            light: colors.pinkLight,
        },
    ];

    if (loading) {
        return (
            <div className="container text-center py-5">
                <div
                    className="spinner-border"
                    style={{ color: colors.pink }}
                    role="status"
                />
                <p className="mt-3 text-muted">Loading clinic dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">{error}</div>
                <button
                    className="btn text-white rounded-pill px-4"
                    style={{ backgroundColor: colors.green }}
                    onClick={() => window.location.reload()}
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!currentRole) {
        return (
            <div className="container py-5">
                <div className="alert alert-warning">
                    Your staff role could not be identified. Please log in again.
                </div>
                <button
                    className="btn btn-success"
                    onClick={handleLogout}
                >
                    Return to Login
                </button>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: colors.cream, minHeight: "100vh" }}>

            {/* NAVIGATION BAR */}
            <nav
                className="navbar navbar-expand-lg sticky-top shadow-sm"
                style={{ backgroundColor: colors.white }}
            >
                <div className="container py-2">

                    <Link
                        to="/staff-dashboard"
                        className="navbar-brand fw-bold fs-3 text-decoration-none"
                        style={{ color: colors.dark }}
                    >
                        Mama <span style={{ color: colors.pink }}>Care</span> 💗
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
                        <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2 mt-3 mt-lg-0">

                            <li className="nav-item">
                                <button
                                    className="nav-link btn border-0"
                                    style={{ color: colors.dark }}
                                    onClick={() => goTo("/staff-dashboard")}
                                >
                                    🏠 Dashboard
                                </button>
                            </li>

                            <li className="nav-item">
                                <button
                                    className="nav-link btn border-0"
                                    style={{ color: colors.dark }}
                                    onClick={() => goTo("/clinic-appointments")}
                                >
                                    📅 Appointments
                                </button>
                            </li>

                            <li className="nav-item">
                                <button
                                    className="nav-link btn border-0"
                                    style={{ color: colors.dark }}
                                    onClick={() => goTo("/clinic-mothers")}
                                >
                                    🤰 Mothers
                                </button>
                            </li>

                            <li className="nav-item">
                                <button
                                    className="nav-link btn border-0"
                                    style={{ color: colors.dark }}
                                    onClick={() => goTo("/clinical-visits")}
                                >
                                    🩺 Clinical Visits
                                </button>
                            </li>

                            {role === "admin" && (
                                <li className="nav-item">
                                    <button
                                        className="nav-link btn border-0"
                                        style={{ color: colors.dark }}
                                        onClick={() => goTo("/staff-management")}
                                    >
                                        👥 Staff
                                    </button>
                                </li>
                            )}

                            <li className="nav-item ms-lg-2">
                                <button
                                    className="btn rounded-pill px-3 text-white"
                                    style={{ backgroundColor: colors.pink }}
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </li>

                        </ul>
                    </div>
                </div>
            </nav>

            <div className="container py-4 py-md-5">

                {/* WELCOME SECTION */}
                <div className="mb-4">
                    <span
                        className="fw-bold small"
                        style={{ color: colors.pink, letterSpacing: "3px" }}
                    >
                        MAMA CARE
                    </span>

                    <h2 className="fw-bold mt-2" style={{ color: colors.dark }}>
                        Welcome, {username} {currentRole.icon}
                    </h2>

                    <p style={{ color: colors.muted }}>
                        {currentRole.description}
                    </p>
                </div>

                {/* FACILITY CARD */}
                <div
                    className="card border-0 shadow-sm mb-5"
                    style={{
                        borderRadius: "20px",
                        background: `linear-gradient(120deg, ${colors.greenLight}, #F8FAF7)`,
                    }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="row align-items-center">
                            <div className="col-md-8">
                                <span
                                    className="badge rounded-pill px-3 py-2 mb-3"
                                    style={{
                                        backgroundColor: colors.white,
                                        color: colors.dark,
                                    }}
                                >
                                    YOUR WORKPLACE
                                </span>

                                <h3 className="fw-bold" style={{ color: colors.dark }}>
                                    {dashboard?.facility || "Your Clinic"}
                                </h3>

                                <p className="mb-0" style={{ color: colors.muted }}>
                                    {currentRole.title} Workspace
                                </p>
                            </div>

                            <div className="col-md-4 text-center">
                                <span style={{ fontSize: "75px" }}>🏥</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* STATISTICS */}
                <div className="mb-4">
                    <h4 className="fw-bold mb-1" style={{ color: colors.dark }}>
                        Clinic Overview
                    </h4>
                    <p style={{ color: colors.muted }}>
                        A summary of your clinic's activities.
                    </p>
                </div>

                <div className="row g-4 mb-5">
                    {statistics.map((item) => (
                        <div className="col-sm-6 col-lg-3" key={item.label}>
                            <div
                                className="card border-0 shadow-sm h-100"
                                style={{ borderRadius: "18px" }}
                            >
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "52px",
                                                height: "52px",
                                                backgroundColor: item.light,
                                                fontSize: "25px",
                                            }}
                                        >
                                            {item.icon}
                                        </div>
                                    </div>

                                    <h3 className="fw-bold mb-1" style={{ color: colors.dark }}>
                                        {item.value}
                                    </h3>

                                    <p className="mb-0" style={{ color: colors.muted }}>
                                        {item.label}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* WORKSPACE */}
                <div className="mb-4">
                    <h4 className="fw-bold mb-1" style={{ color: colors.dark }}>
                        Your Workspace
                    </h4>
                    <p style={{ color: colors.muted }}>
                        Choose an area to continue your work.
                    </p>
                </div>

                <div className="row g-4">
                    {currentRole.links.map((item) => (
                        <div className="col-sm-6 col-lg-4" key={item.path}>
                            <div
                                className="card border-0 shadow-sm h-100"
                                style={{ borderRadius: "18px" }}
                            >
                                <div className="card-body p-4 d-flex flex-column">
                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center mb-3"
                                        style={{
                                            width: "58px",
                                            height: "58px",
                                            backgroundColor: item.light,
                                            fontSize: "27px",
                                        }}
                                    >
                                        {item.icon}
                                    </div>

                                    <h5 className="fw-bold" style={{ color: colors.dark }}>
                                        {item.title}
                                    </h5>

                                    <p className="flex-grow-1" style={{ color: colors.muted }}>
                                        {item.description}
                                    </p>

                                    <button
                                        className="btn rounded-pill mt-2"
                                        style={{
                                            backgroundColor: item.light,
                                            color: colors.dark,
                                            border: `1px solid ${item.color}`,
                                        }}
                                        onClick={() => navigate(item.path)}
                                    >
                                        Open {item.title} →
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* FOOTER */}
                <p
                    className="text-center small mt-5 mb-0"
                    style={{ color: colors.muted }}
                >
                    Made with care ♥ Mama Care
                </p>

            </div>
        </div>
    );
}

export default StaffDashboard;
