
import { useEffect, useState } from "react";
import api from "../api/axios";

function ClinicalVisits() {
    const [visits, setVisits] = useState([]);
    const [mothers, setMothers] = useState([]);
    const [pregnancies, setPregnancies] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingVisitId, setEditingVisitId] = useState(null);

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
        if (!value) return "-";
        return new Date(value).toLocaleString();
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
            setMothers(response.data.mothers || []);
        } catch (err) {
            console.error(err);
            setError("Unable to load registered mothers.");
        }
    };

    useEffect(() => {
        const loadData = async () => {
            await Promise.all([fetchVisits(), fetchMothers()]);
            setLoading(false);
        };

        loadData();
    }, []);

    const handleMotherChange = async (e) => {
        const motherId = e.target.value;

        setForm((previous) => ({
            ...previous,
            mother: motherId,
            pregnancy: "",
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
                visit_date: visit.visit_date || "",
                gestational_age_weeks: visit.gestational_age_weeks ?? "",
                gestational_age_days: visit.gestational_age_days ?? "",
                blood_pressure: visit.blood_pressure || "",
                weight_kg: visit.weight_kg ?? "",
                fetal_heartbeat: visit.fetal_heartbeat || "",
                fundal_height_cm: visit.fundal_height_cm ?? "",
                symptoms: visit.symptoms || "",
                clinical_observations: visit.clinical_observations || "",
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
        setSaving(true);

        const payload = {
            ...form,
            mother: Number(form.mother),
            pregnancy: Number(form.pregnancy),

            gestational_age_weeks:
                form.gestational_age_weeks === ""
                    ? null
                    : Number(form.gestational_age_weeks),

            gestational_age_days:
                form.gestational_age_days === ""
                    ? null
                    : Number(form.gestational_age_days),

            weight_kg: form.weight_kg || null,
            fundal_height_cm: form.fundal_height_cm || null,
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

            await fetchVisits();
        } catch (err) {
            console.error(err);

            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.detail ||
                      JSON.stringify(data) ||
                      "Unable to save antenatal visit."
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
                ></div>

                <p className="mt-3" style={{ color: colors.muted }}>
                    Loading antenatal visits...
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

                {/* Page heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · CLINICAL RECORDS
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Antenatal Visits 🩺
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Record, review and update mothers' antenatal visits.
                    </p>
                </div>

                {/* Summary cards */}
                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Recorded Visits",
                            value: visits.length,
                            icon: "🩺",
                            color: colors.sageLight,
                        },
                        {
                            title: "Registered Mothers",
                            value: mothers.length,
                            icon: "🤰",
                            color: colors.pinkLight,
                        },
                        {
                            title: editingVisitId ? "Editing Record" : "Record Status",
                            value: editingVisitId ? "In progress" : "Ready",
                            icon: editingVisitId ? "✏️" : "✅",
                            color: colors.lavenderLight,
                        },
                    ].map((item) => (
                        <div className="col-md-4" key={item.title}>
                            <div className="card border-0 shadow-sm rounded-4 h-100">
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
                                            className="rounded-4 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "52px",
                                                height: "52px",
                                                background: item.color,
                                                fontSize: "1.6rem",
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
                <div className="card border-0 shadow-sm rounded-4 mb-5">
                    <div
                        className="card-header border-0 rounded-top-4 p-4"
                        style={{
                            background: editingVisitId
                                ? colors.lavenderLight
                                : colors.sageLight,
                        }}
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
                                {editingVisitId ? "✏️" : "➕"}
                            </div>

                            <div>
                                <h5
                                    className="fw-bold mb-1"
                                    style={{ color: colors.green }}
                                >
                                    {editingVisitId
                                        ? "Edit Antenatal Visit"
                                        : "Record New Antenatal Visit"}
                                </h5>

                                <small style={{ color: colors.muted }}>
                                    {editingVisitId
                                        ? "Update the existing clinical record."
                                        : "Enter the mother's clinical information and visit details."}
                                </small>
                            </div>
                        </div>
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
                                Make your changes and save them below.
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {/* Mother and pregnancy */}
                            <div className="mb-4">
                                <h6
                                    className="fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
                                    1. Mother and Pregnancy Details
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
                                            <option value="">
                                                Choose a mother
                                            </option>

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
                                            Select Pregnancy *
                                        </label>

                                        <select
                                            className="form-select"
                                            style={inputStyle}
                                            name="pregnancy"
                                            value={form.pregnancy}
                                            onChange={handleChange}
                                            required
                                            disabled={!pregnancies.length}
                                        >
                                            <option value="">
                                                Choose pregnancy
                                            </option>

                                            {pregnancies.map((pregnancy) => (
                                                <option
                                                    key={pregnancy.id}
                                                    value={pregnancy.id}
                                                >
                                                    Pregnancy #{pregnancy.id} -
                                                    Due {pregnancy.due_date}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Visit information */}
                            <div className="my-4">
                                <h6
                                    className="fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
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
                                <h6
                                    className="fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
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
                                <h6
                                    className="fw-bold mb-3"
                                    style={{ color: colors.green }}
                                >
                                    4. Clinical Notes and Care Plan
                                </h6>

                                <div className="row g-3">
                                    <div className="col-12">
                                        <label className="form-label" style={labelStyle}>
                                            Symptoms
                                        </label>

                                        <textarea
                                            className="form-control"
                                            style={inputStyle}
                                            rows="3"
                                            name="symptoms"
                                            placeholder="Record symptoms reported by the mother..."
                                            value={form.symptoms}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" style={labelStyle}>
                                            Clinical Observations
                                        </label>

                                        <textarea
                                            className="form-control"
                                            style={inputStyle}
                                            rows="3"
                                            name="clinical_observations"
                                            placeholder="Record clinical observations..."
                                            value={form.clinical_observations}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" style={labelStyle}>
                                            Test Results
                                        </label>

                                        <textarea
                                            className="form-control"
                                            style={inputStyle}
                                            rows="3"
                                            name="test_results"
                                            placeholder="Enter relevant test results..."
                                            value={form.test_results}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" style={labelStyle}>
                                            Treatment Plan
                                        </label>

                                        <textarea
                                            className="form-control"
                                            style={inputStyle}
                                            rows="3"
                                            name="treatment_plan"
                                            placeholder="Record the planned care and treatment..."
                                            value={form.treatment_plan}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Form actions */}
                            <div className="d-flex flex-wrap gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="btn rounded-3 px-4 py-2"
                                    disabled={saving || !pregnancies.length}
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

                {/* Recorded visits */}
                <div className="mb-3">
                    <h4
                        className="fw-bold mb-1"
                        style={{ color: colors.green }}
                    >
                        Recorded Antenatal Visits
                    </h4>

                    <p style={{ color: colors.muted }}>
                        Review and update previously recorded clinical visits.
                    </p>
                </div>

                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body p-3 p-md-4">
                        {visits.length === 0 ? (
                            <div className="text-center py-5">
                                <div style={{ fontSize: "3rem" }}>🩺</div>

                                <h6
                                    className="fw-bold mt-3"
                                    style={{ color: colors.green }}
                                >
                                    No antenatal visits recorded yet
                                </h6>

                                <p
                                    className="mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    New clinical visits will appear here.
                                </p>
                            </div>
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
                                            <th className="py-3">Mother</th>
                                            <th className="py-3">Visit Date</th>
                                            <th className="py-3">Gestational Age</th>
                                            <th className="py-3">Blood Pressure</th>
                                            <th className="py-3">Weight (kg)</th>
                                            <th className="py-3">Next Visit</th>
                                            <th className="py-3">Created By</th>
                                            <th className="py-3">Date Created</th>
                                            <th className="py-3">Last Updated By</th>
                                            <th className="py-3">Last Updated</th>
                                            <th className="py-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {visits.map((visit) => (
                                            <tr key={visit.id}>
                                                <td className="fw-semibold">
                                                    {visit.mother_name || "—"}
                                                </td>

                                                <td>{visit.visit_date}</td>

                                                <td>
                                                    {visit.gestational_age_weeks ?? "-"}
                                                    {" weeks "}
                                                    {visit.gestational_age_days ?? 0}
                                                    {" days"}
                                                </td>

                                                <td>{visit.blood_pressure || "—"}</td>
                                                <td>{visit.weight_kg || "—"}</td>
                                                <td>{visit.next_visit_date || "—"}</td>
                                                <td>{visit.created_by_name || "—"}</td>
                                                <td>{formatDateTime(visit.created_at)}</td>
                                                <td>{visit.updated_by_name || "—"}</td>
                                                <td>{formatDateTime(visit.updated_at)}</td>

                                                <td>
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

export default ClinicalVisits;
