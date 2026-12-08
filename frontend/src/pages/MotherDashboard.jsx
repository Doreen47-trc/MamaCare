
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import authService from "../auth/authService";

function MotherDashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [pregnancy, setPregnancy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const profileResponse = await api.get("profiles/me/");
                setProfile(profileResponse.data);

                try {
                    const pregnancyResponse = await api.get(
                        "pregnancy/progress/"
                    );

                    setPregnancy(pregnancyResponse.data);
                } catch (pregnancyError) {
                    if (pregnancyError.response?.status !== 404) {
                        console.error(
                            "Pregnancy information error:",
                            pregnancyError
                        );
                    }
                }
            } catch (err) {
                console.error("Dashboard error:", err);
                setError("Unable to load your dashboard information.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const dashboardCards = [
        {
            icon: "🤰",
            title: "Pregnancy Tracker",
            description: "Follow your pregnancy week by week.",
            button: "View Pregnancy Tracker",
            path: "/pregnancy-tracker",
        },
        {
            icon: "🌸",
            title: "Trimester Guide",
            description: "Learn about changes during each trimester.",
            button: "Explore Trimester Guide",
            path: "/trimester-guide",
        },
        {
            icon: "🥗",
            title: "Nutrition & Healthy Eating",
            description: "Discover healthy foods and nutrition tips.",
            button: "Explore Nutrition Guide",
            path: "/nutrition-guide",
        },
        {
            icon: "💊",
            title: "Pregnancy Supplements",
            description: "Learn about important pregnancy supplements.",
            button: "View Supplements Guide",
            path: "/supplements",
        },
        {
            icon: "📅",
            title: "Appointments",
            description: "Keep track of your clinic appointments.",
            button: "View Appointments",
            path: "/appointments",
        },
        {
            icon: "📚",
            title: "Learning Resources",
            description: "Access helpful maternal health information.",
            button: "Explore Resources",
            path: "/resources",
        },
        {
            icon: "🔔",
            title: "Reminders",
            description: "Stay updated with important reminders.",
            button: "View Reminders",
            path: "/reminders",
        },
        {
            icon: "👤",
            title: "My Profile",
            description: "View and manage your personal information.",
            button: "View Profile",
            path: "/profile",
        },
        {
            icon: "🤱",
            title: "Motherhood Support",
            description: "Get guidance on baby care, breastfeeding and your wellbeing.",
            button: "Explore Motherhood Support",
            path: "/support",
        },
    ];

    const handleLogout = () => {
        authService.logout();
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="container text-center py-5">
                <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading your dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">{error}</div>
                <button
                    className="btn btn-success"
                    onClick={() => window.location.reload()}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="container py-5">

            {/* Welcome Section */}
            <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
                <div>
                    <h2 className="fw-bold text-success">
                        Welcome, {profile?.full_name || "Mama"} 💚
                    </h2>
                    <p className="text-muted">
                        Your maternal health journey starts here.
                    </p>
                </div>

                <button
                    className="btn btn-outline-danger"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>

            {/* Pregnancy Journey */}
            <div className="card shadow-sm border-0 mb-5">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-success">
                        Your Pregnancy Journey 🤰
                    </h4>

                    {pregnancy ? (
                        <>
                            <p>
                                You are currently in week{" "}
                                <strong>
                                    {pregnancy.pregnancy_week}
                                </strong>{" "}
                                of pregnancy.
                            </p>

                            <p>
                                <strong>Trimester:</strong>{" "}
                                {pregnancy.trimester}
                            </p>

                            <p>
                                <strong>Estimated Due Date:</strong>{" "}
                                {pregnancy.due_date}
                            </p>

                            <div
                                className="progress mb-3"
                                style={{ height: "12px" }}
                            >
                                <div
                                    className="progress-bar bg-success"
                                    role="progressbar"
                                    style={{
                                        width: `${Math.min(
                                            Math.max(
                                                pregnancy.progress_percentage || 0,
                                                0
                                            ),
                                            100
                                        )}%`,
                                    }}
                                    aria-valuenow={
                                        pregnancy.progress_percentage || 0
                                    }
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                ></div>
                            </div>

                            <button
                                className="btn btn-success"
                                onClick={() =>
                                    navigate("/pregnancy-tracker")
                                }
                            >
                                View Pregnancy Tracker
                            </button>
                        </>
                    ) : (
                        <>
                            <p>
                                You have not registered your pregnancy yet.
                                Register your last menstrual period date to
                                start tracking your pregnancy.
                            </p>

                            <button
                                className="btn btn-success"
                                onClick={() =>
                                    navigate("/register-pregnancy")
                                }
                            >
                                Register My Pregnancy
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Dashboard Cards */}
            <h4 className="fw-bold mb-4">
                Explore Mama Care
            </h4>

            <div className="row g-4">
                {dashboardCards.map((card, index) => (
                    <div className="col-md-6 col-lg-4" key={index}>
                        <div className="card h-100 shadow-sm border-0">
                            <div className="card-body p-4">
                                <h1 className="mb-3">
                                    {card.icon}
                                </h1>

                                <h5 className="fw-bold">
                                    {card.title}
                                </h5>

                                <p className="text-muted">
                                    {card.description}
                                </p>

                                <button
                                    className="btn btn-outline-success w-100 mt-2"
                                    onClick={() =>
                                        navigate(card.path)
                                    }
                                >
                                    {card.button}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Profile Information */}
            <div className="card shadow-sm border-0 mt-5">
                <div className="card-body p-4">
                    <h4 className="fw-bold text-success mb-3">
                        My Profile
                    </h4>

                    <p>
                        <strong>Full Name:</strong>{" "}
                        {profile?.full_name || "Not provided"}
                    </p>

                    <p>
                        <strong>Date of Birth:</strong>{" "}
                        {profile?.date_of_birth || "Not provided"}
                    </p>

                    <p>
                        <strong>County:</strong>{" "}
                        {profile?.county || "Not provided"}
                    </p>

                    <p>
                        <strong>Town:</strong>{" "}
                        {profile?.town || "Not provided"}
                    </p>

                    <button
                        className="btn btn-success"
                        onClick={() => navigate("/profile")}
                    >
                        Manage My Profile
                    </button>
                </div>
            </div>

        </div>
    );
}

export default MotherDashboard;
