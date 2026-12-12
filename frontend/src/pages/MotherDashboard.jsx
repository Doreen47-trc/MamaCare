
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import authService from "../auth/authService";
import {
    breastfeedingMotherPhoto,
    healthyFoodPhoto,
    motherCarryingBabyPhoto,
    pregnancyGreenDressPhoto,
    pregnancyPhoto,
    pregnancyScanCouplePhoto,
    pregnancyScanPhoto,
    newbornPhoto,
    ultrasoundPhoto,
} from "../data/siteImages";

function MotherDashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [pregnancy, setPregnancy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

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
        danger: "#B94A48",
        dangerLight: "#FCEAEA",
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const profileResponse = await api.get("profiles/me/");
                setProfile(profileResponse.data);

                try {
                    const pregnancyResponse = await api.get("pregnancy/progress/");
                    setPregnancy(pregnancyResponse.data);
                } catch (pregnancyError) {
                    if (pregnancyError.response?.status !== 404) {
                        console.error("Pregnancy error:", pregnancyError);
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

    const handleLogout = () => {
        authService.logout();
        navigate("/login");
    };

    const goTo = (path) => {
        setMenuOpen(false);
        navigate(path);
    };

    const dashboardCards = [
        {
            title: "Pregnancy Danger Signs",
            description: "Recognise warning signs during pregnancy, labour and after birth.",
            button: "View Danger Signs",
            path: "/danger-signs",
            image: ultrasoundPhoto,
            imageAlt: "Maternal ultrasound scan",
            color: colors.danger,
            light: colors.dangerLight,
        },
        {
            title: "Pregnancy Tracker",
            description: "Follow your pregnancy journey week by week.",
            button: "View Tracker",
            path: "/pregnancy-tracker",
            image: pregnancyPhoto,
            imageAlt: "Expectant mother holding her belly",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            title: "Clinical History",
            description: "View your antenatal visits and medical records.",
            button: "View Records",
            path: "/clinical-history",
            image: pregnancyScanCouplePhoto,
            imageAlt: "Expectant parents sharing an ultrasound scan",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            title: "Trimester Guide",
            description: "Understand the changes in each trimester.",
            button: "Explore Guide",
            path: "/trimester-guide",
            image: newbornPhoto,
            imageAlt: "Newborn receiving care",
            color: colors.pink,
            light: colors.pinkLight,
        },
        {
            title: "Nutrition",
            description: "Discover healthy foods and nutrition tips.",
            button: "Explore Nutrition",
            path: "/nutrition-guide",
            image: healthyFoodPhoto,
            imageAlt: "Healthy nutritious foods",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            title: "Supplements",
            description: "Learn about important pregnancy supplements.",
            button: "View Supplements",
            path: "/supplements",
            image: pregnancyGreenDressPhoto,
            imageAlt: "Pregnant mother cradling her belly",
            color: colors.pink,
            light: colors.pinkLight,
        },
        {
            title: "Appointments",
            description: "Keep track of your clinic appointments.",
            button: "View Appointments",
            path: "/appointments",
            image: pregnancyScanPhoto,
            imageAlt: "Pregnant mother holding an ultrasound scan",
            color: colors.green,
            light: colors.greenLight,
        },
        {
            title: "Learning Resources",
            description: "Access helpful maternal health information.",
            button: "Explore Resources",
            path: "/resources",
            image: motherCarryingBabyPhoto,
            imageAlt: "Mother holding her newborn baby",
            color: colors.lavender,
            light: colors.lavenderLight,
        },
        {
            title: "Motherhood Support",
            description: "Guidance on baby care and your wellbeing.",
            button: "Get Support",
            path: "/support",
            image: breastfeedingMotherPhoto,
            imageAlt: "Mother breastfeeding her newborn",
            color: colors.lavender,
            light: colors.lavenderLight,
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
                <p className="mt-3 text-muted">Loading your dashboard...</p>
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

    const progress = Math.min(
        Math.max(Number(pregnancy?.progress_percentage) || 0, 0),
        100
    );

    return (
        <div style={{ backgroundColor: colors.cream, minHeight: "100vh" }}>

            {/* NAVIGATION BAR */}
            <nav
                className="navbar navbar-expand-lg sticky-top shadow-sm"
                style={{ backgroundColor: colors.white }}
            >
                <div className="container py-2">

                    <button
                        className="navbar-brand btn border-0 fw-bold fs-3 p-0"
                        style={{ color: colors.dark }}
                        onClick={() => goTo("/mother-dashboard")}
                    >
                        Mama <span style={{ color: colors.pink }}>Care</span>
                    </button>

                    <button
                        className="navbar-toggler"
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div
                        className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}
                    >
                        <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2 mt-3 mt-lg-0">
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

                    <h2 className="fw-bold mt-2 mb-2" style={{ color: colors.dark }}>
                        Welcome, {profile?.full_name || "Mama"}
                    </h2>

                    <p className="mb-0" style={{ color: colors.muted }}>
                        Your health, your baby, our priority.
                    </p>
                </div>

                {/* MY PROFILE */}
                <div
                    className="card border-0 shadow-sm mb-5"
                    style={{ borderRadius: "18px" }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                            <div>
                                <h4 className="fw-bold mb-1" style={{ color: colors.dark }}>
                                    My Profile
                                </h4>
                                <p className="mb-0" style={{ color: colors.muted }}>
                                    Your personal information.
                                </p>
                            </div>

                            <button
                                className="btn rounded-pill px-4 text-white"
                                style={{ backgroundColor: colors.pink }}
                                onClick={() => navigate("/profile")}
                            >
                                Edit Profile
                            </button>
                        </div>

                        <div className="row g-3">
                            {[
                                ["Full Name", profile?.full_name],
                                ["Date of Birth", profile?.date_of_birth],
                                ["County", profile?.county],
                                ["Town", profile?.town],
                            ].map(([label, value]) => (
                                <div className="col-md-6" key={label}>
                                    <div
                                        className="p-3 rounded-3 h-100"
                                        style={{ backgroundColor: colors.greenLight }}
                                    >
                                        <small style={{ color: colors.muted }}>
                                            {label}
                                        </small>
                                        <p className="fw-semibold mb-0" style={{ color: colors.dark }}>
                                            {value || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PREGNANCY JOURNEY */}
                <div className="card border-0 shadow-sm mb-5" style={{ borderRadius: "20px" }}>
                    <div
                        className="card-body p-4 p-md-5"
                        style={{
                            background: `linear-gradient(120deg, ${colors.greenLight}, #F8FAF7)`,
                            borderRadius: "20px",
                        }}
                    >
                        <div className="row align-items-center g-4">
                            <div className="col-lg-8">
                                <span
                                    className="badge rounded-pill px-3 py-2 mb-3"
                                    style={{ backgroundColor: colors.white, color: colors.dark }}
                                >
                                    YOUR JOURNEY
                                </span>

                                <h3 className="fw-bold mb-3" style={{ color: colors.dark }}>
                                    Your Pregnancy Journey
                                </h3>

                                {pregnancy ? (
                                    <>
                                        <p style={{ color: colors.muted }}>
                                            Every step matters. Keep taking care of yourself
                                            and your little one.
                                        </p>

                                        <div className="row g-3 mb-4">
                                            <div className="col-sm-4">
                                                <div className="bg-white rounded-3 p-3 h-100">
                                                    <small className="text-muted">Pregnancy week</small>
                                                    <h4 className="fw-bold mb-0" style={{ color: colors.dark }}>
                                                        {pregnancy.pregnancy_week}
                                                    </h4>
                                                </div>
                                            </div>

                                            <div className="col-sm-4">
                                                <div className="bg-white rounded-3 p-3 h-100">
                                                    <small className="text-muted">Trimester</small>
                                                    <h5 className="fw-bold mb-0 mt-1" style={{ color: colors.dark }}>
                                                        {pregnancy.trimester}
                                                    </h5>
                                                </div>
                                            </div>

                                            <div className="col-sm-4">
                                                <div className="bg-white rounded-3 p-3 h-100">
                                                    <small className="text-muted">Estimated due date</small>
                                                    <h6 className="fw-bold mb-0 mt-2" style={{ color: colors.dark }}>
                                                        {pregnancy.due_date}
                                                    </h6>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <small className="fw-semibold" style={{ color: colors.dark }}>
                                                Pregnancy progress
                                            </small>
                                            <small className="fw-bold" style={{ color: colors.dark }}>
                                                {progress}%
                                            </small>
                                        </div>

                                        <div
                                            className="progress mb-4"
                                            style={{
                                                height: "12px",
                                                borderRadius: "20px",
                                                backgroundColor: "#D4E3D7",
                                            }}
                                        >
                                            <div
                                                className="progress-bar"
                                                style={{
                                                    width: `${progress}%`,
                                                    backgroundColor: colors.green,
                                                }}
                                            />
                                        </div>

                                        <button
                                            className="btn rounded-pill px-4 text-white"
                                            style={{ backgroundColor: colors.dark }}
                                            onClick={() => navigate("/pregnancy-tracker")}
                                        >
                                            View Pregnancy Tracker →
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p style={{ color: colors.muted }}>
                                            You haven't registered your pregnancy yet.
                                            Register your last menstrual period date to
                                            begin tracking your journey.
                                        </p>

                                        <button
                                            className="btn rounded-pill px-4 text-white"
                                            style={{ backgroundColor: colors.dark }}
                                            onClick={() => navigate("/register-pregnancy")}
                                        >
                                            Register My Pregnancy
                                        </button>
                                    </>
                                )}
                            </div>

                            <div className="col-lg-4 text-center">
                                <img
                                    src={ultrasoundPhoto}
                                    alt="Maternal ultrasound scan"
                                    className="img-fluid rounded-4 shadow-sm mb-3"
                                    style={{
                                        maxHeight: "280px",
                                        width: "100%",
                                        objectFit: "cover",
                                    }}
                                />
                                <p className="fw-semibold mb-0" style={{ color: colors.dark }}>
                                    Every mother deserves care.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* DASHBOARD CARDS */}
                <div className="mb-4">
                    <h4 className="fw-bold mb-1" style={{ color: colors.dark }}>
                        Explore Mama Care
                    </h4>
                    <p style={{ color: colors.muted }}>
                        Everything you need for your maternal health journey.
                    </p>
                </div>

                <div className="row g-4">
                    {dashboardCards.map((card) => (
                        <div className="col-sm-6 col-lg-4" key={card.path}>
                            <div
                                className="card h-100 border-0 shadow-sm"
                                style={{ borderRadius: "18px" }}
                            >
                                <img
                                    src={card.image}
                                    alt={card.imageAlt}
                                    className="card-img-top"
                                    style={{
                                        height: "170px",
                                        objectFit: "cover",
                                        borderRadius: "18px 18px 0 0",
                                    }}
                                />
                                <div className="card-body p-4 d-flex flex-column">
                                    <h5 className="fw-bold" style={{ color: colors.dark }}>
                                        {card.title}
                                    </h5>

                                    <p className="flex-grow-1" style={{ color: colors.muted }}>
                                        {card.description}
                                    </p>

                                    <button
                                        className="btn rounded-pill mt-2"
                                        style={{
                                            backgroundColor: card.light,
                                            color: colors.dark,
                                            border: `1px solid ${card.color}`,
                                        }}
                                        onClick={() => navigate(card.path)}
                                    >
                                        {card.button} →
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* FOOTER */}
                <p className="text-center small mt-5 mb-0" style={{ color: colors.muted }}>
                    Made with care  Mama Care
                </p>
            </div>
        </div>
    );
}

export default MotherDashboard;
