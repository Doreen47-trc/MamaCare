
import { useEffect, useState } from "react";
import api from "../api/axios";

function ClinicAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [filter, setFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");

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

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const fetchAppointments = async () => {
        try {
            setError("");

            const response = await api.get("appointments/staff/");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setAppointments(data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load clinic appointments."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchAppointments();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        setMessage("");
        fetchAppointments();
    };

    const handleComplete = async (appointmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to mark this appointment as completed?"
        );

        if (!confirmed) return;

        try {
            setUpdatingId(appointmentId);
            setMessage("");
            setError("");

            await api.patch(
                `appointments/staff/${appointmentId}/complete/`
            );

            setAppointments((previous) =>
                previous.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: "completed" }
                        : appointment
                )
            );

            setMessage("Appointment marked as completed successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to update appointment."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const counts = {
        all: appointments.length,
        today: appointments.filter(
            (a) => a.appointment_date === todayString
        ).length,
        scheduled: appointments.filter(
            (a) => a.status === "scheduled"
        ).length,
        completed: appointments.filter(
            (a) => a.status === "completed"
        ).length,
        cancelled: appointments.filter(
            (a) => a.status === "cancelled"
        ).length,
    };

    const filterOptions = [
        { label: "All", value: "all", color: colors.green, light: colors.sageLight },
        { label: "Today", value: "today", color: "#6B7FA3", light: "#EDF1F8" },
        { label: "Scheduled", value: "scheduled", color: "#A77A32", light: "#FBF3E4" },
        { label: "Completed", value: "completed", color: "#527C61", light: colors.sageLight },
        { label: "Cancelled", value: "cancelled", color: "#B66D75", light: colors.pinkLight },
    ];

    const filteredAppointments = appointments.filter((appointment) => {
        if (filter === "all") return true;
        if (filter === "today") {
            return appointment.appointment_date === todayString;
        }
        return appointment.status === filter;
    });

    const searchedAppointments = filteredAppointments.filter((appointment) => {
        const search = searchTerm.toLowerCase().trim();

        const motherName = String(
            appointment.mother_name ||
            appointment.mother_username ||
            appointment.mother ||
            ""
        ).toLowerCase();

        const clinicName = String(
            appointment.clinic_name || ""
        ).toLowerCase();

        const notes = String(appointment.notes || "").toLowerCase();

        return (
            motherName.includes(search) ||
            clinicName.includes(search) ||
            notes.includes(search)
        );
    });

    const formatDate = (dateString) => {
        if (!dateString) return "—";

        const date = new Date(`${dateString}T00:00:00`);

        if (Number.isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const formatTime = (timeString) => {
        if (!timeString) return "—";

        const parts = timeString.split(":");
        if (parts.length < 2) return timeString;

        const date = new Date();
        date.setHours(Number(parts[0]), Number(parts[1]), 0);

        return date.toLocaleTimeString("en-KE", {
            hour: "numeric",
            minute: "2-digit",
        });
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
            <div
                className="container py-5 text-center"
                style={{ background: colors.background }}
            >
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                />

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading clinic appointments...
                </p>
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

                {/* Heading */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
                        <p
                            className="fw-semibold mb-1"
                            style={{ color: colors.pink }}
                        >
                            MAMA CARE · CLINIC MANAGEMENT
                        </p>

                        <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
                            Clinic Appointments
                        </h2>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            View and manage appointments at your facility.
                        </p>
                    </div>

                    <button
                        className="btn rounded-3 px-4 py-2"
                        onClick={handleRefresh}
                        disabled={refreshing}
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                            border: "none",
                            fontWeight: "600",
                        }}
                    >
                        {refreshing ? "Refreshing..." : "↻ Refresh"}
                    </button>
                </div>

                {/* Messages */}
                {message && (
                    <div
                        className="alert border-0 rounded-4"
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                        }}
                    >
                        {message}
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                )}

                {/* Summary cards */}
                <div className="row g-3 mb-4">
                    {[
                        { title: "All Appointments", value: counts.all, icon: "📅", color: colors.sageLight },
                        { title: "Today's Appointments", value: counts.today, icon: "☀️", color: "#EDF1F8" },
                        { title: "Scheduled", value: counts.scheduled, icon: "⏳", color: "#FBF3E4" },
                        { title: "Completed", value: counts.completed, icon: "✅", color: colors.lavenderLight },
                        { title: "Cancelled", value: counts.cancelled, icon: "✖️", color: colors.pinkLight },
                    ].map((item) => (
                        <div className="col-6 col-lg" key={item.title}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-3">
                                    <div className="d-flex justify-content-between align-items-center gap-2">
                                        <div>
                                            <p
                                                className="small mb-2"
                                                style={{ color: colors.muted }}
                                            >
                                                {item.title}
                                            </p>

                                            <h3
                                                className="fw-bold mb-0"
                                                style={{ color: colors.green }}
                                            >
                                                {item.value}
                                            </h3>
                                        </div>

                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "42px",
                                                height: "42px",
                                                background: item.color,
                                                fontSize: "1.2rem",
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

                {/* Filters */}
                <div className="mb-4">
                    <h5 className="fw-bold mb-3" style={{ color: colors.green }}>
                        Filter Appointments
                    </h5>

                    <div className="row g-2">
                        {filterOptions.map((item) => (
                            <div className="col-6 col-md" key={item.value}>
                                <button
                                    className="btn w-100 rounded-3 py-2"
                                    onClick={() => setFilter(item.value)}
                                    style={{
                                        background:
                                            filter === item.value
                                                ? item.color
                                                : item.light,
                                        color:
                                            filter === item.value
                                                ? "#FFFFFF"
                                                : item.color,
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    {item.label} ({counts[item.value]})
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Appointment list */}
                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body p-3 p-md-4">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                                {filter === "all"
                                    ? "All Appointments"
                                    : filter === "today"
                                        ? "Today's Appointments"
                                        : `${filter.charAt(0).toUpperCase()}${filter.slice(1)} Appointments`}
                            </h5>

                            <p className="small mb-0" style={{ color: colors.muted }}>
                                {searchedAppointments.length} appointment(s) found
                            </p>
                        </div>

                        {/* Search */}
                        <div className="mb-4">
                            <input
                                type="text"
                                className="form-control rounded-3 py-2"
                                placeholder="🔍 Search by mother's name, clinic or notes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    border: "1px solid #E5EAE5",
                                    background: colors.background,
                                }}
                            />
                        </div>

                        {searchedAppointments.length === 0 ? (
                            <div className="text-center py-5">
                                <div style={{ fontSize: "3rem" }}>📅</div>

                                <h6 className="fw-bold mt-3" style={{ color: colors.green }}>
                                    No appointments found
                                </h6>

                                <p className="mb-0" style={{ color: colors.muted }}>
                                    Try changing your filter or search term.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Desktop/tablet view */}
                                <div className="table-responsive d-none d-md-block">
                                    <table className="table align-middle">
                                        <thead
                                            style={{
                                                background: colors.sageLight,
                                                color: colors.green,
                                            }}
                                        >
                                            <tr>
                                                <th className="py-3">Mother</th>
                                                <th className="py-3">Date</th>
                                                <th className="py-3">Time</th>
                                                <th className="py-3">Clinic</th>
                                                <th className="py-3">Notes</th>
                                                <th className="py-3">Status</th>
                                                <th className="py-3">Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {searchedAppointments.map((appointment) => (
                                                <tr key={appointment.id}>
                                                    <td className="fw-semibold">
                                                        {appointment.mother_name ||
                                                            appointment.mother_username ||
                                                            appointment.mother}
                                                    </td>

                                                    <td>{formatDate(appointment.appointment_date)}</td>
                                                    <td>{formatTime(appointment.appointment_time)}</td>
                                                    <td>{appointment.clinic_name || "—"}</td>

                                                    <td
                                                        style={{
                                                            maxWidth: "180px",
                                                            color: colors.muted,
                                                        }}
                                                    >
                                                        {appointment.notes || "—"}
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
                                                        {appointment.status === "scheduled" ? (
                                                            <button
                                                                className="btn btn-sm rounded-3"
                                                                disabled={updatingId === appointment.id}
                                                                onClick={() => handleComplete(appointment.id)}
                                                                style={{
                                                                    background: colors.sageLight,
                                                                    color: colors.green,
                                                                    border: "none",
                                                                    fontWeight: "600",
                                                                    whiteSpace: "nowrap",
                                                                }}
                                                            >
                                                                {updatingId === appointment.id
                                                                    ? "Updating..."
                                                                    : "Mark Completed"}
                                                            </button>
                                                        ) : (
                                                            <span className="small" style={{ color: colors.muted }}>
                                                                No action
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile cards */}
                                <div className="d-md-none">
                                    {searchedAppointments.map((appointment) => (
                                        <div
                                            key={appointment.id}
                                            className="border rounded-4 p-3 mb-3"
                                            style={{ borderColor: "#E5EAE5" }}
                                        >
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                                                <div>
                                                    <h6 className="fw-bold mb-1" style={{ color: colors.green }}>
                                                        {appointment.mother_name ||
                                                            appointment.mother_username ||
                                                            appointment.mother}
                                                    </h6>

                                                    <small style={{ color: colors.muted }}>
                                                        {appointment.clinic_name || "Clinic not specified"}
                                                    </small>
                                                </div>

                                                <span
                                                    className="badge rounded-pill px-3 py-2"
                                                    style={getStatusStyle(appointment.status)}
                                                >
                                                    {appointment.status}
                                                </span>
                                            </div>

                                            <div className="row g-2 small mb-3">
                                                <div className="col-6">
                                                    <span style={{ color: colors.muted }}>Date</span>
                                                    <div className="fw-semibold">
                                                        {formatDate(appointment.appointment_date)}
                                                    </div>
                                                </div>

                                                <div className="col-6">
                                                    <span style={{ color: colors.muted }}>Time</span>
                                                    <div className="fw-semibold">
                                                        {formatTime(appointment.appointment_time)}
                                                    </div>
                                                </div>
                                            </div>

                                            {appointment.notes && (
                                                <p className="small mb-3" style={{ color: colors.muted }}>
                                                    <strong>Notes:</strong> {appointment.notes}
                                                </p>
                                            )}

                                            {appointment.status === "scheduled" && (
                                                <button
                                                    className="btn btn-sm rounded-3 w-100"
                                                    disabled={updatingId === appointment.id}
                                                    onClick={() => handleComplete(appointment.id)}
                                                    style={{
                                                        background: colors.sageLight,
                                                        color: colors.green,
                                                        border: "none",
                                                        fontWeight: "600",
                                                    }}
                                                >
                                                    {updatingId === appointment.id
                                                        ? "Updating..."
                                                        : "Mark Completed"}
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="text-center mt-5">
                    <p className="small" style={{ color: colors.muted }}>
                        Mama Care · Supporting healthier mothers and babies 💚
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ClinicAppointments;
