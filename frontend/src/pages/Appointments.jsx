
import { useEffect, useState } from "react";
import api from "../api/axios";

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [paymentPhone, setPaymentPhone] = useState("");
    const [paymentInfo, setPaymentInfo] = useState(null);
    const [payingId, setPayingId] = useState(null);
    const [checkingPayment, setCheckingPayment] = useState(false);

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

    // =================================================
    // LOAD APPOINTMENTS AND PREGNANCIES
    // =================================================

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

            const appointmentData = Array.isArray(
                appointmentResponse.data
            )
                ? appointmentResponse.data
                : appointmentResponse.data.results || [];

            const pregnancyData = Array.isArray(
                pregnancyResponse.data
            )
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

    // =================================================
    // FORM HANDLING
    // =================================================

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleEditChange = (e) => {
        setEditData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    // =================================================
    // INITIATE MPESA PAYMENT
    // =================================================

    const handleInitiatePayment = async (appointmentId) => {
        if (!paymentPhone.trim()) {
            setError(
                "Please enter your M-Pesa phone number in the booking form first."
            );
            return;
        }

        try {
            setPayingId(appointmentId);
            setError("");
            setMessage("");

            const response = await api.post(
                "appointments/payments/initiate/",
                {
                    appointment: appointmentId,
                    phone_number: paymentPhone,
                }
            );

            setPaymentInfo({
                paymentId: response.data.payment_id,
                appointmentId,
                status: response.data.payment_status || "pending",
                receipt: null,
            });

            setMessage(
                response.data.message ||
                "Payment request sent. Check your phone."
            );

        } catch (err) {
            console.error("Payment initiation error:", err);

            const data = err.response?.data || {};

            // A 409 response may indicate that a previous
            // payment request is still waiting for a callback.
            if (data.payment_id) {
                setPaymentInfo({
                    paymentId: data.payment_id,
                    appointmentId,
                    status: data.payment_status || "pending",
                    receipt: null,
                });
            } else {
                setPaymentInfo({
                    paymentId: null,
                    appointmentId,
                    status: "failed",
                    receipt: null,
                });
            }

            setError(
                data.message ||
                data.detail ||
                "Unable to initiate M-Pesa payment. Please try again."
            );

        } finally {
            setPayingId(null);
        }
    };

    // =================================================
    // CHECK PAYMENT STATUS
    // =================================================

    const handleCheckPayment = async () => {
        if (!paymentInfo?.paymentId) {
            setError(
                "There is no payment request available to check."
            );
            return;
        }

        try {
            setCheckingPayment(true);
            setError("");
            setMessage("");

            const response = await api.get(
                `appointments/payments/${paymentInfo.paymentId}/status/`
            );

            const payment = response.data;

            setPaymentInfo((previous) => ({
                ...previous,
                status: payment.status,
                receipt: payment.receipt_number,
            }));

            if (payment.status === "successful") {
                setMessage(
                    `Payment successful! Your appointment is confirmed. M-Pesa receipt: ${payment.receipt_number || "Recorded"}.`
                );

                await fetchData(true);

            } else if (payment.status === "failed") {
                setMessage(
                    "Payment was not completed. You can try again."
                );

            } else {
                setMessage(
                    "Your payment is still pending. Check your M-Pesa phone for the payment prompt."
                );
            }

        } catch (err) {
            console.error("Payment status error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to check payment status. Please try again."
            );

        } finally {
            setCheckingPayment(false);
        }
    };

    // =================================================
    // BOOK APPOINTMENT AND REQUEST PAYMENT
    // =================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!paymentPhone.trim()) {
            setError("Please enter your M-Pesa phone number.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            // First create the appointment.
            const appointmentResponse = await api.post(
                "appointments/",
                {
                    ...formData,
                    appointment_time:
                        formData.appointment_time || null,
                }
            );

            const appointmentId = appointmentResponse.data.id;

            setFormData(emptyForm);

            // Keep the phone number available for retries.

            setMessage(
                "Appointment created. Preparing your M-Pesa payment..."
            );

            // Then request the KSh 500 payment.
            await handleInitiatePayment(appointmentId);

            // Refresh the appointment list.
            await fetchData(true);

        } catch (err) {
            console.error("Appointment booking error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                JSON.stringify(err.response?.data) ||
                "Unable to create your appointment."
            );

        } finally {
            setSaving(false);
        }
    };

    // =================================================
    // RESCHEDULE APPOINTMENT
    // =================================================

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
                appointment_time:
                    editData.appointment_time || null,
                notes: editData.notes,
            });

            setMessage(
                "Your appointment has been rescheduled successfully!"
            );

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

    // =================================================
    // CANCEL APPOINTMENT
    // =================================================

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

    // =================================================
    // APPOINTMENT COUNTS
    // =================================================

    const scheduledCount = appointments.filter(
        (item) => item.status === "scheduled"
    ).length;

    const completedCount = appointments.filter(
        (item) => item.status === "completed"
    ).length;

    const cancelledCount = appointments.filter(
        (item) => item.status === "cancelled"
    ).length;

    const pendingPaymentCount = appointments.filter(
        (item) => item.status === "awaiting_payment"
    ).length;

    const today = getToday();

    // =================================================
    // FILTER AND SEARCH
    // =================================================

    const filteredAppointments = appointments
        .filter((appointment) => {
            if (filter === "all") return true;

            if (filter === "today") {
                return (
                    appointment.status === "scheduled" &&
                    appointment.appointment_date === today
                );
            }

            if (filter === "upcoming") {
                return (
                    appointment.status === "scheduled" &&
                    appointment.appointment_date > today
                );
            }

            if (filter === "past") {
                return (
                    appointment.appointment_date < today ||
                    appointment.status === "completed"
                );
            }

            return appointment.status === filter;
        })
        .filter((appointment) => {
            const search = searchTerm.toLowerCase().trim();

            const searchable = [
                appointment.clinic_name,
                appointment.notes,
                appointment.status,
                appointment.appointment_date,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchable.includes(search);
        })
        .sort((a, b) => {
            return (a.appointment_date || "").localeCompare(
                b.appointment_date || ""
            );
        });

    // =================================================
    // STATUS STYLES
    // =================================================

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

        if (status === "awaiting_payment") {
            return {
                background: "#FBF3E4",
                color: "#A77A32",
            };
        }

        return {
            background: colors.lavenderLight,
            color: colors.green,
        };
    };

    // =================================================
    // LOADING
    // =================================================

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                />

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading your appointments...
                </p>
            </div>
        );
    }

    // =================================================
    // PAGE
    // =================================================

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* HEADER */}

                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                    <div>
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
                            My Appointments 📅
                        </h2>

                        <p
                            className="mb-0"
                            style={{ color: colors.muted }}
                        >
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

                {/* ALERTS */}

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

                {/* PAYMENT STATUS CARD */}

                {paymentInfo && (
                    <div
                        className="card border-0 shadow-sm rounded-4 mb-4"
                        style={{
                            borderLeft: `5px solid ${colors.sage}`,
                        }}
                    >
                        <div className="card-body p-4">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                <div>
                                    <p
                                        className="small fw-semibold mb-1"
                                        style={{ color: colors.pink }}
                                    >
                                        M-PESA PAYMENT
                                    </p>

                                    <h5
                                        className="fw-bold mb-1"
                                        style={{ color: colors.green }}
                                    >
                                        Appointment #{paymentInfo.appointmentId}
                                    </h5>

                                    <h4
                                        className="fw-bold mb-2"
                                        style={{ color: colors.green }}
                                    >
                                        KSh 500
                                    </h4>

                                    <span
                                        className="badge rounded-pill px-3 py-2 text-capitalize"
                                        style={getStatusStyle(
                                            paymentInfo.status === "successful"
                                                ? "scheduled"
                                                : paymentInfo.status === "failed"
                                                    ? "cancelled"
                                                    : "awaiting_payment"
                                        )}
                                    >
                                        Payment: {paymentInfo.status}
                                    </span>

                                    {paymentInfo.receipt && (
                                        <p className="small mt-2 mb-0">
                                            M-Pesa Receipt: {paymentInfo.receipt}
                                        </p>
                                    )}
                                </div>

                                <div className="d-flex flex-column gap-2">
                                    {paymentInfo.status !== "successful" && (
                                        <>
                                            {paymentInfo.paymentId && (
                                                <button
                                                    className="btn rounded-3 px-4"
                                                    onClick={handleCheckPayment}
                                                    disabled={checkingPayment}
                                                    style={{
                                                        background: colors.sageLight,
                                                        color: colors.green,
                                                        border: "none",
                                                        fontWeight: "600",
                                                    }}
                                                >
                                                    {checkingPayment
                                                        ? "Checking..."
                                                        : "Check Payment Status"}
                                                </button>
                                            )}

                                            {(paymentInfo.status === "failed" ||
                                                paymentInfo.status === "not_started" ||
                                                !paymentInfo.paymentId) && (
                                                <button
                                                    className="btn rounded-3 px-4 text-white"
                                                    onClick={() =>
                                                        handleInitiatePayment(
                                                            paymentInfo.appointmentId
                                                        )
                                                    }
                                                    disabled={
                                                        payingId ===
                                                        paymentInfo.appointmentId
                                                    }
                                                    style={{
                                                        background: colors.green,
                                                        border: "none",
                                                        fontWeight: "600",
                                                    }}
                                                >
                                                    {payingId === paymentInfo.appointmentId
                                                        ? "Sending..."
                                                        : "Retry Payment"}
                                                </button>
                                            )}
                                        </>
                                    )}

                                    {paymentInfo.status === "successful" && (
                                        <span
                                            className="fw-semibold"
                                            style={{ color: "#527C61" }}
                                        >
                                            ✓ Payment confirmed
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* SUMMARY CARDS */}

                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Total Appointments",
                            value: appointments.length,
                            icon: "📅",
                            background: colors.sageLight,
                        },
                        {
                            title: "Awaiting Payment",
                            value: pendingPaymentCount,
                            icon: "💳",
                            background: "#FBF3E4",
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
                        <div className="col-6 col-lg" key={item.title}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-3 p-md-4">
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
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "45px",
                                                height: "45px",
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

                {/* BOOKING FORM */}

                <div className="card border-0 shadow-sm rounded-4 mb-5">
                    <div
                        className="card-header border-0 rounded-top-4 p-4"
                        style={{ background: colors.sageLight }}
                    >
                        <h5
                            className="fw-bold mb-1"
                            style={{ color: colors.green }}
                        >
                            ＋ Book a New Appointment
                        </h5>

                        <small style={{ color: colors.muted }}>
                            Schedule your next antenatal clinic visit.
                        </small>
                    </div>

                    <div className="card-body p-3 p-md-4">
                        {/* APPOINTMENT FEE */}

                        <div
                            className="rounded-4 p-3 mb-4"
                            style={{
                                background: colors.lavenderLight,
                            }}
                        >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <div>
                                    <p
                                        className="mb-1 fw-semibold"
                                        style={{ color: colors.green }}
                                    >
                                        Appointment Payment
                                    </p>

                                    <small style={{ color: colors.muted }}>
                                        Pay securely using M-Pesa STK Push.
                                    </small>
                                </div>

                                <h4
                                    className="fw-bold mb-0 text-nowrap"
                                    style={{ color: colors.green }}
                                >
                                    KSh 500
                                </h4>
                            </div>
                        </div>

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
                                        <option value="">
                                            Select pregnancy
                                        </option>

                                        {pregnancies.map((pregnancy) => (
                                            <option
                                                key={pregnancy.id}
                                                value={pregnancy.id}
                                            >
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

                                {/* MPESA PHONE NUMBER */}

                                <div className="my-3">
                                    <label className="form-label fw-semibold">
                                        M-Pesa Phone Number
                                    </label>

                                    <input
                                        type="tel"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="e.g. 0712345678"
                                        value={paymentPhone}
                                        onChange={(e) =>
                                            setPaymentPhone(e.target.value)
                                        }
                                        required
                                    />

                                    <small style={{ color: colors.muted }}>
                                        An M-Pesa payment prompt for KSh 500 will be sent to this number.
                                    </small>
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
                                    {saving
                                        ? "Processing..."
                                        : "＋ Book & Pay KSh 500"}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* APPOINTMENT LIST */}

                <div className="mb-3">
                    <h4
                        className="fw-bold mb-1"
                        style={{ color: colors.green }}
                    >
                        My Appointments
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Review and manage your clinic visits.
                    </p>
                </div>

                {/* SEARCH */}

                <input
                    type="text"
                    className="form-control rounded-3 mb-3"
                    placeholder="Search clinic, notes or date..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        ...inputStyle,
                        padding: "13px",
                    }}
                />

                {/* FILTERS */}

                <div className="d-flex flex-wrap gap-2 mb-4">
                    {[
                        { label: "All", value: "all" },
                        { label: "Today", value: "today" },
                        { label: "Upcoming", value: "upcoming" },
                        { label: "Past", value: "past" },
                        {
                            label: "Awaiting Payment",
                            value: "awaiting_payment",
                        },
                        { label: "Scheduled", value: "scheduled" },
                        { label: "Completed", value: "completed" },
                        { label: "Cancelled", value: "cancelled" },
                    ].map((item) => (
                        <button
                            key={item.value}
                            className="btn rounded-pill px-3"
                            onClick={() => setFilter(item.value)}
                            style={{
                                background:
                                    filter === item.value
                                        ? colors.green
                                        : "#FFFFFF",
                                color:
                                    filter === item.value
                                        ? "#FFFFFF"
                                        : colors.green,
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

                {/* EMPTY STATE */}

                {filteredAppointments.length === 0 ? (
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body text-center py-5">
                            <div style={{ fontSize: "3rem" }}>📅</div>

                            <h6
                                className="fw-bold mt-3"
                                style={{ color: colors.green }}
                            >
                                No Appointments Found
                            </h6>

                            <p
                                className="mb-0"
                                style={{ color: colors.muted }}
                            >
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
                            <div
                                className="col-md-6"
                                key={appointment.id}
                            >
                                <div className="card border-0 shadow-sm rounded-4 h-100">
                                    <div className="card-body p-3 p-md-4">

                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                                            <div>
                                                <h5
                                                    className="fw-bold mb-1"
                                                    style={{ color: colors.green }}
                                                >
                                                    🏥 {appointment.clinic_name}
                                                </h5>

                                                <small style={{ color: colors.muted }}>
                                                    Appointment #{appointment.id}
                                                </small>
                                            </div>

                                            <span
                                                className="badge rounded-pill px-3 py-2 text-capitalize"
                                                style={getStatusStyle(
                                                    appointment.status
                                                )}
                                            >
                                                {appointment.status.replaceAll(
                                                    "_",
                                                    " "
                                                )}
                                            </span>
                                        </div>

                                        {editingId === appointment.id ? (
                                            <div
                                                className="rounded-4 p-3"
                                                style={{
                                                    background: colors.background,
                                                }}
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
                                                        style={{
                                                            background: colors.green,
                                                        }}
                                                        disabled={saving}
                                                        onClick={() =>
                                                            saveReschedule(
                                                                appointment.id
                                                            )
                                                        }
                                                    >
                                                        {saving
                                                            ? "Saving..."
                                                            : "Save Changes"}
                                                    </button>

                                                    <button
                                                        className="btn rounded-pill px-3"
                                                        style={{
                                                            background: colors.pinkLight,
                                                            color: colors.green,
                                                        }}
                                                        onClick={() =>
                                                            setEditingId(null)
                                                        }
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
                                                    style={{
                                                        background: colors.background,
                                                    }}
                                                >
                                                    <p
                                                        className="mb-2"
                                                        style={{
                                                            color: colors.green,
                                                        }}
                                                    >
                                                        <strong>📅 Date:</strong>{" "}
                                                        {formatDate(
                                                            appointment.appointment_date
                                                        )}
                                                    </p>

                                                    <p
                                                        className="mb-0"
                                                        style={{
                                                            color: colors.green,
                                                        }}
                                                    >
                                                        <strong>🕒 Time:</strong>{" "}
                                                        {formatTime(
                                                            appointment.appointment_time
                                                        )}
                                                    </p>
                                                </div>

                                                <p
                                                    className="mb-3"
                                                    style={{
                                                        color: colors.muted,
                                                        overflowWrap: "anywhere",
                                                    }}
                                                >
                                                    {appointment.notes ||
                                                        "No additional notes"}
                                                </p>

                                                {/* PAYMENT REQUIRED */}

                                                {appointment.status ===
                                                    "awaiting_payment" && (
                                                    <div
                                                        className="rounded-3 p-3 mb-3"
                                                        style={{
                                                            background: "#FBF3E4",
                                                        }}
                                                    >
                                                        <p
                                                            className="fw-semibold mb-1"
                                                            style={{
                                                                color: "#A77A32",
                                                            }}
                                                        >
                                                            Payment required: KSh 500
                                                        </p>

                                                        <small
                                                            style={{
                                                                color: colors.muted,
                                                            }}
                                                        >
                                                            This appointment will be confirmed after successful payment verification.
                                                        </small>

                                                        <button
                                                            className="btn btn-sm rounded-pill px-3 mt-3 w-100 text-white"
                                                            style={{
                                                                background: colors.green,
                                                                border: "none",
                                                            }}
                                                            onClick={() =>
                                                                handleInitiatePayment(
                                                                    appointment.id
                                                                )
                                                            }
                                                            disabled={
                                                                payingId ===
                                                                appointment.id
                                                            }
                                                        >
                                                            {payingId === appointment.id
                                                                ? "Sending payment request..."
                                                                : "Pay KSh 500 with M-Pesa"}
                                                        </button>

                                                        <button
                                                            className="btn btn-sm rounded-pill px-3 mt-2 w-100"
                                                            style={{
                                                                background: colors.pinkLight,
                                                                color: "#B66D75",
                                                                border: "none",
                                                            }}
                                                            onClick={() =>
                                                                cancelAppointment(
                                                                    appointment.id
                                                                )
                                                            }
                                                            disabled={
                                                                cancellingId ===
                                                                appointment.id
                                                            }
                                                        >
                                                            {cancellingId === appointment.id
                                                                ? "Cancelling..."
                                                                : "Cancel Appointment"}
                                                        </button>
                                                    </div>
                                                )}

                                                {/* SCHEDULED ACTIONS */}

                                                {appointment.status ===
                                                    "scheduled" && (
                                                    <div className="d-flex flex-wrap gap-2">
                                                        <button
                                                            className="btn btn-sm rounded-pill px-3"
                                                            style={{
                                                                background: colors.lavenderLight,
                                                                color: colors.green,
                                                                border: "none",
                                                            }}
                                                            onClick={() =>
                                                                startReschedule(
                                                                    appointment
                                                                )
                                                            }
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
                                                            onClick={() =>
                                                                cancelAppointment(
                                                                    appointment.id
                                                                )
                                                            }
                                                            disabled={
                                                                cancellingId ===
                                                                appointment.id
                                                            }
                                                        >
                                                            {cancellingId === appointment.id
                                                                ? "Cancelling..."
                                                                : "Cancel Appointment"}
                                                        </button>
                                                    </div>
                                                )}

                                                {appointment.status ===
                                                    "completed" && (
                                                    <p
                                                        className="fw-semibold mb-0"
                                                        style={{
                                                            color: "#527C61",
                                                        }}
                                                    >
                                                        ✓ This appointment is completed.
                                                    </p>
                                                )}

                                                {appointment.status ===
                                                    "cancelled" && (
                                                    <p
                                                        className="fw-semibold mb-0"
                                                        style={{
                                                            color: "#B66D75",
                                                        }}
                                                    >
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
                    <p
                        className="small"
                        style={{ color: colors.muted }}
                    >
                        Mama Care · Supporting healthier mothers and babies 💚
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Appointments;
