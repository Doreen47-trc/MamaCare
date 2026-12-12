
import { useEffect, useState } from "react";
import api from "../api/axios";

function ClinicalVisits() {
    const [visits, setVisits] = useState([]);
    const [mothers, setMothers] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);
    const [appointments, setAppointments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingVisitId, setEditingVisitId] = useState(null);
    const [visitSearch, setVisitSearch] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

    const initialForm = {
        mother: "",
        pregnancy: "",
        appointment: "",
        visit_date: new Date().toISOString().split("T")[0],
        gestational_age_weeks: "",
        gestational_age_days: "",
        blood_pressure: "",
        weight_kg: "",
        fetal_heartbeat: "",
        fundal_height_cm: "",
        symptoms: "",
        clinical_observations: "",
        test_results: "",
        treatment_plan: "",
        next_visit_date: "",
    };

    const [form, setForm] = useState(initialForm);

    const inputStyle = {
        borderRadius: "10px",
        padding: "11px 13px",
        border: "1px solid #E5EAE5",
        background: "#FFFFFF",
    };

    const labelStyle = {
        color: colors.green,
        fontWeight: "600",
        marginBottom: "7px",
    };

    const formatDateTime = (value) => {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString();
    };

    const getErrorMessage = (data, fallback) => {
        if (!data) return fallback;
        if (typeof data === "string") return data;
        if (data.detail) return data.detail;
        if (data.error) return data.error;

        return Object.entries(data)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(", ")
                    : typeof messages === "string"
                    ? messages
                    : JSON.stringify(messages);

                return `${field}: ${message}`;
            })
            .join(" | ") || fallback;
    };

    const fetchVisits = async () => {
        try {
            const response = await api.get("clinical/visits/");
            const data = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setVisits(data);
        } catch (err) {
            console.error(err);
            setError("Unable to load antenatal visits.");
        }
    };

    const fetchMothers = async () => {
        try {
            const response = await api.get("carehub/mothers/");
            const data = Array.isArray(response.data)
                ? response.data
                : response.data.mothers ||
                  response.data.results ||
                  [];

            setMothers(data);
        } catch (err) {
            console.error(err);
            setError("Unable to load registered mothers.");
        }
    };

    const fetchAppointments = async () => {
        try {
            const response = await api.get("appointments/staff/");
            const data = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setAppointments(data);
        } catch (err) {
            console.error(err);
            setError("Unable to load clinic appointments.");
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([
                fetchVisits(),
                fetchMothers(),
                fetchAppointments(),
            ]);

            setLoading(false);
        };

        loadData();
    }, []);

    const motherAppointments = appointments.filter((appointment) => (
        String(appointment.mother) === String(form.mother) &&
        appointment.status !== "cancelled" &&
        !appointment.is_deleted
    ));

    const availableAppointments = motherAppointments.filter(
        (appointment) => {
            return !visits.some((visit) => (
                String(visit.appointment) === String(appointment.id) &&
                String(visit.id) !== String(editingVisitId)
            ));
        }
    );

    const filteredVisits = visits.filter((visit) => {
        const query = visitSearch.trim().toLowerCase();
        if (!query) return true;

        return [
            visit.mother_name,
            visit.visit_date,
            visit.appointment_date,
            String(visit.id),
        ].some((value) => String(value || "").toLowerCase().includes(query));
    });

    const handleMotherChange = async (e) => {
        const motherId = e.target.value;

        setForm((previous) => ({
            ...previous,
            mother: motherId,
            pregnancy: "",
            appointment: "",
        }));

        setPregnancies([]);
        setError("");
        setSuccess("");

        if (!motherId) return;

        try {
            const response = await api.get(
                `carehub/mothers/${motherId}/`
            );

            setPregnancies(response.data.pregnancies || []);

            if (!response.data.pregnancies?.length) {
                setError("This mother has no pregnancy record yet.");
            }
        } catch (err) {
            console.error(err);
            setError("Unable to load this mother's pregnancy records.");
        }
    };

    const handleAppointmentChange = (e) => {
        const appointmentId = e.target.value;

        const selectedAppointment = appointments.find(
            (appointment) =>
                String(appointment.id) === String(appointmentId)
        );

        setForm((previous) => ({
            ...previous,
            appointment: appointmentId,
            pregnancy: selectedAppointment
                ? String(selectedAppointment.pregnancy)
                : "",
        }));

        setError("");
        setSuccess("");
    };

    const handleChange = (e) => {
        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const resetForm = () => {
        setForm({
            ...initialForm,
            visit_date: new Date().toISOString().split("T")[0],
        });

        setPregnancies([]);
        setEditingVisitId(null);
        setError("");
        setSuccess("");
    };

    const handleEdit = async (visit) => {
        setError("");
        setSuccess("");

        try {
            const response = await api.get(
                `carehub/mothers/${visit.mother}/`
            );

            setPregnancies(response.data.pregnancies || []);

            setForm({
                mother: String(visit.mother),
                pregnancy: String(visit.pregnancy),
                appointment: visit.appointment
                    ? String(visit.appointment)
                    : "",
                visit_date: visit.visit_date || "",
                gestational_age_weeks:
                    visit.gestational_age_weeks ?? "",
                gestational_age_days:
                    visit.gestational_age_days ?? "",
                blood_pressure: visit.blood_pressure || "",
                weight_kg: visit.weight_kg ?? "",
                fetal_heartbeat: visit.fetal_heartbeat || "",
                fundal_height_cm: visit.fundal_height_cm ?? "",
                symptoms: visit.symptoms || "",
                clinical_observations:
                    visit.clinical_observations || "",
                test_results: visit.test_results || "",
                treatment_plan: visit.treatment_plan || "",
                next_visit_date: visit.next_visit_date || "",
            });

            setEditingVisitId(visit.id);

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        } catch (err) {
            console.error(err);
            setError("Unable to load this visit for editing.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !form.mother ||
            !form.pregnancy ||
            (!editingVisitId && !form.appointment)
        ) {
            setError(
                "Please select a mother and pregnancy, and choose an appointment for a new visit."
            );
            return;
        }

        setSaving(true);

        const payload = {
            ...form,
            mother: Number(form.mother),
            pregnancy: Number(form.pregnancy),
            appointment: form.appointment
                ? Number(form.appointment)
                : null,

            gestational_age_weeks:
                form.gestational_age_weeks === ""
                    ? null
                    : Number(form.gestational_age_weeks),

            gestational_age_days:
                form.gestational_age_days === ""
                    ? null
                    : Number(form.gestational_age_days),

            weight_kg:
                form.weight_kg === ""
                    ? null
                    : Number(form.weight_kg),

            fundal_height_cm:
                form.fundal_height_cm === ""
                    ? null
                    : Number(form.fundal_height_cm),

            next_visit_date: form.next_visit_date || null,
        };

        try {
            if (editingVisitId) {
                await api.patch(
                    `clinical/visits/${editingVisitId}/`,
                    payload
                );

                setSuccess("Antenatal visit updated successfully!");
            } else {
                await api.post("clinical/visits/", payload);

                setSuccess("Antenatal visit recorded successfully!");
            }

            setForm({
                ...initialForm,
                visit_date: new Date().toISOString().split("T")[0],
            });

            setPregnancies([]);
            setEditingVisitId(null);

            await Promise.all([
                fetchVisits(),
                fetchAppointments(),
            ]);
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err.response?.data,
                    "Unable to save antenatal visit."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div
                    className="spinner-border"
                    style={{ color: colors.sage }}
                />

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading antenatal visits...
                </p>
            </div>
        );
    }

    const sectionTitle = {
        color: colors.green,
        fontWeight: "700",
    };

    const cardStyle = {
        border: "none",
        borderRadius: "18px",
        boxShadow: "0 5px 24px rgba(69,91,80,0.07)",
    };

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
                        style={{
                            color: colors.pink,
                            letterSpacing: "1px",
                        }}
                    >
                        MAMA CARE · CLINICAL RECORDS
                    </p>

                    <h2 className="fw-bold mb-2" style={sectionTitle}>
                        Antenatal Visits
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Record, review and manage mothers' antenatal visits.
                    </p>
                </div>

                {/* Summary cards */}
                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Recorded Visits",
                            value: visits.length,
                            color: colors.sageLight,
                            symbol: "V",
                        },
                        {
                            title: "Registered Mothers",
                            value: mothers.length,
                            color: colors.pinkLight,
                            symbol: "M",
                        },
                        {
                            title: editingVisitId
                                ? "Editing Record"
                                : "Record Status",
                            value: editingVisitId
                                ? "In progress"
                                : "Ready",
                            color: colors.lavenderLight,
                            symbol: "R",
                        },
                    ].map((item) => (
                        <div className="col-md-4" key={item.title}>
                            <div className="card h-100" style={cardStyle}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <p
                                                className="mb-2"
                                                style={{ color: colors.muted }}
                                            >
                                                {item.title}
                                            </p>

                                            <h4
                                                className="fw-bold mb-0"
                                                style={{ color: colors.green }}
                                            >
                                                {item.value}
                                            </h4>
                                        </div>

                                        <div
                                            className="rounded-4 d-flex align-items-center justify-content-center fw-bold"
                                            style={{
                                                width: "50px",
                                                height: "50px",
                                                background: item.color,
                                                color: colors.green,
                                                fontSize: "20px",
                                            }}
                                        >
                                            {item.symbol}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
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

                {/* Visit form */}
                <div className="card mb-5" style={cardStyle}>
                    <div
                        className="card-header border-0 p-4"
                        style={{
                            background: editingVisitId
                                ? colors.lavenderLight
                                : colors.sageLight,
                            borderRadius: "18px 18px 0 0",
                        }}
                    >
                        <h5 className="fw-bold mb-1" style={sectionTitle}>
                            {editingVisitId
                                ? "Edit Antenatal Visit"
                                : "Record New Antenatal Visit"}
                        </h5>

                        <small style={{ color: colors.muted }}>
                            Select a registered mother and appointment before
                            recording clinical information.
                        </small>
                    </div>

                    <div className="card-body p-3 p-md-4">
                        {editingVisitId && (
                            <div
                                className="rounded-3 p-3 mb-4"
                                style={{
                                    background: colors.lavenderLight,
                                    color: colors.green,
                                }}
                            >
                                You are editing an existing antenatal visit.
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {/* Mother and appointment */}
                            <div className="mb-4">
                                <h6 className="mb-3" style={sectionTitle}>
                                    1. Mother and Appointment Details
                                </h6>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label" style={labelStyle}>
                                            Select Mother *
                                        </label>

                                        <select
                                            className="form-select"
                                            style={inputStyle}
                                            value={form.mother}
                                            onChange={handleMotherChange}
                                            required
                                        >
                                            <option value="">Choose a mother</option>

                                            {mothers.map((mother) => (
                                                <option
                                                    key={mother.id}
                                                    value={mother.id}
                                                >
                                                    {mother.username}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label" style={labelStyle}>
                                            Select Appointment *
                                        </label>

                                        <select
                                            className="form-select"
                                            style={inputStyle}
                                            value={form.appointment}
                                            onChange={handleAppointmentChange}
                                            required
                                            disabled={!form.mother}
                                        >
                                            <option value="">
                                                Choose an appointment
                                            </option>

                                            {availableAppointments.map((appointment) => (
                                                <option
                                                    key={appointment.id}
                                                    value={appointment.id}
                                                >
                                                    {appointment.appointment_date}
                                                    {appointment.appointment_time
                                                        ? ` - ${appointment.appointment_time}`
                                                        : ""}
                                                    {" · "}
                                                    {appointment.status}
                                                </option>
                                            ))}

                                            {form.appointment &&
                                                !availableAppointments.some(
                                                    (appointment) =>
                                                        String(appointment.id) ===
                                                        String(form.appointment)
                                                ) && (
                                                    <option value={form.appointment}>
                                                        Appointment #{form.appointment}
                                                        {" (Current record)"}
                                                    </option>
                                                )}
                                        </select>

                                        <small style={{ color: colors.muted }}>
                                            Only this mother's available appointments are shown.
                                        </small>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label" style={labelStyle}>
                                            Pregnancy *
                                        </label>

                                        <select
                                            className="form-select"
                                            style={inputStyle}
                                            value={form.pregnancy}
                                            disabled
                                            required
                                        >
                                            <option value="">
                                                Select an appointment first
                                            </option>

                                            {pregnancies.map((pregnancy) => (
                                                <option
                                                    key={pregnancy.id}
                                                    value={pregnancy.id}
                                                >
                                                    Pregnancy #{pregnancy.id}
                                                    {" - Due "}
                                                    {pregnancy.due_date || "Not set"}
                                                </option>
                                            ))}
                                        </select>

                                        <small style={{ color: colors.muted }}>
                                            Automatically selected from the appointment.
                                        </small>
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Visit information */}
                            <div className="my-4">
                                <h6 className="mb-3" style={sectionTitle}>
                                    2. Visit Information
                                </h6>

                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Visit Date *
                                        </label>

                                        <input
                                            type="date"
                                            className="form-control"
                                            style={inputStyle}
                                            name="visit_date"
                                            value={form.visit_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Gestational Age (Weeks)
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            className="form-control"
                                            style={inputStyle}
                                            name="gestational_age_weeks"
                                            value={form.gestational_age_weeks}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Gestational Age (Days)
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            max="6"
                                            className="form-control"
                                            style={inputStyle}
                                            name="gestational_age_days"
                                            value={form.gestational_age_days}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Clinical measurements */}
                            <div className="my-4">
                                <h6 className="mb-3" style={sectionTitle}>
                                    3. Clinical Measurements
                                </h6>

                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Blood Pressure
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            style={inputStyle}
                                            name="blood_pressure"
                                            placeholder="e.g. 120/80"
                                            value={form.blood_pressure}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Weight (kg)
                                        </label>

                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="form-control"
                                            style={inputStyle}
                                            name="weight_kg"
                                            value={form.weight_kg}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Fetal Heartbeat
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            style={inputStyle}
                                            name="fetal_heartbeat"
                                            placeholder="e.g. 140 bpm"
                                            value={form.fetal_heartbeat}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Fundal Height (cm)
                                        </label>

                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="form-control"
                                            style={inputStyle}
                                            name="fundal_height_cm"
                                            value={form.fundal_height_cm}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label" style={labelStyle}>
                                            Next Visit Date
                                        </label>

                                        <input
                                            type="date"
                                            className="form-control"
                                            style={inputStyle}
                                            name="next_visit_date"
                                            value={form.next_visit_date}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Clinical notes */}
                            <div className="my-4">
                                <h6 className="mb-3" style={sectionTitle}>
                                    4. Clinical Notes and Care Plan
                                </h6>

                                <div className="row g-3">
                                    {[
                                        {
                                            label: "Symptoms",
                                            name: "symptoms",
                                            placeholder: "Record symptoms reported by the mother...",
                                        },
                                        {
                                            label: "Clinical Observations",
                                            name: "clinical_observations",
                                            placeholder: "Record clinical observations...",
                                        },
                                        {
                                            label: "Test Results",
                                            name: "test_results",
                                            placeholder: "Enter relevant test results...",
                                        },
                                        {
                                            label: "Treatment Plan",
                                            name: "treatment_plan",
                                            placeholder: "Record the planned care and treatment...",
                                        },
                                    ].map((field) => (
                                        <div className="col-12" key={field.name}>
                                            <label className="form-label" style={labelStyle}>
                                                {field.label}
                                            </label>

                                            <textarea
                                                className="form-control"
                                                style={inputStyle}
                                                rows="3"
                                                name={field.name}
                                                placeholder={field.placeholder}
                                                value={form[field.name]}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Form actions */}
                            <div className="d-flex flex-wrap gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="btn rounded-3 px-4 py-2"
                                    disabled={
                                        saving ||
                                        !form.mother ||
                                        !form.pregnancy ||
                                        (!editingVisitId && !form.appointment)
                                    }
                                    style={{
                                        background: colors.green,
                                        color: "#FFFFFF",
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingVisitId
                                        ? "Save Changes"
                                        : "Save Antenatal Visit"}
                                </button>

                                {editingVisitId && (
                                    <button
                                        type="button"
                                        className="btn rounded-3 px-4 py-2"
                                        onClick={resetForm}
                                        disabled={saving}
                                        style={{
                                            background: colors.pinkLight,
                                            color: "#B66D75",
                                            border: "none",
                                            fontWeight: "600",
                                        }}
                                    >
                                        Cancel Editing
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                {/* Professional clinical records register */}
                <div className="mb-4">
                    <p
                        className="fw-semibold small mb-1"
                        style={{
                            color: colors.pink,
                            letterSpacing: "1px",
                        }}
                    >
                        CLINICAL RECORDS
                    </p>

                    <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
                        <div>
                            <h4 className="fw-bold mb-1" style={sectionTitle}>
                                Recorded Antenatal Visits
                            </h4>

                            <p className="mb-0" style={{ color: colors.muted }}>
                                Review clinical records, appointment history and follow-up details.
                            </p>
                        </div>

                        <span
                            className="rounded-pill px-3 py-2 fw-semibold"
                            style={{
                                background: colors.sageLight,
                                color: colors.green,
                            }}
                        >
                            {visits.length} Records
                        </span>
                    </div>
                </div>

                <div
                    className="card border-0 shadow-sm"
                    style={{
                        borderRadius: "18px",
                        overflow: "hidden",
                    }}
                >
                    <div
                        className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 p-3 p-md-4"
                        style={{ borderBottom: "1px solid #EDF1ED" }}
                    >
                        <div>
                            <h5 className="fw-bold mb-1" style={sectionTitle}>
                                Antenatal Visit Register
                            </h5>

                            <small style={{ color: colors.muted }}>
                                Search, review and update antenatal records
                            </small>
                        </div>

                        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-2 w-100 w-lg-auto">
                            <input
                                type="search"
                                className="form-control"
                                aria-label="Search antenatal visit register"
                                placeholder="Search mother, date or record ID"
                                value={visitSearch}
                                onChange={(event) => setVisitSearch(event.target.value)}
                                style={{
                                    ...inputStyle,
                                    minWidth: "min(100%, 290px)",
                                }}
                            />
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    background: colors.lavenderLight,
                                    color: colors.green,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {filteredVisits.length} {filteredVisits.length === 1 ? "Visit" : "Visits"}
                            </span>
                        </div>
                    </div>

                    {filteredVisits.length === 0 ? (
                        <div className="text-center py-5 px-3">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold"
                                style={{
                                    width: "60px",
                                    height: "60px",
                                    background: colors.sageLight,
                                    color: colors.green,
                                    fontSize: "25px",
                                }}
                            >
                                +
                            </div>

                            <h6 className="fw-bold" style={sectionTitle}>
                                {visits.length === 0
                                    ? "No antenatal visits recorded yet"
                                    : "No visits match your search"}
                            </h6>

                            <p className="mb-0" style={{ color: colors.muted }}>
                                {visits.length === 0
                                    ? "New clinical visits will appear here after they are saved."
                                    : "Try searching by mother name, visit date, appointment date or record ID."}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="d-none d-xl-block table-responsive">
                                <table
                                    className="table table-hover align-middle mb-0"
                                    style={{ minWidth: "1100px" }}
                                >
                                    <thead>
                                        <tr
                                            style={{
                                                background: "#F5F8F5",
                                                color: colors.green,
                                                fontSize: "11px",
                                                letterSpacing: "0.5px",
                                            }}
                                        >
                                            <th className="px-4 py-3">MOTHER</th>
                                            <th className="py-3">APPOINTMENT</th>
                                            <th className="py-3">VISIT DETAILS</th>
                                            <th className="py-3">CLINICAL READINGS</th>
                                            <th className="py-3">NEXT VISIT</th>
                                            <th className="py-3">RECORD HISTORY</th>
                                            <th className="py-3 text-center">ACTION</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredVisits.map((visit) => (
                                            <tr
                                                key={visit.id}
                                                style={{
                                                    borderBottom: "1px solid #F0F2F0",
                                                }}
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="fw-bold" style={{ color: colors.green }}>
                                                        {visit.mother_name || "Unknown mother"}
                                                    </div>
                                                    <small style={{ color: colors.muted }}>
                                                        Record #{visit.id}
                                                    </small>
                                                </td>

                                                <td className="py-3">
                                                    {visit.appointment_date ? (
                                                        <>
                                                            <span
                                                                className="badge rounded-pill px-2 py-2"
                                                                style={{
                                                                    background: colors.sageLight,
                                                                    color: colors.green,
                                                                }}
                                                            >
                                                                Linked
                                                            </span>
                                                            <div className="small mt-2 fw-semibold">
                                                                {visit.appointment_date}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <span style={{ color: colors.muted }}>
                                                            {visit.appointment
                                                                ? `Appointment #${visit.appointment}`
                                                                : "No appointment"}
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3">
                                                    <div className="fw-semibold">
                                                        {visit.visit_date || "—"}
                                                    </div>
                                                    <small style={{ color: colors.muted }}>
                                                        {visit.gestational_age_weeks ?? "—"}
                                                        {" weeks "}
                                                        {visit.gestational_age_days ?? 0}
                                                        {" days"}
                                                    </small>
                                                </td>

                                                <td className="py-3">
                                                    <div className="mb-1">
                                                        <small style={{ color: colors.muted }}>BP:</small>{" "}
                                                        <span className="fw-semibold">
                                                            {visit.blood_pressure || "—"}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <small style={{ color: colors.muted }}>Weight:</small>{" "}
                                                        <span className="fw-semibold">
                                                            {visit.weight_kg
                                                                ? `${visit.weight_kg} kg`
                                                                : "—"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="py-3">
                                                    {visit.next_visit_date ? (
                                                        <span
                                                            className="badge rounded-pill px-3 py-2"
                                                            style={{
                                                                background: colors.pinkLight,
                                                                color: "#A65F79",
                                                            }}
                                                        >
                                                            {visit.next_visit_date}
                                                        </span>
                                                    ) : (
                                                        <span style={{ color: colors.muted }}>
                                                            Not scheduled
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3">
                                                    <div className="small mb-2">
                                                        <span style={{ color: colors.muted }}>
                                                            Created by
                                                        </span>
                                                        <div className="fw-semibold">
                                                            {visit.created_by_name || "—"}
                                                        </div>
                                                        <span style={{ color: colors.muted }}>
                                                            {formatDateTime(visit.created_at)}
                                                        </span>
                                                    </div>

                                                    <div className="small">
                                                        <span style={{ color: colors.muted }}>
                                                            Last updated by
                                                        </span>
                                                        <div className="fw-semibold">
                                                            {visit.updated_by_name || "—"}
                                                        </div>
                                                        <span style={{ color: colors.muted }}>
                                                            {formatDateTime(visit.updated_at)}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="py-3 text-center">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm rounded-3 px-3"
                                                        onClick={() => handleEdit(visit)}
                                                        disabled={saving}
                                                        style={{
                                                            background: colors.lavenderLight,
                                                            color: colors.green,
                                                            border: "none",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Tablet table */}
                            <div className="d-none d-md-block d-xl-none table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ background: "#F5F8F5", color: colors.green }}>
                                            <th className="px-3 py-3">Mother / Visit</th>
                                            <th className="py-3">Clinical Readings</th>
                                            <th className="py-3">Next Visit</th>
                                            <th className="py-3">Record History</th>
                                            <th className="py-3">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredVisits.map((visit) => (
                                            <tr key={visit.id}>
                                                <td className="px-3 py-3">
                                                    <div className="fw-bold" style={{ color: colors.green }}>
                                                        {visit.mother_name || "Unknown mother"}
                                                    </div>
                                                    <small style={{ color: colors.muted }}>
                                                        Visit: {visit.visit_date || "—"}
                                                    </small>
                                                    <div className="small mt-1">
                                                        Appointment: {visit.appointment_date || "—"}
                                                    </div>
                                                    <small style={{ color: colors.muted }}>
                                                        {visit.gestational_age_weeks ?? "—"} weeks{" "}
                                                        {visit.gestational_age_days ?? 0} days
                                                    </small>
                                                </td>

                                                <td className="py-3 small">
                                                    <div>BP: {visit.blood_pressure || "—"}</div>
                                                    <div>
                                                        Weight: {visit.weight_kg
                                                            ? `${visit.weight_kg} kg`
                                                            : "—"}
                                                    </div>
                                                </td>

                                                <td className="py-3 small">
                                                    {visit.next_visit_date || "Not scheduled"}
                                                </td>

                                                <td className="py-3 small">
                                                    <div>Created: {visit.created_by_name || "—"}</div>
                                                    <div style={{ color: colors.muted }}>
                                                        {formatDateTime(visit.created_at)}
                                                    </div>
                                                    <div className="mt-2">
                                                        Updated: {visit.updated_by_name || "—"}
                                                    </div>
                                                    <div style={{ color: colors.muted }}>
                                                        {formatDateTime(visit.updated_at)}
                                                    </div>
                                                </td>

                                                <td className="py-3">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm rounded-3"
                                                        onClick={() => handleEdit(visit)}
                                                        disabled={saving}
                                                        style={{
                                                            background: colors.lavenderLight,
                                                            color: colors.green,
                                                            border: "none",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="d-md-none p-3">
                                {filteredVisits.map((visit) => (
                                    <div
                                        key={visit.id}
                                        className="mb-3 p-3"
                                        style={{
                                            border: "1px solid #E9EFEA",
                                            borderRadius: "15px",
                                            background: "#FFFFFF",
                                        }}
                                    >
                                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                                            <div>
                                                <h6 className="fw-bold mb-1" style={{ color: colors.green }}>
                                                    {visit.mother_name || "Unknown mother"}
                                                </h6>
                                                <small style={{ color: colors.muted }}>
                                                    Clinical record #{visit.id}
                                                </small>
                                            </div>

                                            <span
                                                className="badge rounded-pill"
                                                style={{
                                                    background: colors.sageLight,
                                                    color: colors.green,
                                                }}
                                            >
                                                Recorded
                                            </span>
                                        </div>

                                        <div className="row g-3">
                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Appointment</small>
                                                <div className="small fw-semibold">
                                                    {visit.appointment_date ||
                                                        (visit.appointment
                                                            ? `#${visit.appointment}`
                                                            : "—")}
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Visit Date</small>
                                                <div className="small fw-semibold">
                                                    {visit.visit_date || "—"}
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Gestational Age</small>
                                                <div className="small fw-semibold">
                                                    {visit.gestational_age_weeks ?? "—"} weeks{" "}
                                                    {visit.gestational_age_days ?? 0} days
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Blood Pressure</small>
                                                <div className="small fw-semibold">
                                                    {visit.blood_pressure || "—"}
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Weight</small>
                                                <div className="small fw-semibold">
                                                    {visit.weight_kg
                                                        ? `${visit.weight_kg} kg`
                                                        : "—"}
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small style={{ color: colors.muted }}>Next Visit</small>
                                                <div className="small fw-semibold">
                                                    {visit.next_visit_date || "Not scheduled"}
                                                </div>
                                            </div>
                                        </div>

                                        <div
                                            className="mt-3 pt-3 small"
                                            style={{ borderTop: "1px solid #EDF1ED" }}
                                        >
                                            <div className="mb-2">
                                                <span style={{ color: colors.muted }}>Created by:</span>{" "}
                                                <strong>{visit.created_by_name || "—"}</strong>
                                            </div>

                                            <div className="mb-2">
                                                <span style={{ color: colors.muted }}>Date created:</span>{" "}
                                                {formatDateTime(visit.created_at)}
                                            </div>

                                            <div className="mb-2">
                                                <span style={{ color: colors.muted }}>Last updated by:</span>{" "}
                                                <strong>{visit.updated_by_name || "—"}</strong>
                                            </div>

                                            <div>
                                                <span style={{ color: colors.muted }}>Last updated:</span>{" "}
                                                {formatDateTime(visit.updated_at)}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-sm rounded-3 w-100 mt-3 py-2"
                                            onClick={() => handleEdit(visit)}
                                            disabled={saving}
                                            style={{
                                                background: colors.lavenderLight,
                                                color: colors.green,
                                                border: "none",
                                                fontWeight: "600",
                                            }}
                                        >
                                            Edit Clinical Record
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-5">
                    <p className="small" style={{ color: colors.muted }}>
                        Mama Care · Supporting healthier mothers and babies
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ClinicalVisits;
