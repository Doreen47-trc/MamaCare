
import { useEffect, useState } from "react";
import api from "../api/axios";

function Reminders() {
    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [filter, setFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [markingAll, setMarkingAll] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        message: "",
        notification_type: "general",
        scheduled_at: "",
    });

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

    const inputStyle = {
        borderRadius: "10px",
        padding: "11px 13px",
        border: "1px solid #E5EAE5",
    };

    const fetchReminders = async () => {
        try {
            setError("");

            const response = await api.get("notifications/");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setReminders(data);
        } catch (err) {
            console.error("Error loading reminders:", err);
            setError("Unable to load reminders. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchReminders();
        }, 0);

        return () => window.clearTimeout(timeoutId);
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
        setSuccess("");

        try {
            const reminderData = {
                ...formData,
                scheduled_at: formData.scheduled_at
                    ? new Date(formData.scheduled_at).toISOString()
                    : null,
            };

            await api.post("notifications/", reminderData);

            setSuccess("Reminder created successfully!");

            setFormData({
                title: "",
                message: "",
                notification_type: "general",
                scheduled_at: "",
            });

            await fetchReminders();
        } catch (err) {
            console.error("Error creating reminder:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to create reminder. Please check your details."
            );
        } finally {
            setSaving(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            setUpdatingId(id);
            setError("");
            setSuccess("");

            await api.patch(`notifications/${id}/`, {
                is_read: true,
            });

            setSuccess("Reminder marked as read.");
            await fetchReminders();
        } catch (err) {
            console.error("Error updating reminder:", err);
            setError("Unable to update reminder.");
        } finally {
            setUpdatingId(null);
        }
    };

    const markAllAsRead = async () => {
        const unread = reminders.filter((reminder) => !reminder.is_read);

        if (unread.length === 0) return;

        setMarkingAll(true);
        setError("");
        setSuccess("");

        try {
            for (const reminder of unread) {
                await api.patch(`notifications/${reminder.id}/`, {
                    is_read: true,
                });
            }

            setSuccess("All reminders marked as read.");
            await fetchReminders();
        } catch (err) {
            console.error("Error marking reminders as read:", err);
            setError("Some reminders could not be updated. Please try again.");
            await fetchReminders();
        } finally {
            setMarkingAll(false);
        }
    };

    const deleteReminder = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this reminder?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            await api.delete(`notifications/${id}/`);

            setSuccess("Reminder deleted successfully!");
            await fetchReminders();
        } catch (err) {
            console.error("Error deleting reminder:", err);
            setError("Unable to delete reminder.");
        } finally {
            setDeletingId(null);
        }
    };

    const getTypeDetails = (type) => {
        const types = {
            appointment: {
                label: "Appointment",
                icon: "📅",
                background: colors.sageLight,
                color: colors.green,
            },
            medication: {
                label: "Medication",
                icon: "💊",
                background: colors.pinkLight,
                color: "#A65F79",
            },
            pregnancy: {
                label: "Pregnancy",
                icon: "🤰",
                background: colors.lavenderLight,
                color: colors.green,
            },
            general: {
                label: "General",
                icon: "🔔",
                background: "#F2F1EC",
                color: colors.green,
            },
        };

        return types[type] || types.general;
    };

    const unreadCount = reminders.filter(
        (reminder) => !reminder.is_read
    ).length;

    const readCount = reminders.filter(
        (reminder) => reminder.is_read
    ).length;

    const now = new Date();

    const upcomingCount = reminders.filter((reminder) => {
        if (!reminder.scheduled_at) return false;

        return (
            new Date(reminder.scheduled_at) >= now &&
            !reminder.is_read
        );
    }).length;

    const formatScheduledDate = (date) => {
        if (!date) return "No date set";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

        return parsedDate.toLocaleString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const filteredReminders = reminders.filter((reminder) => {
        if (filter === "unread") return !reminder.is_read;
        if (filter === "read") return reminder.is_read;

        if (filter === "upcoming") {
            return (
                reminder.scheduled_at &&
                new Date(reminder.scheduled_at) >= now &&
                !reminder.is_read
            );
        }

        return true;
    }).filter((reminder) => {
        const search = searchTerm.toLowerCase().trim();

        return (
            String(reminder.title || "").toLowerCase().includes(search) ||
            String(reminder.message || "").toLowerCase().includes(search)
        );
    });

    const filterOptions = [
        { label: "All", value: "all", count: reminders.length },
        { label: "Unread", value: "unread", count: unreadCount },
        { label: "Read", value: "read", count: readCount },
        { label: "Upcoming", value: "upcoming", count: upcomingCount },
    ];

    return (
        <div style={{ background: colors.background, minHeight: "100vh" }}>
            <div className="container py-4 py-md-5">

                {/* Heading */}
                <div className="mb-4">
                    <p className="fw-semibold mb-1" style={{ color: colors.pink }}>
                        MAMA CARE · YOUR PERSONAL CARE
                    </p>

                    <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
                        My Reminders 🔔
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Keep track of appointments, supplements and important pregnancy reminders.
                    </p>
                </div>

                {/* Messages */}
                {error && (
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                )}

                {success && (
                    <div
                        className="alert border-0 rounded-4"
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                        }}
                    >
                        {success}
                    </div>
                )}

                {/* Summary */}
                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Total Reminders",
                            value: reminders.length,
                            icon: "🔔",
                            background: colors.sageLight,
                        },
                        {
                            title: "Unread Reminders",
                            value: unreadCount,
                            icon: "📩",
                            background: colors.pinkLight,
                        },
                        {
                            title: "Upcoming Reminders",
                            value: upcomingCount,
                            icon: "⏰",
                            background: colors.lavenderLight,
                        },
                    ].map((item) => (
                        <div className="col-6 col-md-4" key={item.title}>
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
                                                fontSize: "1.4rem",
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

                {/* Create reminder */}
                <div className="card border-0 shadow-sm rounded-4 mb-5">
                    <div
                        className="card-header border-0 rounded-top-4 p-4"
                        style={{ background: colors.sageLight }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "48px",
                                    height: "48px",
                                    background: "#FFFFFF",
                                    fontSize: "1.5rem",
                                }}
                            >
                                ➕
                            </div>

                            <div>
                                <h5 className="fw-bold mb-1" style={{ color: colors.green }}>
                                    Create a New Reminder
                                </h5>
                                <small style={{ color: colors.muted }}>
                                    Add an important reminder to help you stay organised.
                                </small>
                            </div>
                        </div>
                    </div>

                    <div className="card-body p-3 p-md-4">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label fw-semibold" style={{ color: colors.green }}>
                                    Reminder Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="e.g. Take iron supplements"
                                    value={formData.title}
                                    onChange={handleChange}
                                    maxLength={200}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold" style={{ color: colors.green }}>
                                    Reminder Message
                                </label>

                                <textarea
                                    name="message"
                                    className="form-control"
                                    style={inputStyle}
                                    rows="3"
                                    placeholder="Enter reminder details..."
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold" style={{ color: colors.green }}>
                                        Reminder Type
                                    </label>

                                    <select
                                        name="notification_type"
                                        className="form-select"
                                        style={inputStyle}
                                        value={formData.notification_type}
                                        onChange={handleChange}
                                    >
                                        <option value="appointment">Appointment Reminder</option>
                                        <option value="medication">Medication Reminder</option>
                                        <option value="pregnancy">Pregnancy Milestone</option>
                                        <option value="general">General Alert</option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label fw-semibold" style={{ color: colors.green }}>
                                        Date and Time
                                    </label>

                                    <input
                                        type="datetime-local"
                                        name="scheduled_at"
                                        className="form-control"
                                        style={inputStyle}
                                        value={formData.scheduled_at}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn rounded-3 px-4 py-2 mt-4"
                                disabled={saving}
                                style={{
                                    background: colors.green,
                                    color: "#FFFFFF",
                                    border: "none",
                                    fontWeight: "600",
                                }}
                            >
                                {saving ? "Creating..." : "＋ Create Reminder"}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Saved reminders */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
                    <div>
                        <h4 className="fw-bold mb-1" style={{ color: colors.green }}>
                            My Saved Reminders
                        </h4>
                        <p className="mb-0" style={{ color: colors.muted }}>
                            Review and manage your reminders.
                        </p>
                    </div>

                    <button
                        className="btn rounded-3"
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0 || markingAll}
                        style={{
                            background: colors.sageLight,
                            color: colors.green,
                            border: "none",
                            fontWeight: "600",
                        }}
                    >
                        {markingAll ? "Updating..." : "✓ Mark All as Read"}
                    </button>
                </div>

                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body p-3 p-md-4">

                        {/* Search */}
                        <div className="mb-3">
                            <input
                                type="text"
                                className="form-control rounded-3 py-2"
                                placeholder="🔍 Search reminders by title or message..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={inputStyle}
                            />
                        </div>

                        {/* Filters */}
                        <div className="row g-2 mb-4">
                            {filterOptions.map((item) => (
                                <div className="col-6 col-md-3" key={item.value}>
                                    <button
                                        className="btn w-100 rounded-3 py-2"
                                        onClick={() => setFilter(item.value)}
                                        style={{
                                            background: filter === item.value
                                                ? colors.green
                                                : colors.sageLight,
                                            color: filter === item.value
                                                ? "#FFFFFF"
                                                : colors.green,
                                            border: "none",
                                            fontWeight: "600",
                                        }}
                                    >
                                        {item.label} ({item.count})
                                    </button>
                                </div>
                            ))}
                        </div>

                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border" style={{ color: colors.sage }} />
                                <p className="mt-3" style={{ color: colors.muted }}>
                                    Loading reminders...
                                </p>
                            </div>
                        ) : filteredReminders.length === 0 ? (
                            <div className="text-center py-5">
                                <div style={{ fontSize: "3rem" }}>🔔</div>
                                <h6 className="fw-bold mt-3" style={{ color: colors.green }}>
                                    No reminders found
                                </h6>
                                <p className="mb-0" style={{ color: colors.muted }}>
                                    Try another filter or create a new reminder.
                                </p>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {filteredReminders.map((reminder) => {
                                    const type = getTypeDetails(reminder.notification_type);

                                    return (
                                        <div className="col-12" key={reminder.id}>
                                            <div
                                                className="card border-0 rounded-4"
                                                style={{
                                                    background: colors.background,
                                                    borderLeft: `4px solid ${type.color}`,
                                                    boxShadow: "0 2px 10px rgba(69, 91, 80, 0.06)",
                                                }}
                                            >
                                                <div className="card-body p-3 p-md-4">
                                                    <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                                                        <div className="d-flex align-items-start gap-3">
                                                            <div
                                                                className="rounded-3 d-flex align-items-center justify-content-center"
                                                                style={{
                                                                    width: "48px",
                                                                    height: "48px",
                                                                    background: type.background,
                                                                    fontSize: "1.5rem",
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                {type.icon}
                                                            </div>

                                                            <div>
                                                                <h6 className="fw-bold mb-2" style={{ color: colors.green }}>
                                                                    {reminder.title}
                                                                </h6>

                                                                <div className="d-flex flex-wrap gap-2">
                                                                    <span
                                                                        className="badge rounded-pill px-3 py-2"
                                                                        style={{
                                                                            background: type.background,
                                                                            color: type.color,
                                                                        }}
                                                                    >
                                                                        {type.label}
                                                                    </span>

                                                                    <span
                                                                        className="badge rounded-pill px-3 py-2"
                                                                        style={{
                                                                            background: reminder.is_read
                                                                                ? "#F0F1F0"
                                                                                : colors.pinkLight,
                                                                            color: reminder.is_read
                                                                                ? colors.muted
                                                                                : "#A65F79",
                                                                        }}
                                                                    >
                                                                        {reminder.is_read ? "Read" : "Unread"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <small style={{ color: colors.muted }}>
                                                            {formatScheduledDate(reminder.scheduled_at)}
                                                        </small>
                                                    </div>

                                                    <p
                                                        className="mt-3 mb-3"
                                                        style={{
                                                            color: colors.muted,
                                                            whiteSpace: "pre-wrap",
                                                            overflowWrap: "anywhere",
                                                        }}
                                                    >
                                                        {reminder.message}
                                                    </p>

                                                    <div className="d-flex flex-wrap gap-2">
                                                        {!reminder.is_read && (
                                                            <button
                                                                className="btn btn-sm rounded-3"
                                                                onClick={() => markAsRead(reminder.id)}
                                                                disabled={
                                                                    updatingId === reminder.id ||
                                                                    deletingId === reminder.id ||
                                                                    markingAll
                                                                }
                                                                style={{
                                                                    background: colors.sageLight,
                                                                    color: colors.green,
                                                                    border: "none",
                                                                    fontWeight: "600",
                                                                }}
                                                            >
                                                                {updatingId === reminder.id
                                                                    ? "Updating..."
                                                                    : "✓ Mark as Read"}
                                                            </button>
                                                        )}

                                                        <button
                                                            className="btn btn-sm rounded-3"
                                                            onClick={() => deleteReminder(reminder.id)}
                                                            disabled={
                                                                deletingId === reminder.id ||
                                                                updatingId === reminder.id ||
                                                                markingAll
                                                            }
                                                            style={{
                                                                background: colors.pinkLight,
                                                                color: "#A65F79",
                                                                border: "none",
                                                                fontWeight: "600",
                                                            }}
                                                        >
                                                            {deletingId === reminder.id
                                                                ? "Deleting..."
                                                                : "Delete"}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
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

export default Reminders;
