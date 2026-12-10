
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

function InfoItem({ label, value }) {
    return (
        <div className="col-md-6 mb-3">
            <p
                style={{
                    color: "#718078",
                    fontSize: "0.9rem",
                    marginBottom: "5px",
                }}
            >
                {label}
            </p>
            <p
                style={{
                    color: "#455B50",
                    fontWeight: "600",
                    marginBottom: "0",
                    overflowWrap: "anywhere",
                }}
            >
                {value || "Not provided"}
            </p>
        </div>
    );
}

function ClinicMotherProfile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [clinicalVisits, setClinicalVisits] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [clinicalVisitsError, setClinicalVisitsError] = useState("");

    const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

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
        const fetchMotherProfile = async () => {
            try {
                const response = await api.get(`carehub/mothers/${id}/`);
                setData(response.data);
            } catch (err) {
                console.error("Error loading mother profile:", err);

                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.message ||
                    "Unable to load this mother's profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMotherProfile();
    }, [id]);

    useEffect(() => {
        const fetchClinicalHistory = async () => {
            try {
                const response = await api.get("clinical/visits/");

                const visits = Array.isArray(response.data)
                    ? response.data
                    : response.data.results || [];

                const motherVisits = visits.filter(
                    (visit) => Number(visit.mother) === Number(id)
                );

                setClinicalVisits(motherVisits);
            } catch (err) {
                console.error("Error loading clinical history:", err);

                setClinicalVisitsError(
                    err.response?.data?.detail ||
                    "Unable to load antenatal clinical history."
                );
            }
        };

        fetchClinicalHistory();
    }, [id]);

    const formatDate = (date) => {
        if (!date) return "Not provided";

        return new Date(`${date}T00:00:00`).toLocaleDateString();
    };

    const formatDateTime = (dateTime) => {
        if (!dateTime) return "Not available";

        return new Date(dateTime).toLocaleString();
    };

    const handleCompleteAppointment = async (appointmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this appointment as completed?"
        );

        if (!confirmed) return;

        setUpdatingAppointmentId(appointmentId);
        setActionMessage("");
        setActionError("");

        try {
            const response = await api.patch(
                `appointments/staff/${appointmentId}/complete/`
            );

            setData((previousData) => ({
                ...previousData,
                appointments: previousData.appointments.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: "completed" }
                        : appointment
                ),
            }));

            setActionMessage(
                response.data.message ||
                "Appointment marked as completed successfully."
            );
        } catch (err) {
            console.error("Error completing appointment:", err);

            setActionError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Unable to complete appointment."
            );
        } finally {
            setUpdatingAppointmentId(null);
        }
    };

    const cardStyle = {
        border: "none",
        borderRadius: "18px",
        boxShadow: "0 3px 14px rgba(69, 91, 80, 0.07)",
        marginBottom: "24px",
    };

    const sectionTitleStyle = {
        color: colors.green,
        fontWeight: "700",
        marginBottom: "20px",
    };

    const labelStyle = {
        color: colors.muted,
        fontSize: "0.9rem",
        marginBottom: "5px",
    };

    const getStatusStyle = (status) => {
        if (status === "completed") {
            return {
                background: colors.sageLight,
                color: "#527C61",
            };
        }

        if (status === "cancelled") {
            return {
                background: colors.pinkLight,
                color: "#B66D75",
            };
        }

        return {
            background: "#FBF3E4",
            color: "#A77A32",
        };
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                ></div>

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading mother's profile...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="container-fluid py-5"
                style={{ background: colors.background, minHeight: "100vh" }}
            >
                <div className="container">
                    <button
                        className="btn rounded-3 mb-3"
                        onClick={() => navigate("/clinic-mothers")}
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                            border: "none",
                        }}
                    >
                        ← Back to Mothers
                    </button>

                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                </div>
            </div>
        );
    }

    if (!data || !data.mother) {
        return (
            <div
                className="container-fluid py-5"
                style={{ background: colors.background, minHeight: "100vh" }}
            >
                <div className="container">
                    <div className="alert alert-warning rounded-4">
                        Mother profile information is unavailable.
                    </div>

                    <button
                        className="btn rounded-3"
                        onClick={() => navigate("/clinic-mothers")}
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                            border: "none",
                        }}
                    >
                        ← Back to Mothers
                    </button>
                </div>
            </div>
        );
    }

    const {
        mother,
        profile,
        pregnancies = [],
        appointments = [],
    } = data;

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* Back button */}
                <button
                    className="btn rounded-3 mb-4 px-3 py-2"
                    onClick={() => navigate("/clinic-mothers")}
                    style={{
                        background: colors.sageLight,
                        color: colors.green,
                        border: "none",
                        fontWeight: "600",
                    }}
                >
                    ← Back to Mothers
                </button>

                {/* Page heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · PATIENT RECORDS
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Mother's Clinic Profile 🤰
                    </h2>

                    <p style={{ color: colors.muted }}>
                        View personal information, pregnancy progress,
                        clinical history and antenatal records.
                    </p>
                </div>

                {/* Action messages */}
                {actionMessage && (
                    <div
                        className="alert border-0 rounded-4"
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                        }}
                    >
                        {actionMessage}
                    </div>
                )}

                {actionError && (
                    <div className="alert alert-danger rounded-4">
                        {actionError}
                    </div>
                )}

                {/* Mother profile summary */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex flex-column flex-md-row align-items-md-center gap-3">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "85px",
                                    height: "85px",
                                    background: "#FFFFFF",
                                    color: colors.green,
                                    fontSize: "2.3rem",
                                    flexShrink: 0,
                                }}
                            >
                                🤰
                            </div>

                            <div>
                                <p
                                    className="mb-1 small fw-semibold"
                                    style={{ color: colors.muted }}
                                >
                                    MOTHER'S PROFILE
                                </p>

                                <h3
                                    className="fw-bold mb-2"
                                    style={{ color: colors.green }}
                                >
                                    {profile?.full_name || mother.username}
                                </h3>

                                <div className="d-flex flex-wrap gap-3">
                                    <span
                                        className="small"
                                        style={{ color: colors.muted }}
                                    >
                                        Patient ID: {mother.id}
                                    </span>

                                    <span
                                        className="small"
                                        style={{ color: colors.muted }}
                                    >
                                        Username: {mother.username}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal information */}
                <div className="card mb-4" style={cardStyle}>
                    <div className="card-body p-4">
                        <h5 style={sectionTitleStyle}>
                            Personal Information
                        </h5>

                        <div className="row">
                            <InfoItem
                                label="Full Name"
                                value={profile?.full_name || mother.username}
                            />

                            <InfoItem
                                label="Username"
                                value={mother.username}
                            />

                            <InfoItem
                                label="Email Address"
                                value={mother.email}
                            />

                            <InfoItem
                                label="Phone Number"
                                value={mother.phone_number}
                            />

                            <InfoItem
                                label="Date of Birth"
                                value={formatDate(profile?.date_of_birth)}
                            />

                            <InfoItem
                                label="County"
                                value={profile?.county}
                            />

                            <InfoItem
                                label="Town"
                                value={profile?.town}
                            />
                        </div>
                    </div>
                </div>

                {/* Emergency contact */}
                <div className="card mb-4" style={cardStyle}>
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.pinkLight,
                                    fontSize: "1.5rem",
                                }}
                            >
                                📞
                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Emergency Contact
                            </h5>
                        </div>

                        <div className="row">
                            <InfoItem
                                label="Contact Name"
                                value={profile?.emergency_contact_name}
                            />

                            <InfoItem
                                label="Contact Phone"
                                value={profile?.emergency_contact_phone}
                            />
                        </div>
                    </div>
                </div>

                {/* Pregnancy progress */}
                <div className="card mb-4" style={cardStyle}>
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.pinkLight,
                                    fontSize: "1.5rem",
                                }}
                            >
                                🤰
                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Pregnancy Progress
                            </h5>
                        </div>

                        {pregnancies.length === 0 ? (
                            <p style={{ color: colors.muted }}>
                                No pregnancy records available.
                            </p>
                        ) : (
                            pregnancies.map((pregnancy) => {
                                const progress = pregnancy.progress || {};

                                const percentage = Math.min(
                                    Math.max(
                                        Number(progress.progress_percentage) || 0,
                                        0
                                    ),
                                    100
                                );

                                return (
                                    <div
                                        key={pregnancy.id}
                                        className="rounded-4 p-3 p-md-4 mb-3"
                                        style={{
                                            background: colors.background,
                                            border: "1px solid #E8EDE8",
                                        }}
                                    >
                                        <div className="row g-3 mb-4">
                                            <div className="col-sm-6">
                                                <p style={labelStyle}>
                                                    Pregnancy Week
                                                </p>

                                                <h3
                                                    className="fw-bold"
                                                    style={{ color: colors.green }}
                                                >
                                                    {progress.pregnancy_week !== undefined
                                                        ? `${progress.pregnancy_week} Weeks`
                                                        : "Not available"}
                                                </h3>
                                            </div>

                                            <div className="col-sm-6">
                                                <p style={labelStyle}>
                                                    Additional Days
                                                </p>

                                                <h4
                                                    className="fw-bold"
                                                    style={{ color: colors.green }}
                                                >
                                                    {progress.pregnancy_day !== undefined
                                                        ? `${progress.pregnancy_day} Days`
                                                        : "Not available"}
                                                </h4>
                                            </div>

                                            <div className="col-sm-6">
                                                <p style={labelStyle}>
                                                    Current Trimester
                                                </p>

                                                <h5
                                                    className="fw-bold"
                                                    style={{ color: colors.green }}
                                                >
                                                    {progress.trimester || "Not available"}
                                                </h5>
                                            </div>

                                            <div className="col-sm-6">
                                                <p style={labelStyle}>
                                                    Estimated Due Date
                                                </p>

                                                <h5
                                                    className="fw-bold"
                                                    style={{ color: colors.green }}
                                                >
                                                    {formatDate(
                                                        pregnancy.due_date ||
                                                        progress.due_date
                                                    )}
                                                </h5>
                                            </div>
                                        </div>

                                        {/* Progress bar */}
                                        <div className="mb-4">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <strong style={{ color: colors.green }}>
                                                    Pregnancy Progress
                                                </strong>

                                                <strong style={{ color: colors.pink }}>
                                                    {progress.progress_percentage !== undefined
                                                        ? `${progress.progress_percentage}%`
                                                        : "Not available"}
                                                </strong>
                                            </div>

                                            <div
                                                className="progress"
                                                style={{
                                                    height: "14px",
                                                    borderRadius: "20px",
                                                    background: colors.pinkLight,
                                                }}
                                            >
                                                <div
                                                    className="progress-bar"
                                                    role="progressbar"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        background: colors.sage,
                                                        borderRadius: "20px",
                                                    }}
                                                    aria-valuenow={percentage}
                                                    aria-valuemin="0"
                                                    aria-valuemax="100"
                                                />
                                            </div>
                                        </div>

                                        {/* Days remaining */}
                                        <div
                                            className="rounded-3 p-3 mb-3"
                                            style={{
                                                background: colors.sageLight,
                                                color: colors.green,
                                            }}
                                        >
                                            <strong>
                                                {progress.days_remaining > 0
                                                    ? `${progress.days_remaining} days remaining until estimated due date.`
                                                    : progress.days_remaining === 0
                                                    ? "Estimated due date is today."
                                                    : progress.days_remaining < 0
                                                    ? "Estimated due date has passed."
                                                    : "Due date information unavailable."}
                                            </strong>
                                        </div>

                                        <hr style={{ borderColor: "#E5EAE5" }} />

                                        <p className="mb-0" style={{ color: colors.muted }}>
                                            <strong style={{ color: colors.green }}>
                                                Last Menstrual Period:
                                            </strong>{" "}
                                            {formatDate(pregnancy.last_menstrual_period)}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Clinical history */}
                <div className="card mb-4" style={cardStyle}>
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.sageLight,
                                    fontSize: "1.5rem",
                                }}
                            >
                                🩺
                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Clinical History
                            </h5>
                        </div>

                        {clinicalVisitsError && (
                            <div className="alert alert-danger rounded-4">
                                {clinicalVisitsError}
                            </div>
                        )}

                        {!clinicalVisitsError && clinicalVisits.length === 0 && (
                            <p style={{ color: colors.muted }}>
                                No antenatal clinical visits recorded for this mother yet.
                            </p>
                        )}

                        {clinicalVisits.map((visit) => (
                            <div
                                key={visit.id}
                                className="rounded-4 p-3 p-md-4 mb-3"
                                style={{
                                    background: colors.background,
                                    border: "1px solid #E8EDE8",
                                }}
                            >
                                <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
                                    <h6
                                        className="fw-bold mb-0"
                                        style={{ color: colors.green }}
                                    >
                                        Antenatal Visit
                                    </h6>

                                    <span
                                        className="badge rounded-pill px-3 py-2"
                                        style={{
                                            background: colors.sageLight,
                                            color: colors.green,
                                        }}
                                    >
                                        {formatDate(visit.visit_date)}
                                    </span>
                                </div>

                                <div className="row g-3">
                                    <InfoItem
                                        label="Gestational Age"
                                        value={
                                            visit.gestational_age_weeks != null
                                                ? `${visit.gestational_age_weeks} weeks ${visit.gestational_age_days ?? 0} days`
                                                : "Not recorded"
                                        }
                                    />

                                    <InfoItem
                                        label="Blood Pressure"
                                        value={visit.blood_pressure}
                                    />

                                    <InfoItem
                                        label="Weight"
                                        value={
                                            visit.weight_kg
                                                ? `${visit.weight_kg} kg`
                                                : "Not recorded"
                                        }
                                    />

                                    <InfoItem
                                        label="Fetal Heartbeat"
                                        value={visit.fetal_heartbeat}
                                    />

                                    <InfoItem
                                        label="Fundal Height"
                                        value={
                                            visit.fundal_height_cm
                                                ? `${visit.fundal_height_cm} cm`
                                                : "Not recorded"
                                        }
                                    />

                                    <InfoItem
                                        label="Next Visit"
                                        value={formatDate(visit.next_visit_date)}
                                    />

                                    <InfoItem
                                        label="Symptoms"
                                        value={visit.symptoms || "None recorded"}
                                    />

                                    <InfoItem
                                        label="Clinical Observations"
                                        value={
                                            visit.clinical_observations || "None recorded"
                                        }
                                    />

                                    <InfoItem
                                        label="Test Results"
                                        value={visit.test_results || "None recorded"}
                                    />

                                    <InfoItem
                                        label="Treatment Plan"
                                        value={visit.treatment_plan || "None recorded"}
                                    />
                                </div>

                                {/* Audit information */}
                                <div
                                    className="rounded-3 p-3 mt-2"
                                    style={{ background: colors.lavenderLight }}
                                >
                                    <h6
                                        className="fw-bold mb-3"
                                        style={{ color: colors.green }}
                                    >
                                        Record Audit Information
                                    </h6>

                                    <div className="row">
                                        <InfoItem
                                            label="Created By"
                                            value={visit.created_by_name || "Not available"}
                                        />

                                        <InfoItem
                                            label="Date Created"
                                            value={formatDateTime(visit.created_at)}
                                        />

                                        <InfoItem
                                            label="Last Updated By"
                                            value={visit.updated_by_name || "Not available"}
                                        />

                                        <InfoItem
                                            label="Last Updated"
                                            value={formatDateTime(visit.updated_at)}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Antenatal appointments */}
                <div className="card mb-4" style={cardStyle}>
                    <div className="card-body p-3 p-md-4">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: colors.pinkLight,
                                    fontSize: "1.5rem",
                                }}
                            >
                                📅
                            </div>

                            <h5
                                className="fw-bold mb-0"
                                style={{ color: colors.green }}
                            >
                                Antenatal Appointments
                            </h5>
                        </div>

                        {appointments.length === 0 ? (
                            <p style={{ color: colors.muted }}>
                                No appointments available.
                            </p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead
                                        style={{
                                            background: colors.sageLight,
                                            color: colors.green,
                                        }}
                                    >
                                        <tr>
                                            <th className="py-3">Date</th>
                                            <th className="py-3">Time</th>
                                            <th className="py-3">Status</th>
                                            <th className="py-3">Notes</th>
                                            <th className="py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {appointments.map((appointment) => (
                                            <tr key={appointment.id}>
                                                <td>
                                                    {formatDate(appointment.appointment_date)}
                                                </td>

                                                <td>
                                                    {appointment.appointment_time || "Not set"}
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={getStatusStyle(appointment.status)}
                                                    >
                                                        {appointment.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    {appointment.notes || "No notes"}
                                                </td>

                                                <td>
                                                    {appointment.status === "scheduled" && (
                                                        <button
                                                            className="btn btn-sm rounded-3"
                                                            disabled={
                                                                updatingAppointmentId === appointment.id
                                                            }
                                                            onClick={() =>
                                                                handleCompleteAppointment(appointment.id)
                                                            }
                                                            style={{
                                                                background: colors.sageLight,
                                                                color: colors.green,
                                                                border: "none",
                                                                fontWeight: "600",
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            {updatingAppointmentId === appointment.id
                                                                ? "Updating..."
                                                                : "Mark Completed"}
                                                        </button>
                                                    )}

                                                    {appointment.status === "completed" && (
                                                        <span
                                                            className="fw-semibold"
                                                            style={{ color: colors.green }}
                                                        >
                                                            ✓ Completed
                                                        </span>
                                                    )}

                                                    {appointment.status === "cancelled" && (
                                                        <span
                                                            className="fw-semibold"
                                                            style={{ color: "#B66D75" }}
                                                        >
                                                            Cancelled
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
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

export default ClinicMotherProfile;
