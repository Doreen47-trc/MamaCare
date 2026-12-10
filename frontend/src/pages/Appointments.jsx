
import { useEffect, useState } from "react";
import api from "../api/axios";

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const [cancellingId, setCancellingId] = useState(null);
    const [editingId, setEditingId] = useState(null);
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

    const emptyForm = {
        pregnancy: "",
        appointment_date: "",
        appointment_time: "",
        clinic_name: "",
        notes: "",
    };

    const [formData, setFormData] = useState(emptyForm);

    const [editData, setEditData] = useState({
        appointment_date: "",
        appointment_time: "",
        notes: "",
    });

    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        const parsed = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatTime = (time) => {
        if (!time) return "Not specified";

        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-KE", {
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const inputStyle = {
        borderRadius: "10px",
        padding: "11px 13px",
        border: "1px solid #E5EAE5",
    };

    const fetchData = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const [appointmentResponse, pregnancyResponse] =
                await Promise.all([
                    api.get("appointments/"),
                    api.get("pregnancy/"),
                ]);

            const appointmentData = Array.isArray(appointmentResponse.data)
                ? appointmentResponse.data
                : appointmentResponse.data.results || [];

            const pregnancyData = Array.isArray(pregnancyResponse.data)
                ? pregnancyResponse.data
                : pregnancyResponse.data.results || [];

            setAppointments(appointmentData);
            setPregnancies(pregnancyData);
        } catch (err) {
            console.error("Appointment loading error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load your appointments. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            await api.post("appointments/", {
                ...formData,
                appointment_time: formData.appointment_time || null,
            });

            setMessage("Your appointment has been booked successfully!");
            setFormData(emptyForm);

            await fetchData();
        } catch (err) {
            console.error("Booking error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                JSON.stringify(err.response?.data) ||
                "Unable to book your appointment."
            );
        } finally {
            setSaving(false);
        }
    };

    const startReschedule = (appointment) => {
        setEditingId(appointment.id);

        setEditData({
            appointment_date: appointment.appointment_date || "",
            appointment_time: appointment.appointment_time || "",
            notes: appointment.notes || "",
        });

        setError("");
        setMessage("");
    };

    const handleEditChange = (e) => {
        setEditData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const saveReschedule = async (id) => {
        if (!editData.appointment_date) {
            setError("Please select an appointment date.");
            return;
        }

        if (editData.appointment_date < getToday()) {
            setError("Please select today or a future date.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            await api.patch(`appointments/${id}/`, {
                appointment_date: editData.appointment_date,
                appointment_time: editData.appointment_time || null,
                notes: editData.notes,
            });

            setMessage("Your appointment has been rescheduled successfully!");
            setEditingId(null);

            await fetchData();
        } catch (err) {
            console.error("Rescheduling error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                JSON.stringify(err.response?.data) ||
                "Unable to reschedule this appointment."
            );
        } finally {
            setSaving(false);
        }
    };

    const cancelAppointment = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(id);
            setError("");
            setMessage("");

            await api.patch(`appointments/${id}/`, {
                status: "cancelled",
            });

            setMessage("Appointment cancelled successfully!");

            await fetchData();
        } catch (err) {
            console.error("Cancellation error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to cancel this appointment."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const scheduledCount = appointments.filter(
        (item) => item.status === "scheduled"
    ).length;

    const completedCount = appointments.filter(
        (item) => item.status === "completed"
    ).length;

    const cancelledCount = appointments.filter(
        (item) => item.status === "cancelled"
    ).length;

    const today = getToday();

    const filteredAppointments = appointments
        .filter((appointment) => {
            const matchesStatus =
                filter === "all" ||
                filter === "today"
                    ? filter === "all" || (
                        appointment.status === "scheduled" &&
                        appointment.appointment_date === today
                    )
                    : filter === "upcoming"
                        ? appointment.status === "scheduled" &&
                          appointment.appointment_date > today
                        : filter === "past"
                            ? appointment.appointment_date < today ||
                              appointment.status === "completed"
                            : appointment.status === filter;

            const search = searchTerm.toLowerCase().trim();

            const searchable = [
                appointment.clinic_name,
                appointment.notes,
                appointment.status,
                appointment.appointment_date,
            ].filter(Boolean).join(" ").toLowerCase();

            return matchesStatus && searchable.includes(search);
        })
        .sort((a, b) => {
            return (a.appointment_date || "").localeCompare(
                b.appointment_date || ""
            );
        });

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
            background: colors.lavenderLight,
            color: colors.green,
        };
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border" style={{ color: colors.sage }} />
                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading your appointments...
                </p>
            </div>
        );
    }

    return (
        <div style={{ background: colors.background, minHeight: "100vh" }}>
            <div className="container py-4 py-md-5">

                {/* Header */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
                        <p className="fw-semibold mb-1" style={{ color: colors.pink }}>
                            MAMA CARE · YOUR MATERNAL HEALTH
                        </p>

                        <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
                            My Appointments 📅
                        </h2>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            Book, manage and keep track of your antenatal clinic visits.
                        </p>
                    </div>

                    <button
                        className="btn rounded-3 px-3 py-2"
                        onClick={() => fetchData(true)}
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

                {/* Alerts */}
                {error && (
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                )}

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

                {/* Summary cards */}
                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Total Appointments",
                            value: appointments.length,
                            icon: "📅",
                            background: colors.sageLight,
                        },
                        {
                            title: "Scheduled",
                            value: scheduledCount,
                            icon: "⏳",
                            background: colors.lavenderLight,
                        },
                        {
                            title: "Completed",
                            value: completedCount,
                            icon: "✅",
                            background: colors.pinkLight,
                        },
                        {
                            title: "Cancelled",
                            value: cancelledCount,
                            icon: "✖️",
                            background: "#F5EEEE",
                        },
                    ].map((item) => (
                        <div className="col-6 col-lg-3" key={item.title}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-3 p-md-4">
                                    <div className="d-flex justify-content-between align-items-center gap-2">
                                        <div>
                                            <p className="small mb-2" style={{ color: colors.muted }}>
                                                {item.title}
                                            </p>

                                            <h3 className="fw-bold mb-0" style={{ color: colors.green }}>
                                                {item.value}
                                            </h3>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "48px",
                                                height: "48px",
                                                background: item.background,
                                                fontSize: "1.5rem",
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

                {/* Booking form */}
                <div className="card border-0 shadow-sm rounded-4 mb-5">
                    <div
                        className="card-header border-0 rounded-top-4 p-4"
                        style={{ background: colors.sageLight }}
                    >
                        <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                            ＋ Book a New Appointment
                        </h5>

                        <small style={{ color: colors.muted }}>
                            Schedule your next antenatal clinic visit.
                        </small>
                    </div>

                    <div className="card-body p-3 p-md-4">
                        {pregnancies.length === 0 ? (
                            <div
                                className="rounded-4 p-4"
                                style={{
                                    background: colors.pinkLight,
                                    color: colors.green,
                                }}
                            >
                                <h6 className="fw-bold">
                                    Pregnancy Registration Required
                                </h6>

                                <p className="mb-0">
                                    Please register your pregnancy before booking an appointment.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Pregnancy Record
                                    </label>

                                    <select
                                        name="pregnancy"
                                        className="form-select"
                                        style={inputStyle}
                                        value={formData.pregnancy}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select pregnancy</option>

                                        {pregnancies.map((pregnancy) => (
                                            <option key={pregnancy.id} value={pregnancy.id}>
                                                Pregnancy #{pregnancy.id} - {pregnancy.due_date}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Appointment Date
                                        </label>

                                        <input
                                            type="date"
                                            name="appointment_date"
                                            className="form-control"
                                            style={inputStyle}
                                            value={formData.appointment_date}
                                            onChange={handleChange}
                                            min={today}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Appointment Time
                                        </label>

                                        <input
                                            type="time"
                                            name="appointment_time"
                                            className="form-control"
                                            style={inputStyle}
                                            value={formData.appointment_time}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="my-3">
                                    <label className="form-label fw-semibold">
                                        Clinic or Hospital Name
                                    </label>

                                    <input
                                        type="text"
                                        name="clinic_name"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter clinic or hospital name"
                                        value={formData.clinic_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Additional Notes
                                    </label>

                                    <textarea
                                        name="notes"
                                        className="form-control"
                                        style={inputStyle}
                                        rows="3"
                                        placeholder="Any additional information..."
                                        value={formData.notes}
                                        onChange={handleChange}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn rounded-3 px-4 py-2 mt-2 text-white"
                                    disabled={saving}
                                    style={{
                                        background: colors.green,
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    {saving ? "Booking..." : "＋ Book Appointment"}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Appointment list */}
                <div className="mb-3">
                    <h4 className="fw-bold mb-1" style={{ color: colors.green }}>
                        My Appointments
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Review and manage your clinic visits.
                    </p>
                </div>

                {/* Search */}
                <input
                    type="text"
                    className="form-control rounded-3 mb-3"
                    placeholder="Search clinic, notes or date..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ ...inputStyle, padding: "13px" }}
                />

                {/* Filters */}
                <div className="d-flex flex-wrap gap-2 mb-4">
                    {[
                        { label: "All", value: "all" },
                        { label: "Today", value: "today" },
                        { label: "Upcoming", value: "upcoming" },
                        { label: "Past", value: "past" },
                        { label: "Scheduled", value: "scheduled" },
                        { label: "Completed", value: "completed" },
                        { label: "Cancelled", value: "cancelled" },
                    ].map((item) => (
                        <button
                            key={item.value}
                            className="btn rounded-pill px-3"
                            onClick={() => setFilter(item.value)}
                            style={{
                                background: filter === item.value ? colors.green : "#FFFFFF",
                                color: filter === item.value ? "#FFFFFF" : colors.green,
                                border: `1px solid ${colors.sage}`,
                                fontWeight: "600",
                            }}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <p className="small mb-3" style={{ color: colors.muted }}>
                    Showing {filteredAppointments.length} appointment(s)
                </p>

                {/* Empty state */}
                {filteredAppointments.length === 0 ? (
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body text-center py-5">
                            <div style={{ fontSize: "3rem" }}>📅</div>

                            <h6 className="fw-bold mt-3" style={{ color: colors.green }}>
                                No Appointments Found
                            </h6>

                            <p className="mb-0" style={{ color: colors.muted }}>
                                Try changing your filter or search term.
                            </p>

                            <button
                                className="btn rounded-pill px-4 mt-3"
                                onClick={() => {
                                    setFilter("all");
                                    setSearchTerm("");
                                }}
                                style={{
                                    background: colors.sageLight,
                                    color: colors.green,
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="row g-3">
                        {filteredAppointments.map((appointment) => (
                            <div className="col-md-6" key={appointment.id}>
                                <div className="card border-0 shadow-sm rounded-4 h-100">
                                    <div className="card-body p-3 p-md-4">

                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                                            <div>
                                                <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                                                    🏥 {appointment.clinic_name}
                                                </h5>

                                                <small style={{ color: colors.muted }}>
                                                    Appointment #{appointment.id}
                                                </small>
                                            </div>

                                            <span
                                                className="badge rounded-pill px-3 py-2 text-capitalize"
                                                style={getStatusStyle(appointment.status)}
                                            >
                                                {appointment.status}
                                            </span>
                                        </div>

                                        {editingId === appointment.id ? (
                                            <div
                                                className="rounded-4 p-3"
                                                style={{ background: colors.background }}
                                            >
                                                <h6 className="fw-bold mb-3">
                                                    Reschedule Appointment
                                                </h6>

                                                <label className="form-label small fw-semibold">
                                                    New Date
                                                </label>

                                                <input
                                                    type="date"
                                                    name="appointment_date"
                                                    className="form-control mb-3"
                                                    style={inputStyle}
                                                    value={editData.appointment_date}
                                                    onChange={handleEditChange}
                                                    min={today}
                                                />

                                                <label className="form-label small fw-semibold">
                                                    New Time
                                                </label>

                                                <input
                                                    type="time"
                                                    name="appointment_time"
                                                    className="form-control mb-3"
                                                    style={inputStyle}
                                                    value={editData.appointment_time}
                                                    onChange={handleEditChange}
                                                />

                                                <label className="form-label small fw-semibold">
                                                    Notes
                                                </label>

                                                <textarea
                                                    name="notes"
                                                    className="form-control mb-3"
                                                    style={inputStyle}
                                                    rows="2"
                                                    value={editData.notes}
                                                    onChange={handleEditChange}
                                                />

                                                <div className="d-flex flex-wrap gap-2">
                                                    <button
                                                        className="btn rounded-pill px-3 text-white"
                                                        style={{ background: colors.green }}
                                                        disabled={saving}
                                                        onClick={() => saveReschedule(appointment.id)}
                                                    >
                                                        {saving ? "Saving..." : "Save Changes"}
                                                    </button>

                                                    <button
                                                        className="btn rounded-pill px-3"
                                                        style={{
                                                            background: colors.pinkLight,
                                                            color: colors.green,
                                                        }}
                                                        onClick={() => setEditingId(null)}
                                                        disabled={saving}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div
                                                    className="rounded-3 p-3 mb-3"
                                                    style={{ background: colors.background }}
                                                >
                                                    <p className="mb-2" style={{ color: colors.green }}>
                                                        <strong>📅 Date:</strong>{" "}
                                                        {formatDate(appointment.appointment_date)}
                                                    </p>

                                                    <p className="mb-0" style={{ color: colors.green }}>
                                                        <strong>🕒 Time:</strong>{" "}
                                                        {formatTime(appointment.appointment_time)}
                                                    </p>
                                                </div>

                                                <p
                                                    className="mb-3"
                                                    style={{
                                                        color: colors.muted,
                                                        overflowWrap: "anywhere",
                                                    }}
                                                >
                                                    {appointment.notes || "No additional notes"}
                                                </p>

                                                {appointment.status === "scheduled" && (
                                                    <div className="d-flex flex-wrap gap-2">
                                                        <button
                                                            className="btn btn-sm rounded-pill px-3"
                                                            style={{
                                                                background: colors.lavenderLight,
                                                                color: colors.green,
                                                                border: "none",
                                                            }}
                                                            onClick={() => startReschedule(appointment)}
                                                        >
                                                            ✏️ Reschedule
                                                        </button>

                                                        <button
                                                            className="btn btn-sm rounded-pill px-3"
                                                            style={{
                                                                background: colors.pinkLight,
                                                                color: "#B66D75",
                                                                border: "none",
                                                            }}
                                                            onClick={() => cancelAppointment(appointment.id)}
                                                            disabled={cancellingId === appointment.id}
                                                        >
                                                            {cancellingId === appointment.id
                                                                ? "Cancelling..."
                                                                : "Cancel Appointment"}
                                                        </button>
                                                    </div>
                                                )}

                                                {appointment.status === "completed" && (
                                                    <p className="fw-semibold mb-0" style={{ color: "#527C61" }}>
                                                        ✓ This appointment is completed.
                                                    </p>
                                                )}

                                                {appointment.status === "cancelled" && (
                                                    <p className="fw-semibold mb-0" style={{ color: "#B66D75" }}>
                                                        This appointment has been cancelled.
                                                    </p>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="text-center mt-5">
                    <p className="small" style={{ color: colors.muted }}>
                        Mama Care · Supporting healthier mothers and babies 💚
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Appointments;
