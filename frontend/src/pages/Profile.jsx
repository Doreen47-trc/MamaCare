
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import authService from "../auth/authService";

function Profile() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        full_name: "",
        date_of_birth: "",
        county: "",
        town: "",
        emergency_contact_name: "",
        emergency_contact_phone: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingAccount, setDeletingAccount] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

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

    const labelStyle = {
        color: colors.green,
        fontWeight: "600",
        marginBottom: "7px",
    };

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("profiles/me/");

                setFormData({
                    full_name: response.data.full_name || "",
                    date_of_birth: response.data.date_of_birth || "",
                    county: response.data.county || "",
                    town: response.data.town || "",
                    emergency_contact_name:
                        response.data.emergency_contact_name || "",
                    emergency_contact_phone:
                        response.data.emergency_contact_phone || "",
                });
            } catch (err) {
                console.error("Profile loading error:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load your profile. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));

        setMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.patch("profiles/me/", {
                ...formData,
                date_of_birth: formData.date_of_birth || null,
            });

            setFormData({
                full_name: response.data.full_name || "",
                date_of_birth: response.data.date_of_birth || "",
                county: response.data.county || "",
                town: response.data.town || "",
                emergency_contact_name:
                    response.data.emergency_contact_name || "",
                emergency_contact_phone:
                    response.data.emergency_contact_phone || "",
            });

            setMessage("Your profile has been saved successfully.");
        } catch (err) {
            console.error("Profile update error:", err);

            const data = err.response?.data;

            if (data && typeof data === "object") {
                setError(
                    data.detail ||
                    Object.entries(data)
                        .map(([field, messages]) =>
                            `${field}: ${
                                Array.isArray(messages)
                                    ? messages.join(", ")
                                    : messages
                            }`
                        )
                        .join(" | ") ||
                    "Unable to update your profile. Please try again."
                );
            } else {
                setError("Unable to update your profile. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        const confirmed = window.confirm(
            "Delete your account? Your login and personal details will be removed. Some medical records may be retained in anonymized form."
        );

        if (!confirmed) return;

        setDeletingAccount(true);
        setError("");

        try {
            await api.delete("accounts/me/");

            authService.logout();
            navigate("/", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete your account. Please try again."
            );
        } finally {
            setDeletingAccount(false);
        }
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
                    Loading your profile...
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

                {/* Back button */}
                <button
                    className="btn rounded-3 mb-4 px-3"
                    onClick={() => navigate("/mother-dashboard")}
                    style={{
                        background: colors.sageLight,
                        color: colors.green,
                        border: "none",
                        fontWeight: "600",
                    }}
                >
                    ← Back to My Home
                </button>

                {/* Page heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · YOUR PERSONAL DETAILS
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        My Personal Profile
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Keep your personal information and emergency
                        contact details up to date.
                    </p>
                </div>

                {/* Profile introduction */}
                <div
                    className="card border-0 shadow-sm rounded-4 mb-4"
                    style={{ background: colors.sageLight }}
                >
                    <div className="card-body p-4">
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{
                                    width: "65px",
                                    height: "65px",
                                    background: "#FFFFFF",
                                    fontSize: "2rem",
                                    flexShrink: 0,
                                }}
                            >

                            </div>

                            <div>
                                <h5
                                    className="fw-bold mb-1"
                                    style={{ color: colors.green }}
                                >
                                    {formData.full_name || "Welcome, Mama!"}
                                </h5>

                                <p
                                    className="mb-0 small"
                                    style={{ color: colors.muted }}
                                >
                                    Your information helps us support your
                                    maternal healthcare journey.
                                </p>
                            </div>
                        </div>
                    </div>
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

                {/* Profile form */}
                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body p-3 p-md-5">

                        <form onSubmit={handleSubmit}>

                            {/* Personal information */}
                            <div className="mb-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center"
                                        style={{
                                            width: "45px",
                                            height: "45px",
                                            background: colors.pinkLight,
                                            fontSize: "1.4rem",
                                        }}
                                    >

                                    </div>

                                    <div>
                                        <h5
                                            className="fw-bold mb-1"
                                            style={{ color: colors.green }}
                                        >
                                            Personal Information
                                        </h5>

                                        <small style={{ color: colors.muted }}>
                                            Your basic personal details.
                                        </small>
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-12">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            Full Name
                                        </label>

                                        <input
                                            type="text"
                                            name="full_name"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your full name"
                                            value={formData.full_name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            Date of Birth
                                        </label>

                                        <input
                                            type="date"
                                            name="date_of_birth"
                                            className="form-control"
                                            style={inputStyle}
                                            value={formData.date_of_birth}
                                            onChange={handleChange}
                                            max={new Date().toISOString().split("T")[0]}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            County
                                        </label>

                                        <input
                                            type="text"
                                            name="county"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your county"
                                            value={formData.county}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            Town
                                        </label>

                                        <input
                                            type="text"
                                            name="town"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter your town"
                                            value={formData.town}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr style={{ borderColor: "#E5EAE5" }} />

                            {/* Emergency contact */}
                            <div className="my-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center"
                                        style={{
                                            width: "45px",
                                            height: "45px",
                                            background: colors.lavenderLight,
                                            fontSize: "1.4rem",
                                        }}
                                    >

                                    </div>

                                    <div>
                                        <h5
                                            className="fw-bold mb-1"
                                            style={{ color: colors.green }}
                                        >
                                            Emergency Contact
                                        </h5>

                                        <small style={{ color: colors.muted }}>
                                            Someone who can be contacted when
                                            you need assistance.
                                        </small>
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            Contact Person's Name
                                        </label>

                                        <input
                                            type="text"
                                            name="emergency_contact_name"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter contact person's name"
                                            value={formData.emergency_contact_name}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label
                                            className="form-label"
                                            style={labelStyle}
                                        >
                                            Contact Phone Number
                                        </label>

                                        <input
                                            type="tel"
                                            name="emergency_contact_phone"
                                            className="form-control"
                                            style={inputStyle}
                                            placeholder="Enter phone number"
                                            value={formData.emergency_contact_phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Save button */}
                            <div className="mt-4 pt-3">
                                <button
                                    type="submit"
                                    className="btn rounded-pill px-5 py-2"
                                    disabled={saving}
                                    style={{
                                        background: colors.green,
                                        color: "#FFFFFF",
                                        border: "none",
                                        fontWeight: "600",
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Changes "}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="mt-4 text-end">
                    <button
                        type="button"
                        className="btn btn-outline-danger rounded-pill px-4"
                        onClick={handleDeleteAccount}
                        disabled={deletingAccount}
                    >
                        {deletingAccount
                            ? "Deleting account..."
                            : "Delete My Account"}
                    </button>
                </div>

                {/* Footer */}
                <div className="text-center mt-5">
                    <p
                        className="small"
                        style={{ color: colors.muted }}
                    >
                        Mama Care · Caring for mothers, nurturing tomorrow.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Profile;
