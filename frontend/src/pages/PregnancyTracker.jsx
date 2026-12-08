
import { useEffect, useState } from "react";
import axios from "axios";
import babyDevelopment from "../data/babyDevelopment";

function PregnancyTracker() {
    const [progress, setProgress] = useState(null);
    const [pregnancy, setPregnancy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedWeek, setSelectedWeek] = useState(null);

    const API_URL = "http://127.0.0.1:8000/api/pregnancy/";

    useEffect(() => {
        const fetchPregnancyData = async () => {
            const token = localStorage.getItem("access_token");

            if (!token) {
                setError("Please log in to view your pregnancy information.");
                setLoading(false);
                return;
            }

            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };

                const progressResponse = await axios.get(
                    `${API_URL}progress/`,
                    config
                );

                setProgress(progressResponse.data);

                const pregnancyResponse = await axios.get(
                    API_URL,
                    config
                );

                const records =
                    pregnancyResponse.data.results ??
                    pregnancyResponse.data;

                setPregnancy(
                    Array.isArray(records) ? records[0] : records
                );

            } catch (err) {
                console.error("Pregnancy API error:", err);

                if (err.response?.status === 401) {
                    setError("Your session has expired. Please log in again.");
                } else if (err.response?.status === 404) {
                    setError("No pregnancy record found. Please register your pregnancy.");
                } else {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load pregnancy information. Please try again."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchPregnancyData();
    }, []);

    const formatDate = (dateValue) => {
        if (!dateValue) return "Not available";

        return new Date(`${dateValue}T00:00:00`).toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        );
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-danger" role="status" />
                <p className="mt-3 text-muted">
                    Loading your pregnancy journey...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-warning rounded-4">
                    <h5 className="fw-bold">Pregnancy Information</h5>
                    <p className="mb-0">{error}</p>
                </div>
            </div>
        );
    }

    if (!progress) return null;

    const actualWeek = Number(progress.pregnancy_week);
    const currentWeek = Math.min(40, Math.max(1, actualWeek));

    const displayedWeek = selectedWeek ?? currentWeek;
    const currentDevelopment = babyDevelopment[displayedWeek];

    const changeWeek = (week) => {
        if (week >= 1 && week <= 40) {
            setSelectedWeek(week);
        }
    };

    const returnToCurrentWeek = () => {
        setSelectedWeek(null);
    };

    return (
        <div className="container py-4">

            {/* HEADER */}
            <div className="mb-4">
                <span className="badge bg-danger-subtle text-danger mb-2">
                    MAMA CARE
                </span>

                <h2 className="fw-bold">
                    My Pregnancy Journey 🤰
                </h2>

                <p className="text-secondary">
                    Follow your pregnancy progress and explore your baby's
                    development week by week.
                </p>
            </div>

            {/* MAIN PROGRESS CARD */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">

                    <div className="row align-items-center">
                        <div className="col-md-7">
                            <p className="text-secondary mb-1">
                                You are currently
                            </p>

                            <h1 className="display-4 fw-bold text-danger">
                                {progress.pregnancy_week}w {progress.pregnancy_day}d
                            </h1>

                            <span className="badge bg-danger-subtle text-danger px-3 py-2">
                                {progress.trimester}
                            </span>
                        </div>

                        <div className="col-md-5 mt-4 mt-md-0 text-md-end">
                            <p className="text-secondary mb-1">
                                Estimated Due Date
                            </p>

                            <h4 className="fw-bold">
                                {formatDate(progress.due_date)}
                            </h4>

                            <p className="text-muted small">
                                {progress.days_remaining > 0
                                    ? `${progress.days_remaining} days remaining`
                                    : "Your estimated due date has arrived or passed"}
                            </p>
                        </div>
                    </div>

                    {/* PROGRESS BAR */}
                    <div className="mt-4">
                        <div className="d-flex justify-content-between mb-2">
                            <span className="fw-semibold">
                                Pregnancy Progress
                            </span>

                            <span className="text-danger fw-bold">
                                {progress.progress_percentage}%
                            </span>
                        </div>

                        <div className="progress rounded-pill" style={{ height: "14px" }}>
                            <div
                                className="progress-bar bg-danger rounded-pill"
                                role="progressbar"
                                aria-valuenow={Math.min(
                                    100,
                                    Math.max(0, progress.progress_percentage)
                                )}
                                aria-valuemin="0"
                                aria-valuemax="100"
                                style={{
                                    width: `${Math.min(
                                        100,
                                        Math.max(0, progress.progress_percentage)
                                    )}%`,
                                }}
                            />
                        </div>
                    </div>

                </div>
            </div>

            {/* INFORMATION CARDS */}
            <div className="row g-4 mb-4">

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4">
                            <div className="fs-1 mb-2">🤰</div>
                            <p className="text-secondary mb-1">Pregnancy Week</p>
                            <h3 className="fw-bold">{progress.pregnancy_week}</h3>
                            <small className="text-muted">Current week</small>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4">
                            <div className="fs-1 mb-2">📅</div>
                            <p className="text-secondary mb-1">Days Remaining</p>
                            <h3 className="fw-bold">
                                {Math.max(0, progress.days_remaining)}
                            </h3>
                            <small className="text-muted">
                                Until estimated due date
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4">
                            <div className="fs-1 mb-2">🌸</div>
                            <p className="text-secondary mb-1">Trimester</p>
                            <h5 className="fw-bold">{progress.trimester}</h5>
                            <small className="text-muted">
                                Your pregnancy stage
                            </small>
                        </div>
                    </div>
                </div>

            </div>

            {/* PREGNANCY DETAILS */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">
                    <h4 className="fw-bold mb-3">Pregnancy Details</h4>

                    <div className="row g-3">
                        <div className="col-md-6">
                            <p className="text-muted mb-1">
                                Last Menstrual Period
                            </p>
                            <h6 className="fw-semibold">
                                {formatDate(pregnancy?.last_menstrual_period)}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <p className="text-muted mb-1">
                                Estimated Due Date
                            </p>
                            <h6 className="fw-semibold">
                                {formatDate(progress.due_date)}
                            </h6>
                        </div>
                    </div>
                </div>
            </div>

            {/* WEEK EXPLORER */}
            <div className="card border-0 shadow-sm rounded-4 mb-4">
                <div className="card-body p-4">

                    <h4 className="fw-bold mb-2">
                        Explore Pregnancy Weeks 📖
                    </h4>

                    <p className="text-secondary">
                        Select a week to discover what happens during that
                        stage of pregnancy.
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-4">
                        {Array.from({ length: 40 }, (_, index) => index + 1).map(
                            (week) => (
                                <button
                                    key={week}
                                    type="button"
                                    onClick={() => changeWeek(week)}
                                    className={`btn btn-sm rounded-pill ${
                                        displayedWeek === week
                                            ? "btn-danger"
                                            : week === currentWeek
                                                ? "btn-outline-danger"
                                                : "btn-outline-secondary"
                                    }`}
                                >
                                    {week}
                                </button>
                            )
                        )}
                    </div>

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h5 className="fw-bold mb-0">
                            Week {displayedWeek}
                        </h5>

                        {selectedWeek !== null && (
                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm rounded-pill"
                                onClick={returnToCurrentWeek}
                            >
                                Return to my current week
                            </button>
                        )}
                    </div>

                    {displayedWeek !== currentWeek && (
                        <div className="alert alert-info py-2">
                            <small>
                                You are exploring another week. Your actual
                                pregnancy progress has not changed.
                            </small>
                        </div>
                    )}

                    {/* BABY DEVELOPMENT */}
                    <div className="bg-light rounded-4 p-4">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="display-4">👶🏽</div>

                            <div>
                                <h5 className="fw-bold mb-1">
                                    {currentDevelopment?.title ||
                                        "Your baby's development"}
                                </h5>

                                <span className="text-danger small fw-semibold">
                                    Pregnancy week {displayedWeek}
                                </span>
                            </div>
                        </div>

                        <p className="text-secondary mb-0">
                            {currentDevelopment?.description ||
                                "Your baby continues to grow and develop. Attend your antenatal appointments for personalised guidance."}
                        </p>
                    </div>

                    <div className="alert alert-light border rounded-3 mt-3 mb-0">
                        <small className="text-secondary">
                            This is general educational information. Every
                            pregnancy is different, and the information does
                            not replace advice from your healthcare provider.
                        </small>
                    </div>

                    {/* WEEK NAVIGATION */}
                    <div className="d-flex justify-content-between mt-4">
                        <button
                            type="button"
                            className="btn btn-outline-secondary rounded-pill"
                            disabled={displayedWeek === 1}
                            onClick={() => changeWeek(displayedWeek - 1)}
                        >
                            ← Previous Week
                        </button>

                        <button
                            type="button"
                            className="btn btn-danger rounded-pill"
                            disabled={displayedWeek === 40}
                            onClick={() => changeWeek(displayedWeek + 1)}
                        >
                            Next Week →
                        </button>
                    </div>

                </div>
            </div>

            {/* CARE REMINDER */}
            <div className="alert alert-danger border-0 rounded-4 p-4">
                <h5 className="fw-bold">❤️ A Little Reminder</h5>

                <p className="mb-0">
                    Attend your antenatal appointments, follow your healthcare
                    provider's guidance and seek urgent medical attention if
                    you experience pregnancy danger signs.
                </p>
            </div>

            {/* FOOTER */}
            <div className="text-center py-3">
                <h5 className="text-danger fw-bold">Mama Care 💗</h5>
                <p className="text-muted small">
                    Caring for mothers, nurturing tomorrow.
                </p>
            </div>

        </div>
    );
}

export default PregnancyTracker;
