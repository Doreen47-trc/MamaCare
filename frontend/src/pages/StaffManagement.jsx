
import { useEffect, useState } from "react";
import api from "../api/axios";

function StaffManagement() {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingStaffId, setUpdatingStaffId] = useState(null);
    const [deletingStaffId, setDeletingStaffId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone_number: "",
        password: "",
        staff_role: "nurse",
        registration_number: "",
        is_active: true,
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

    const loadStaff = async () => {
        try {
            setLoading(true);

            const response = await api.get("/carehub/staff/");

            const staffData = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setStaff(staffData);
            setError("");
        } catch (err) {
            console.error("Error loading staff:", err);
            setError("Unable to load staff members.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            loadStaff();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await api.post("/carehub/staff/", formData);

            setSuccess("Staff member registered successfully!");

            setFormData({
                username: "",
                email: "",
                phone_number: "",
                password: "",
                staff_role: "nurse",
                registration_number: "",
                is_active: true,
            });

            await loadStaff();
        } catch (err) {
            const data = err.response?.data;

            if (data && typeof data === "object") {
                setError(
                    Object.entries(data)
                        .map(([field, messages]) =>
                            `${field}: ${
                                Array.isArray(messages)
                                    ? messages.join(", ")
                                    : messages
                            }`
                        )
                        .join(" | ")
                );
            } else {
                setError("Unable to register staff member. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    const toggleStaffStatus = async (member) => {
        setError("");
        setSuccess("");
        setUpdatingStaffId(member.id);

        try {
            await api.patch(`/carehub/staff/${member.id}/`, {
                is_active: !member.is_active,
            });

            setSuccess("Staff status updated successfully!");
            await loadStaff();
        } catch (err) {
            console.error("Error updating staff status:", err);
            setError("Unable to update staff status.");
        } finally {
            setUpdatingStaffId(null);
        }
    };

    const deleteStaffMember = async (member) => {
        if (member.is_active) {
            setError("Deactivate this staff member before deleting their account.");
            return;
        }

        const confirmed = window.confirm(
            `Delete inactive staff member ${member.staff_name} and their sign-in account?`
        );
        if (!confirmed) return;

        setError("");
        setSuccess("");
        setDeletingStaffId(member.id);

        try {
            await api.delete(`/carehub/staff/${member.id}/`);
            setSuccess("Inactive staff account deleted successfully.");
            await loadStaff();
        } catch (err) {
            console.error("Error deleting staff:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to delete this staff account."
            );
        } finally {
            setDeletingStaffId(null);
        }
    };

    const activeStaff = staff.filter((member) => member.is_active).length;
    const inactiveStaff = staff.filter((member) => !member.is_active).length;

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
                        MAMA CARE · CLINIC ADMINISTRATION
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Staff Management
                    </h2>

                    <p style={{ color: colors.muted }}>
                        Register and manage healthcare staff at your facility.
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

                {/* Staff statistics */}
                <div className="row g-3 mb-4">
                    {[
                        {
                            title: "Total Staff",
                            value: staff.length,
                            icon: "",
                            color: colors.sageLight,
                        },
                        {
                            title: "Active Staff",
                            value: activeStaff,
                            icon: "",
                            color: colors.pinkLight,
                        },
                        {
                            title: "Inactive Staff",
                            value: inactiveStaff,
                            icon: "",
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
                                                width: "55px",
                                                height: "55px",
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

                {/* Register staff */}
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div
                        className="card-header border-0 rounded-top-4 py-3 px-4"
                        style={{ background: colors.sageLight }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-3 d-flex align-items-center justify-content-center"
                                style={{
                                    width: "43px",
                                    height: "43px",
                                    background: "#FFFFFF",
                                    fontSize: "1.4rem",
                                }}
                            >

                            </div>

                            <div>
                                <h5
                                    className="fw-bold mb-0"
                                    style={{ color: colors.green }}
                                >
                                    Register New Staff Member
                                </h5>

                                <small style={{ color: colors.muted }}>
                                    Add a healthcare professional to your facility.
                                </small>
                            </div>
                        </div>
                    </div>

                    <div className="card-body p-4">
                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter email address"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Phone Number
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone_number"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter phone number"
                                        value={formData.phone_number}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Temporary Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter temporary password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength="8"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Staff Role
                                    </label>

                                    <select
                                        name="staff_role"
                                        className="form-select"
                                        style={inputStyle}
                                        value={formData.staff_role}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="nurse">Nurse</option>
                                        <option value="midwife">Midwife</option>
                                        <option value="doctor">Doctor</option>
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label" style={labelStyle}>
                                        Registration Number
                                    </label>

                                    <input
                                        type="text"
                                        name="registration_number"
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder="Enter registration number"
                                        value={formData.registration_number}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-12 mt-4">
                                    <button
                                        type="submit"
                                        className="btn rounded-3 px-4 py-2"
                                        disabled={saving}
                                        style={{
                                            background: colors.green,
                                            color: "#FFFFFF",
                                            border: "none",
                                            fontWeight: "600",
                                        }}
                                    >
                                        {saving
                                            ? "Registering..."
                                            : "＋ Register Staff Member"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Registered staff */}
                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-header border-0 rounded-top-4 py-3 px-4">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <div>
                                <h5
                                    className="fw-bold mb-1"
                                    style={{ color: colors.green }}
                                >
                                    Registered Staff Members
                                </h5>

                                <p
                                    className="small mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Manage your facility's healthcare team.
                                </p>
                            </div>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    background: colors.lavenderLight,
                                    color: colors.green,
                                }}
                            >
                                {staff.length} staff member(s)
                            </span>
                        </div>
                    </div>

                    <div className="card-body p-3 p-md-4">
                        {loading ? (
                            <div className="text-center py-4">
                                <div
                                    className="spinner-border"
                                    style={{ color: colors.sage }}
                                ></div>

                                <p className="mt-3" style={{ color: colors.muted }}>
                                    Loading staff members...
                                </p>
                            </div>
                        ) : staff.length === 0 ? (
                            <div className="text-center py-5">
                                <div style={{ fontSize: "3rem" }}></div>

                                <h6
                                    className="fw-bold mt-3"
                                    style={{ color: colors.green }}
                                >
                                    No staff members yet
                                </h6>

                                <p
                                    className="mb-0"
                                    style={{ color: colors.muted }}
                                >
                                    Register your first healthcare professional above.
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
                                            <th className="py-3">Staff Member</th>
                                            <th className="py-3">Email</th>
                                            <th className="py-3">Role</th>
                                            <th className="py-3">Registration No.</th>
                                            <th className="py-3">Status</th>
                                            <th className="py-3">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {staff.map((member) => (
                                            <tr key={member.id}>
                                                <td className="fw-semibold">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center"
                                                            style={{
                                                                width: "38px",
                                                                height: "38px",
                                                                background: colors.lavenderLight,
                                                                color: colors.green,
                                                                fontWeight: "bold",
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            {(member.staff_name || "S")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <span style={{ color: colors.green }}>
                                                            {member.staff_name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td style={{ color: colors.muted }}>
                                                    {member.staff_email || "—"}
                                                </td>

                                                <td>
                                                    <span
                                                        className="text-capitalize"
                                                        style={{ color: colors.green }}
                                                    >
                                                        {member.staff_role}
                                                    </span>
                                                </td>

                                                <td style={{ color: colors.muted }}>
                                                    {member.registration_number || "—"}
                                                </td>

                                                <td>
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            background: member.is_active
                                                                ? colors.sageLight
                                                                : colors.pinkLight,
                                                            color: member.is_active
                                                                ? "#527C61"
                                                                : "#B66D75",
                                                        }}
                                                    >
                                                        {member.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        className="btn btn-sm rounded-3"
                                                        disabled={updatingStaffId === member.id}
                                                        onClick={() =>
                                                            toggleStaffStatus(member)
                                                        }
                                                        style={{
                                                            background: member.is_active
                                                                ? colors.pinkLight
                                                                : colors.sageLight,
                                                            color: member.is_active
                                                                ? "#B66D75"
                                                                : colors.green,
                                                            border: "none",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        {updatingStaffId === member.id
                                                            ? "Updating..."
                                                            : member.is_active
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>
                                                    {!member.is_active && (
                                                        <button
                                                            className="btn btn-sm rounded-3"
                                                            disabled={
                                                                deletingStaffId === member.id
                                                            }
                                                            onClick={() =>
                                                                deleteStaffMember(member)
                                                            }
                                                            style={{
                                                                background: colors.pinkLight,
                                                                color: "#B66D75",
                                                                border: "none",
                                                                fontWeight: "600",
                                                            }}
                                                        >
                                                            {deletingStaffId === member.id
                                                                ? "Deleting..."
                                                                : "Delete"}
                                                        </button>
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
                        Mama Care · Supporting healthier mothers and babies
                    </p>
                </div>
            </div>
        </div>
    );
}

export default StaffManagement;
