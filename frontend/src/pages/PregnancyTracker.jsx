
import { useEffect, useState } from "react";
import api from "../api/axios";
import babyDevelopment from "../data/babyDevelopment";
import { pregnancyPhoto } from "../data/siteImages";

function PregnancyTracker() {
    const [progress, setProgress] = useState(null);
    const [pregnancy, setPregnancy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedWeek, setSelectedWeek] = useState(null);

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

    useEffect(() => {
        const fetchPregnancyData = async () => {
            try {
                const [progressResponse, pregnancyResponse] =
                    await Promise.all([
                        api.get("pregnancy/progress/"),
                        api.get("pregnancy/"),
                    ]);

                setProgress(progressResponse.data);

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
                    setError(
                        "No pregnancy record found. Please register your pregnancy."
                    );
                } else {
                    setError(
                        err.response?.data?.message ||
                        err.response?.data?.detail ||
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
            <div
                className="container py-5 text-center"
                style={{ background: colors.background }}
            >
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                ></div>

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading your pregnancy journey...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div
                style={{
                    background: colors.background,
                    minHeight: "100vh",
                }}
            >
                <div className="container py-5">
                    <div
                        className="card border-0 shadow-sm rounded-4 p-4"
                        style={{ background: colors.pinkLight }}
                    >
                        <div style={{ fontSize: "2.5rem" }}></div>

                        <h5
                            className="fw-bold mt-2"
                            style={{ color: colors.green }}
                        >
                            Pregnancy Information
                        </h5>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            {error}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (!progress) return null;

    const actualWeek = Number(progress.pregnancy_week);
    const currentWeek = Math.min(
        40,
        Math.max(1, Number.isFinite(actualWeek) ? actualWeek : 1)
    );

    const displayedWeek = selectedWeek ?? currentWeek;
    const currentDevelopment = babyDevelopment[displayedWeek];

    const percentage = Math.min(
        100,
        Math.max(0, Number(progress.progress_percentage) || 0)
    );

    const daysRemaining = Number(progress.days_remaining);

    const changeWeek = (week) => {
        if (week >= 1 && week <= 40) {
            setSelectedWeek(week);
        }
    };

    const returnToCurrentWeek = () => {
        setSelectedWeek(null);
    };

    const summaryCards = [
        {
            title: "Pregnancy Week",
            value: `${progress.pregnancy_week}`,
            subtitle: "Your current week",
            icon: "",
            background: colors.sageLight,
        },
        {
            title: "Days Remaining",
            value: Number.isFinite(daysRemaining)
                ? Math.max(0, daysRemaining)
                : "—",
            subtitle: "Until estimated due date",
            icon: "",
            background: colors.pinkLight,
        },
        {
            title: "Trimester",
            value: progress.trimester,
            subtitle: "Your pregnancy stage",
            icon: "",
            background: colors.lavenderLight,
        },
    ];

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* Page heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · YOUR MATERNAL HEALTH
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        My Pregnancy Journey
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Follow your pregnancy progress and explore your baby's
                        development week by week.
                    </p>
                </div>

                <img
                    className="mc-photo-banner mb-4"
                    src={pregnancyPhoto}
                    alt="An expectant mother holding her belly"
                />

                {/* Main pregnancy progress */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="row align-items-center">
                            <div className="col-md-7">
                                <p
                                    className="mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    You are currently
                                </p>

                                <h1
                                    className="display-4 fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
                                    {progress.pregnancy_week}w{" "}
                                    {progress.pregnancy_day}d
                                </h1>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        background: "#FFFFFF",
                                        color: colors.green,
                                    }}
                                >
                                    {progress.trimester}
                                </span>
                            </div>

                            <div className="col-md-5 mt-4 mt-md-0 text-md-end">
                                <div
                                    className="rounded-4 p-3"
                                    style={{ background: "#FFFFFF" }}
                                >
                                    <p
                                        className="mb-1 small"
                                        style={{ color: colors.muted }}
                                    >
                                        ESTIMATED DUE DATE
                                    </p>

                                    <h4
                                        className="fw-bold"
                                        style={{ color: colors.green }}
                                    >
                                        {formatDate(progress.due_date)}
                                    </h4>

                                    <p
                                        className="small mb-0"
                                        style={{ color: colors.muted }}
                                    >
                                        {daysRemaining > 0
                                            ? `${daysRemaining} days remaining`
                                            : daysRemaining === 0
                                            ? "Your estimated due date is today"
                                            : "Your estimated due date has passed"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span
                                    className="fw-semibold"
                                    style={{ color: colors.green }}
                                >
                                    Pregnancy Progress
                                </span>

                                <span
                                    className="fw-bold"
                                    style={{ color: colors.pink }}
                                >
                                    {progress.progress_percentage}%
                                </span>
                            </div>

                            <div
                                className="progress rounded-pill"
                                style={{
                                    height: "15px",
                                    background: "#FFFFFF",
                                }}
                            >
                                <div
                                    className="progress-bar rounded-pill"
                                    role="progressbar"
                                    style={{
                                        width: `${percentage}%`,
                                        background: colors.pink,
                                    }}
                                    aria-valuenow={percentage}
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Summary cards */}
                <div className="row g-3 mb-4">
                    {summaryCards.map((item) => (
                        <div className="col-md-4" key={item.title}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start gap-2">
                                        <div>
                                            <p
                                                className="mb-2"
                                                style={{ color: colors.muted }}
                                            >
                                                {item.title}
                                            </p>

                                            <h4
                                                className="fw-bold mb-1"
                                                style={{ color: colors.green }}
                                            >
                                                {item.value}
                                            </h4>

                                            <small style={{ color: colors.muted }}>
                                                {item.subtitle}
                                            </small>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "52px",
                                                height: "52px",
                                                background: item.background,
                                                fontSize: "1.6rem",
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

                {/* Pregnancy details */}
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-4">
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

                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Pregnancy Details
                            </h5>
                        </div>

                        <div className="row g-4">
                            <div className="col-md-6">
                                <p
                                    className="small mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    Last Menstrual Period
                                </p>

                                <h6
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    {formatDate(pregnancy?.last_menstrual_period)}
                                </h6>
                            </div>

                            <div className="col-md-6">
                                <p
                                    className="small mb-1"
                                    style={{ color: colors.muted }}
                                >
                                    Estimated Due Date
                                </p>

                                <h6
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    {formatDate(progress.due_date)}
                                </h6>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Week explorer */}
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-3 p-md-4">

                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.pinkLight,
                                    fontSize: "1.5rem",
                                }}
                            >

                            </div>

                            <div>
                                <h5
                                    className="fw-bold mb-1"
                                    style={{ color: colors.green }}
                                >
                                    Explore Pregnancy Weeks
                                </h5>

                                <small style={{ color: colors.muted }}>
                                    Discover your baby's development week by week.
                                </small>
                            </div>
                        </div>

                        <p style={{ color: colors.muted }}>
                            Select any week to explore what happens during
                            that stage of pregnancy.
                        </p>

                        {/* Week buttons */}
                        <div
                            className="d-flex flex-wrap gap-2 mb-4"
                            style={{ maxWidth: "100%" }}
                        >
                            {Array.from(
                                { length: 40 },
                                (_, index) => index + 1
                            ).map((week) => (
                                <button
                                    key={week}
                                    type="button"
                                    onClick={() => changeWeek(week)}
                                    className="btn btn-sm rounded-pill"
                                    style={{
                                        minWidth: "38px",
                                        background:
                                            displayedWeek === week
                                                ? colors.green
                                                : week === currentWeek
                                                ? colors.pinkLight
                                                : "#FFFFFF",
                                        color:
                                            displayedWeek === week
                                                ? "#FFFFFF"
                                                : week === currentWeek
                                                ? "#A65F79"
                                                : colors.green,
                                        border:
                                            displayedWeek === week
                                                ? `1px solid ${colors.green}`
                                                : `1px solid ${colors.sageLight}`,
                                        fontWeight:
                                            displayedWeek === week ||
                                            week === currentWeek
                                                ? "700"
                                                : "500",
                                    }}
                                >
                                    {week}
                                </button>
                            ))}
                        </div>

                        {/* Selected week heading */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Week {displayedWeek}
                            </h5>

                            {selectedWeek !== null && (
                                <button
                                    type="button"
                                    className="btn btn-sm rounded-pill"
                                    onClick={returnToCurrentWeek}
                                    style={{
                                        background: colors.pinkLight,
                                        color: "#A65F79",
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    Return to My Current Week
                                </button>
                            )}
                        </div>

                        {displayedWeek !== currentWeek && (
                            <div
                                className="rounded-3 p-3 mb-3"
                                style={{
                                    background: colors.lavenderLight,
                                    color: colors.green,
                                }}
                            >
                                <small>
                                    You are exploring another week. Your actual
                                    pregnancy progress has not changed.
                                </small>
                            </div>
                        )}

                        {/* Baby development */}
                        <div
                            className="rounded-4 p-4"
                            style={{ background: colors.sageLight }}
                        >
                            <div className="d-flex align-items-center gap-3 mb-3">
                                <div
                                    className="rounded-4 d-flex align-items-center justify-content-center"
                                    style={{
                                        width: "65px",
                                        height: "65px",
                                        background: "#FFFFFF",
                                        fontSize: "2.3rem",
                                        flexShrink: 0,
                                    }}
                                >

                                </div>

                                <div>
                                    <h5
                                        className="fw-bold mb-1"
                                        style={{ color: colors.green }}
                                    >
                                        {currentDevelopment?.title ||
                                            "Your baby's development"}
                                    </h5>

                                    <span
                                        className="small fw-semibold"
                                        style={{ color: colors.pink }}
                                    >
                                        Pregnancy Week {displayedWeek}
                                    </span>
                                </div>
                            </div>

                            <p
                                className="mb-0"
                                style={{ color: colors.muted }}
                            >
                                {currentDevelopment?.description ||
                                    "Your baby continues to grow and develop. Attend your antenatal appointments for personalised guidance."}
                            </p>
                        </div>

                        <div
                            className="rounded-3 p-3 mt-3"
                            style={{
                                background: colors.lavenderLight,
                                color: colors.green,
                            }}
                        >
                            <small>
                                This is general educational information.
                                Every pregnancy is different, and this
                                information does not replace advice from
                                your healthcare provider.
                            </small>
                        </div>

                        {/* Week navigation */}
                        <div className="d-flex justify-content-between gap-2 mt-4">
                            <button
                                type="button"
                                className="btn rounded-pill px-3"
                                disabled={displayedWeek === 1}
                                onClick={() => changeWeek(displayedWeek - 1)}
                                style={{
                                    background: colors.sageLight,
                                    color: colors.green,
                                    border: "none",
                                }}
                            >
                                ← Previous Week
                            </button>

                            <button
                                type="button"
                                className="btn rounded-pill px-3"
                                disabled={displayedWeek === 40}
                                onClick={() => changeWeek(displayedWeek + 1)}
                                style={{
                                    background: colors.green,
                                    color: "#FFFFFF",
                                    border: "none",
                                }}
                            >
                                Next Week →
                            </button>
                        </div>
                    </div>
                </div>

                {/* Care reminder */}
                <div
                    className="card border-0 rounded-4 mb-4"
                    style={{ background: colors.pinkLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <span style={{ fontSize: "1.8rem" }}></span>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                A Little Reminder
                            </h5>
                        </div>

                        <p
                            className="mb-0"
                            style={{ color: colors.muted }}
                        >
                            Attend your antenatal appointments, follow your
                            healthcare provider's guidance and seek urgent
                            medical attention if you experience pregnancy
                            danger signs.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center py-3">
                    <h5
                        className="fw-bold"
                        style={{ color: colors.green }}
                    >
                        Mama Care
                    </h5>

                    <p
                        className="small"
                        style={{ color: colors.muted }}
                    >
                        Caring for mothers, nurturing tomorrow.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default PregnancyTracker;
