
import { useEffect, useState } from "react";
import api from "../api/axios";

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        pregnancy: "",
        appointment_date: "",
        appointment_time: "",
        clinic_name: "",
        notes: "",
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [appointmentResponse, pregnancyResponse] =
                await Promise.all([
                    api.get("appointments/"),
                    api.get("pregnancy/"),
                ]);

            setAppointments(
                Array.isArray(appointmentResponse.data)
                    ? appointmentResponse.data
                    : appointmentResponse.data.results || []
            );

            const pregnancyData = Array.isArray(pregnancyResponse.data)
                ? pregnancyResponse.data
                : pregnancyResponse.data.results || [];

            setPregnancies(pregnancyData);

        } catch (err) {
            console.error("Appointment loading error:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load your appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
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

            setFormData({
                pregnancy: "",
                appointment_date: "",
                appointment_time: "",
                clinic_name: "",
                notes: "",
            });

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

    const cancelAppointment = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        try {
            await api.patch(`appointments/${id}/`, {
                status: "cancelled",
            });

            setMessage("Appointment cancelled successfully!");
            await fetchData();

        } catch (err) {
            console.error("Cancellation error:", err);
            setError("Unable to cancel this appointment.");
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading your appointments...</p>
            </div>
        );
    }

    return (
        <div className="container py-5">

            <div className="mb-4">
                <h2 className="fw-bold">My Appointments</h2>
                <p className="text-muted">
                    Book and manage your antenatal clinic appointments.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            <div className="card shadow-sm border-0 mb-5">
                <div className="card-body p-4">

                    <h4 className="fw-bold mb-4">
                        Book a New Appointment
                    </h4>

                    {pregnancies.length === 0 ? (
                        <div className="alert alert-warning">
                            Please register your pregnancy before booking
                            an appointment.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">
                                    Pregnancy Record
                                </label>

                                <select
                                    name="pregnancy"
                                    className="form-select"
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
                                            Pregnancy #{pregnancy.id}
                                            {" - "}
                                            {pregnancy.due_date}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label">
                                        Appointment Date
                                    </label>

                                    <input
                                        type="date"
                                        name="appointment_date"
                                        className="form-control"
                                        value={formData.appointment_date}
                                        onChange={handleChange}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">
                                        Appointment Time
                                    </label>

                                    <input
                                        type="time"
                                        name="appointment_time"
                                        className="form-control"
                                        value={formData.appointment_time}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Clinic or Hospital Name
                                </label>

                                <input
                                    type="text"
                                    name="clinic_name"
                                    className="form-control"
                                    placeholder="Enter clinic name"
                                    value={formData.clinic_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Additional Notes
                                </label>

                                <textarea
                                    name="notes"
                                    className="form-control"
                                    rows="3"
                                    placeholder="Any additional information..."
                                    value={formData.notes}
                                    onChange={handleChange}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving
                                    ? "Booking..."
                                    : "Book Appointment"}
                            </button>

                        </form>
                    )}
                </div>
            </div>

            <h4 className="fw-bold mb-3">My Scheduled Appointments</h4>

            {appointments.length === 0 ? (
                <div className="alert alert-info">
                    You don't have any appointments yet.
                </div>
            ) : (
                <div className="row">
                    {appointments.map((appointment) => (
                        <div
                            className="col-md-6 mb-3"
                            key={appointment.id}
                        >
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">

                                    <h5 className="fw-bold">
                                        {appointment.clinic_name}
                                    </h5>

                                    <p className="mb-2">
                                        <strong>Date:</strong>{" "}
                                        {appointment.appointment_date}
                                    </p>

                                    <p className="mb-2">
                                        <strong>Time:</strong>{" "}
                                        {appointment.appointment_time || "Not specified"}
                                    </p>

                                    <p className="mb-2">
                                        <strong>Status:</strong>{" "}
                                        <span className={`badge ${
                                            appointment.status === "scheduled"
                                                ? "bg-primary"
                                                : appointment.status === "completed"
                                                ? "bg-success"
                                                : "bg-danger"
                                        }`}>
                                            {appointment.status}
                                        </span>
                                    </p>

                                    <p className="text-muted">
                                        {appointment.notes || "No additional notes"}
                                    </p>

                                    {appointment.status === "scheduled" && (
                                        <button
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() =>
                                                cancelAppointment(appointment.id)
                                            }
                                        >
                                            Cancel Appointment
                                        </button>
                                    )}

                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

export default Appointments;
