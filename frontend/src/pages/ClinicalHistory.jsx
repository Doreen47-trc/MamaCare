
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function ClinicalHistory() {
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("all");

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

    const fetchClinicalHistory = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get("clinical/my-visits/");

            const records = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setVisits(records);
        } catch (err) {
            console.error("Clinical history error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your clinical history. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchClinicalHistory();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    const formatDate = (date) => {
        if (!date) return "Not recorded";

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatDateTime = (dateTime) => {
        if (!dateTime) return "Not recorded";

        const parsedDate = new Date(dateTime);

        if (Number.isNaN(parsedDate.getTime())) return dateTime;

        return parsedDate.toLocaleString("en-KE", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    const sortedVisits = [...visits].sort((a, b) => {
        return new Date(b.visit_date || 0) - new Date(a.visit_date || 0);
    });

    const filteredVisits = sortedVisits.filter((visit) => {
        const search = searchTerm.toLowerCase().trim();

        const searchableText = [
            visit.visit_date,
            visit.healthcare_staff_name,
            visit.symptoms,
            visit.clinical_observations,
            visit.test_results,
            visit.treatment_plan,
            visit.blood_pressure,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesFilter =
            filter === "all" ||
            (filter === "followup" && Boolean(visit.next_visit_date));

        return matchesSearch && matchesFilter;
    });

    const Detail = ({ label, value }) => (
        <div className="mb-3">
            <p className="small mb-1" style={{ color: colors.muted }}>
                {label}
            </p>

            <p
                className="fw-semibold mb-0"
                style={{
                    color: colors.green,
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-wrap",
                }}
            >
                {value || "Not recorded"}
            </p>
        </div>
    );

    const Section = ({ title, icon, children, background }) => (
        <div
            className="rounded-4 p-3 p-md-4 mb-4"
            style={{
                background: background || colors.background,
                border: "1px solid #E8EDE8",
            }}
        >
            <div className="d-flex align-items-center gap-2 mb-3">
                <span style={{ fontSize: "1.3rem" }}>{icon}</span>

                <h6 className="fw-bold mb-0" style={{ color: colors.green }}>
                    {title}
                </h6>
            </div>

            {children}
        </div>
    );

    return (
        <div style={{ background: colors.background, minHeight: "100vh" }}>
            <div className="container py-4 py-md-5">

                {/* Header */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
                        <p className="fw-semibold mb-1" style={{ color: colors.pink }}>
                            MAMA CARE · YOUR HEALTH RECORDS
                        </p>

                        <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
                            My Clinical History 🩺
                        </h2>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            Keep track of your antenatal visits, health measurements,
                            test results and treatment plans.
                        </p>
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                        <button
                            className="btn rounded-3 px-3 py-2"
                            onClick={() => fetchClinicalHistory(true)}
                            disabled={refreshing || loading}
                            style={{
                                background: colors.sageLight,
                                color: colors.green,
                                fontWeight: "600",
                                border: "none",
                            }}
                        >
                            {refreshing ? "Refreshing..." : "↻ Refresh"}
                        </button>

                        <Link
                            to="/mother-dashboard"
                            className="btn rounded-3 px-3 py-2 text-decoration-none"
                            style={{
                                background: colors.green,
                                color: "#FFFFFF",
                                fontWeight: "600",
                            }}
                        >
                            ← Back to Home
                        </Link>
                    </div>
                </div>

                {/* Introduction */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-4 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "60px",
                                    height: "60px",
                                    background: "#FFFFFF",
                                    fontSize: "1.9rem",
                                    flexShrink: 0,
                                }}
                            >
                                📋
                            </div>

                            <div>
                                <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                                    Your Antenatal Health Records
                                </h5>

                                <p className="small mb-0" style={{ color: colors.muted }}>
                                    Your healthcare team records information from your
                                    clinic visits here. You can review your records at any time.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: colors.sage }}
                            role="status"
                        />

                        <p className="mt-3" style={{ color: colors.muted }}>
                            Loading your clinical history...
                        </p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div
                        className="alert rounded-4 border-0"
                        style={{
                            background: colors.pinkLight,
                            color: colors.green,
                        }}
                    >
                        <p className="mb-3">{error}</p>

                        <button
                            className="btn rounded-3 px-3"
                            onClick={() => fetchClinicalHistory()}
                            style={{
                                background: colors.green,
                                color: "#FFFFFF",
                                border: "none",
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        {/* Summary */}
                        <div className="row g-3 mb-4">
                            <div className="col-md-6">
                                <div className="card border-0 shadow-sm rounded-4 h-100">
                                    <div className="card-body p-4 d-flex justify-content-between align-items-center">
                                        <div>
                                            <p className="mb-2" style={{ color: colors.muted }}>
                                                Total Antenatal Visits
                                            </p>

                                            <h3 className="fw-bold mb-0" style={{ color: colors.green }}>
                                                {visits.length}
                                            </h3>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "55px",
                                                height: "55px",
                                                background: colors.pinkLight,
                                                fontSize: "1.7rem",
                                            }}
                                        >
                                            🩺
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="card border-0 shadow-sm rounded-4 h-100">
                                    <div className="card-body p-4 d-flex justify-content-between align-items-center">
                                        <div>
                                            <p className="mb-2" style={{ color: colors.muted }}>
                                                Most Recent Visit
                                            </p>

                                            <h6 className="fw-bold mb-0" style={{ color: colors.green }}>
                                                {formatDate(sortedVisits[0]?.visit_date)}
                                            </h6>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "55px",
                                                height: "55px",
                                                background: colors.lavenderLight,
                                                fontSize: "1.7rem",
                                            }}
                                        >
                                            📅
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search and filters */}
                        {visits.length > 0 && (
                            <div className="card border-0 shadow-sm rounded-4 mb-4">
                                <div className="card-body p-3 p-md-4">
                                    <h5 className="fw-bold mb-3" style={{ color: colors.green }}>
                                        Find a Clinical Record
                                    </h5>

                                    <input
                                        type="text"
                                        className="form-control rounded-3 mb-3"
                                        placeholder="Search symptoms, notes, clinician or date..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ padding: "12px" }}
                                    />

                                    <div className="d-flex flex-wrap gap-2">
                                        <button
                                            className="btn rounded-pill px-3"
                                            onClick={() => setFilter("all")}
                                            style={{
                                                background: filter === "all" ? colors.green : colors.sageLight,
                                                color: filter === "all" ? "#FFFFFF" : colors.green,
                                                border: "none",
                                            }}
                                        >
                                            All Visits
                                        </button>

                                        <button
                                            className="btn rounded-pill px-3"
                                            onClick={() => setFilter("followup")}
                                            style={{
                                                background: filter === "followup" ? colors.green : colors.sageLight,
                                                color: filter === "followup" ? "#FFFFFF" : colors.green,
                                                border: "none",
                                            }}
                                        >
                                            Has Follow-up
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Visit heading */}
                        {visits.length > 0 && (
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div>
                                    <h4 className="fw-bold mb-1" style={{ color: colors.green }}>
                                        Your Antenatal Visits
                                    </h4>

                                    <p className="small mb-0" style={{ color: colors.muted }}>
                                        Review the clinical information recorded during your appointments.
                                    </p>
                                </div>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        background: colors.pinkLight,
                                        color: "#A65F79",
                                    }}
                                >
                                    {filteredVisits.length} of {visits.length} Visits
                                </span>
                            </div>
                        )}

                        {/* No records */}
                        {visits.length === 0 && (
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-body text-center py-5">
                                    <div style={{ fontSize: "3.5rem" }}>🩺</div>

                                    <h4 className="fw-bold mt-3" style={{ color: colors.green }}>
                                        No Clinical Records Yet
                                    </h4>

                                    <p className="mb-0" style={{ color: colors.muted }}>
                                        Your antenatal visit records will appear here once
                                        your healthcare provider records them.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* No search results */}
                        {visits.length > 0 && filteredVisits.length === 0 && (
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-body text-center py-5">
                                    <div style={{ fontSize: "3rem" }}>🔎</div>

                                    <h5 className="fw-bold mt-3" style={{ color: colors.green }}>
                                        No Matching Records
                                    </h5>

                                    <p style={{ color: colors.muted }}>
                                        Try another search term or change your filter.
                                    </p>

                                    <button
                                        className="btn rounded-3 px-4"
                                        onClick={() => {
                                            setSearchTerm("");
                                            setFilter("all");
                                        }}
                                        style={{
                                            background: colors.green,
                                            color: "#FFFFFF",
                                        }}
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Clinical records */}
                        <div className="d-flex flex-column gap-4">
                            {filteredVisits.map((visit) => (
                                <div
                                    className="card border-0 shadow-sm rounded-4"
                                    key={visit.id}
                                >
                                    <div className="card-body p-3 p-md-4">

                                        {/* Visit heading */}
                                        <div
                                            className="d-flex flex-wrap justify-content-between align-items-center gap-2 rounded-4 p-3 mb-4"
                                            style={{ background: colors.sageLight }}
                                        >
                                            <div>
                                                <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                                                    Antenatal Visit 🩺
                                                </h5>

                                                <span className="small" style={{ color: colors.muted }}>
                                                    {formatDate(visit.visit_date)}
                                                </span>
                                            </div>

                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    background: "#FFFFFF",
                                                    color: colors.green,
                                                }}
                                            >
                                                Record #{visit.id}
                                            </span>
                                        </div>

                                        {/* Measurements */}
                                        <Section title="Health Measurements" icon="❤️" background="#FFFFFF">
                                            <div className="row">
                                                <div className="col-md-4 col-sm-6">
                                                    <Detail
                                                        label="Gestational Age"
                                                        value={
                                                            visit.gestational_age_weeks != null
                                                                ? `${visit.gestational_age_weeks} weeks ${visit.gestational_age_days ?? 0} days`
                                                                : null
                                                        }
                                                    />
                                                </div>

                                                <div className="col-md-4 col-sm-6">
                                                    <Detail label="Blood Pressure" value={visit.blood_pressure} />
                                                </div>

                                                <div className="col-md-4 col-sm-6">
                                                    <Detail
                                                        label="Weight"
                                                        value={visit.weight_kg != null ? `${visit.weight_kg} kg` : null}
                                                    />
                                                </div>

                                                <div className="col-md-4 col-sm-6">
                                                    <Detail label="Fetal Heartbeat" value={visit.fetal_heartbeat} />
                                                </div>

                                                <div className="col-md-4 col-sm-6">
                                                    <Detail
                                                        label="Fundal Height"
                                                        value={
                                                            visit.fundal_height_cm != null
                                                                ? `${visit.fundal_height_cm} cm`
                                                                : null
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </Section>

                                        {/* Clinical notes */}
                                        <Section title="Clinical Notes" icon="📝" background={colors.pinkLight}>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <Detail label="Symptoms" value={visit.symptoms} />
                                                </div>

                                                <div className="col-md-6">
                                                    <Detail
                                                        label="Clinical Observations"
                                                        value={visit.clinical_observations}
                                                    />
                                                </div>
                                            </div>
                                        </Section>

                                        {/* Tests and treatment */}
                                        <Section title="Tests and Treatment" icon="💊" background={colors.lavenderLight}>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <Detail label="Test Results" value={visit.test_results} />
                                                </div>

                                                <div className="col-md-6">
                                                    <Detail label="Treatment Plan" value={visit.treatment_plan} />
                                                </div>
                                            </div>
                                        </Section>

                                        {/* Follow-up */}
                                        <Section title="Follow-up Information" icon="📅" background={colors.sageLight}>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <Detail
                                                        label="Next Clinic Visit"
                                                        value={formatDate(visit.next_visit_date)}
                                                    />
                                                </div>

                                                <div className="col-md-6">
                                                    <Detail
                                                        label="Recorded By"
                                                        value={visit.healthcare_staff_name}
                                                    />
                                                </div>

                                                <div className="col-md-6">
                                                    <Detail
                                                        label="Record Created"
                                                        value={formatDateTime(visit.created_at)}
                                                    />
                                                </div>
                                            </div>
                                        </Section>

                                        <p className="small mb-0" style={{ color: colors.muted }}>
                                            🔒 This is a clinical record maintained by your healthcare team.
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* Footer */}
                <div className="text-center mt-5 py-3">
                    <h5 className="fw-bold" style={{ color: colors.green }}>
                        Mama Care 💚
                    </h5>

                    <p className="small mb-0" style={{ color: colors.muted }}>
                        Caring for mothers, nurturing tomorrow.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ClinicalHistory;
