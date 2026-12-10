
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function ClinicMothers() {
    const [mothers, setMothers] = useState([]);
    const [facility, setFacility] = useState("");
    const [totalMothers, setTotalMothers] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // Registration panel
    const [showRegistration, setShowRegistration] = useState(false);
    const [registrationType, setRegistrationType] = useState("new");

    // Existing mother registration
    const [availableMothers, setAvailableMothers] = useState([]);
    const [motherSearch, setMotherSearch] = useState("");
    const [selectedMother, setSelectedMother] = useState(null);
    const [existingNotes, setExistingNotes] = useState("");
    const [loadingAvailable, setLoadingAvailable] = useState(false);

    // New mother registration
    const [newMother, setNewMother] = useState({
        username: "",
        email: "",
        phone_number: "",
        password: "",
        confirmPassword: "",
        notes: "",
    });

    const [registering, setRegistering] = useState(false);
    const [registrationError, setRegistrationError] = useState("");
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

    // Load registered mothers
    const fetchMothers = async () => {
        try {
            const response = await api.get("carehub/mothers/");

            setMothers(response.data.mothers || []);
            setFacility(response.data.facility || "");
            setTotalMothers(response.data.total_mothers || 0);
            setError("");
        } catch (err) {
            console.error("Error loading mothers:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load registered mothers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            fetchMothers();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    // Search for existing mother accounts
    const fetchAvailableMothers = async () => {
        if (!motherSearch.trim()) {
            setRegistrationError("Enter a username, email or phone number to search.");
            return;
        }

        setLoadingAvailable(true);
        setRegistrationError("");
        setAvailableMothers([]);
        setSelectedMother(null);

        try {
            const response = await api.get(
                "carehub/available-mothers/",
                {
                    params: {
                        search: motherSearch.trim(),
                    },
                }
            );

            setAvailableMothers(response.data.mothers || []);
        } catch (err) {
            console.error("Error searching mothers:", err);
            setRegistrationError(
                err.response?.data?.detail ||
                "Unable to search for mothers."
            );
        } finally {
            setLoadingAvailable(false);
        }
    };

    // Register an existing mother
    const handleExistingRegistration = async (e) => {
        e.preventDefault();

        if (!selectedMother) {
            setRegistrationError("Please select a mother first.");
            return;
        }

        setRegistering(true);
        setRegistrationError("");

        try {
            const response = await api.post(
                "carehub/registrations/",
                {
                    mother: selectedMother.id,
                    notes: existingNotes,
                }
            );

            setSuccess(
                response.data.message ||
                "Mother registered successfully."
            );

            closeRegistration();
            await fetchMothers();
        } catch (err) {
            console.error("Registration error:", err);
            setRegistrationError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to register this mother."
            );
        } finally {
            setRegistering(false);
        }
    };

    // Register a completely new mother
    const handleNewRegistration = async (e) => {
        e.preventDefault();
        setRegistrationError("");
        setSuccess("");

        if (newMother.password.length < 8) {
            setRegistrationError("Password must contain at least 8 characters.");
            return;
        }

        if (newMother.password !== newMother.confirmPassword) {
            setRegistrationError("The passwords do not match.");
            return;
        }

        setRegistering(true);

        try {
            const response = await api.post(
                "carehub/mothers/register/",
                {
                    username: newMother.username.trim(),
                    email: newMother.email.trim(),
                    phone_number: newMother.phone_number.trim(),
                    password: newMother.password,
                    notes: newMother.notes,
                }
            );

            setSuccess(
                response.data.message ||
                "New mother account created and registered successfully!"
            );

            closeRegistration();
            await fetchMothers();
        } catch (err) {
            console.error("New mother registration error:", err);

            const data = err.response?.data;

            const firstError = data
                ? Object.values(data).flat()[0]
                : null;

            setRegistrationError(
                typeof firstError === "string"
                    ? firstError
                    : "Unable to create the mother account. Check the details and try again."
            );
        } finally {
            setRegistering(false);
        }
    };

    const closeRegistration = () => {
        setShowRegistration(false);
        setRegistrationError("");
        setAvailableMothers([]);
        setSelectedMother(null);
        setMotherSearch("");
        setExistingNotes("");

        setNewMother({
            username: "",
            email: "",
            phone_number: "",
            password: "",
            confirmPassword: "",
            notes: "",
        });
    };

    const filteredMothers = mothers.filter((mother) => {
        const searchText = search.toLowerCase().trim();

        return (
            mother.username?.toLowerCase().includes(searchText) ||
            mother.email?.toLowerCase().includes(searchText) ||
            mother.phone_number?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div
            style={{
                background: colors.background,
                minHeight: "100vh",
            }}
        >
            <div className="container py-4 py-md-5">

                {/* Heading */}
                <div className="mb-4">
                    <p
                        className="fw-semibold mb-1"
                        style={{ color: colors.pink }}
                    >
                        MAMA CARE · MATERNAL CARE
                    </p>

                    <h2
                        className="fw-bold mb-2"
                        style={{ color: colors.green }}
                    >
                        Registered Mothers 🤰
                    </h2>

                    <p style={{ color: colors.muted }}>
                        View and manage mothers associated with your healthcare facility.
                    </p>
                </div>

                {/* Success */}
                {success && (
                    <div className="alert alert-success rounded-4">
                        {success}
                    </div>
                )}

                {/* Page error */}
                {error && (
                    <div className="alert alert-danger rounded-4">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: colors.sage }}
                        ></div>

                        <p className="mt-3" style={{ color: colors.muted }}>
                            Loading registered mothers...
                        </p>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        {/* Facility and total */}
                        <div className="row g-3 mb-4">
                            <div className="col-lg-8">
                                <div
                                    className="card border-0 shadow-sm rounded-4 h-100"
                                    style={{ background: colors.sageLight }}
                                >
                                    <div className="card-body p-4">
                                        <div className="d-flex align-items-center gap-3">
                                            <div
                                                className="rounded-4 d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: "60px",
                                                    height: "60px",
                                                    background: "#FFFFFF",
                                                    fontSize: "1.8rem",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                🏥
                                            </div>

                                            <div>
                                                <p
                                                    className="mb-1 small"
                                                    style={{ color: colors.muted }}
                                                >
                                                    YOUR HEALTHCARE FACILITY
                                                </p>

                                                <h5
                                                    className="fw-bold mb-0"
                                                    style={{ color: colors.green }}
                                                >
                                                    {facility || "Facility not available"}
                                                </h5>
                                            </div>
                                        </div>

                                        <p
                                            className="small mt-3 mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            Mothers associated with your healthcare facility.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4">
                                <div
                                    className="card border-0 shadow-sm rounded-4 h-100"
                                    style={{ background: colors.pinkLight }}
                                >
                                    <div className="card-body p-4 d-flex justify-content-between align-items-center">
                                        <div>
                                            <p
                                                className="mb-2"
                                                style={{ color: colors.muted }}
                                            >
                                                Registered Mothers
                                            </p>

                                            <h2
                                                className="fw-bold mb-0"
                                                style={{ color: colors.green }}
                                            >
                                                {totalMothers}
                                            </h2>
                                        </div>

                                        <div style={{ fontSize: "2.5rem" }}>
                                            🤰
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Registration panel */}
                        <div className="card border-0 shadow-sm rounded-4 mb-4">
                            <div className="card-body p-3 p-md-4">
                                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                    <div>
                                        <h5
                                            className="fw-bold mb-1"
                                            style={{ color: colors.green }}
                                        >
                                            Manage Clinic Registrations
                                        </h5>

                                        <p
                                            className="small mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            Create a new mother account or register an existing Mama Care user.
                                        </p>
                                    </div>

                                    <button
                                        className="btn rounded-3 px-4 py-2"
                                        style={{
                                            background: colors.green,
                                            color: "#FFFFFF",
                                            fontWeight: "600",
                                        }}
                                        onClick={() => {
                                            if (showRegistration) {
                                                closeRegistration();
                                            } else {
                                                setShowRegistration(true);
                                                setSuccess("");
                                                setRegistrationError("");
                                            }
                                        }}
                                    >
                                        {showRegistration ? "Close Registration" : "+ Register Mother"}
                                    </button>
                                </div>

                                {showRegistration && (
                                    <div
                                        className="mt-4 p-3 p-md-4 rounded-4"
                                        style={{ background: colors.sageLight }}
                                    >
                                        <h6
                                            className="fw-bold mb-3"
                                            style={{ color: colors.green }}
                                        >
                                            How would you like to register the mother?
                                        </h6>

                                        {/* Registration choices */}
                                        <div className="row g-2 mb-4">
                                            <div className="col-md-6">
                                                <button
                                                    type="button"
                                                    className="btn w-100 rounded-3 py-3"
                                                    style={{
                                                        background: registrationType === "new"
                                                            ? colors.green
                                                            : "#FFFFFF",
                                                        color: registrationType === "new"
                                                            ? "#FFFFFF"
                                                            : colors.green,
                                                        border: `1px solid ${colors.green}`,
                                                        fontWeight: "600",
                                                    }}
                                                    onClick={() => {
                                                        setRegistrationType("new");
                                                        setRegistrationError("");
                                                    }}
                                                >
                                                    + New Mother
                                                    <div className="small fw-normal mt-1">
                                                        Create a new Mama Care account
                                                    </div>
                                                </button>
                                            </div>

                                            <div className="col-md-6">
                                                <button
                                                    type="button"
                                                    className="btn w-100 rounded-3 py-3"
                                                    style={{
                                                        background: registrationType === "existing"
                                                            ? colors.green
                                                            : "#FFFFFF",
                                                        color: registrationType === "existing"
                                                            ? "#FFFFFF"
                                                            : colors.green,
                                                        border: `1px solid ${colors.green}`,
                                                        fontWeight: "600",
                                                    }}
                                                    onClick={() => {
                                                        setRegistrationType("existing");
                                                        setRegistrationError("");
                                                    }}
                                                >
                                                    Existing Mother
                                                    <div className="small fw-normal mt-1">
                                                        Find an existing Mama Care account
                                                    </div>
                                                </button>
                                            </div>
                                        </div>

                                        {registrationError && (
                                            <div className="alert alert-danger rounded-3">
                                                {registrationError}
                                            </div>
                                        )}

                                        {/* NEW MOTHER FORM */}
                                        {registrationType === "new" && (
                                            <form onSubmit={handleNewRegistration}>
                                                <h6
                                                    className="fw-bold mb-3"
                                                    style={{ color: colors.green }}
                                                >
                                                    Create New Mother Account
                                                </h6>

                                                <div className="row g-3">
                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">
                                                            Username *
                                                        </label>

                                                        <input
                                                            type="text"
                                                            className="form-control rounded-3"
                                                            placeholder="Enter username"
                                                            value={newMother.username}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    username: e.target.value,
                                                                })
                                                            }
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">
                                                            Email Address
                                                        </label>

                                                        <input
                                                            type="email"
                                                            className="form-control rounded-3"
                                                            placeholder="Enter email address"
                                                            value={newMother.email}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    email: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">
                                                            Phone Number
                                                        </label>

                                                        <input
                                                            type="tel"
                                                            className="form-control rounded-3"
                                                            placeholder="Enter phone number"
                                                            value={newMother.phone_number}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    phone_number: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">
                                                            Password *
                                                        </label>

                                                        <input
                                                            type="password"
                                                            className="form-control rounded-3"
                                                            placeholder="At least 8 characters"
                                                            value={newMother.password}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    password: e.target.value,
                                                                })
                                                            }
                                                            minLength={8}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-6">
                                                        <label className="form-label fw-semibold">
                                                            Confirm Password *
                                                        </label>

                                                        <input
                                                            type="password"
                                                            className="form-control rounded-3"
                                                            placeholder="Re-enter password"
                                                            value={newMother.confirmPassword}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    confirmPassword: e.target.value,
                                                                })
                                                            }
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-12">
                                                        <label className="form-label fw-semibold">
                                                            Registration Notes (Optional)
                                                        </label>

                                                        <textarea
                                                            className="form-control rounded-3"
                                                            rows="2"
                                                            placeholder="Any relevant registration notes..."
                                                            value={newMother.notes}
                                                            onChange={(e) =>
                                                                setNewMother({
                                                                    ...newMother,
                                                                    notes: e.target.value,
                                                                })
                                                            }
                                                        ></textarea>
                                                    </div>
                                                </div>

                                                <div
                                                    className="small mt-3 mb-3"
                                                    style={{ color: colors.muted }}
                                                >
                                                    The account will automatically be assigned the Mother role and linked to {facility}.
                                                </div>

                                                <button
                                                    type="submit"
                                                    className="btn rounded-3 px-4"
                                                    style={{
                                                        background: colors.green,
                                                        color: "#FFFFFF",
                                                        fontWeight: "600",
                                                    }}
                                                    disabled={registering}
                                                >
                                                    {registering
                                                        ? "Creating Account..."
                                                        : "Create Account & Register"}
                                                </button>
                                            </form>
                                        )}

                                        {/* EXISTING MOTHER FORM */}
                                        {registrationType === "existing" && (
                                            <form onSubmit={handleExistingRegistration}>
                                                <h6
                                                    className="fw-bold mb-3"
                                                    style={{ color: colors.green }}
                                                >
                                                    Find Existing Mother
                                                </h6>

                                                <div className="row g-2 mb-3">
                                                    <div className="col-md-9">
                                                        <input
                                                            type="search"
                                                            className="form-control rounded-3 py-2"
                                                            placeholder="Search username, email or phone number..."
                                                            value={motherSearch}
                                                            onChange={(e) => {
                                                                setMotherSearch(e.target.value);
                                                                setSelectedMother(null);
                                                                setAvailableMothers([]);
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="col-md-3">
                                                        <button
                                                            type="button"
                                                            className="btn rounded-3 w-100 py-2"
                                                            style={{
                                                                background: colors.lavender,
                                                                color: colors.green,
                                                                fontWeight: "600",
                                                            }}
                                                            onClick={fetchAvailableMothers}
                                                            disabled={loadingAvailable}
                                                        >
                                                            {loadingAvailable ? "Searching..." : "Search"}
                                                        </button>
                                                    </div>
                                                </div>

                                                {availableMothers.length > 0 && (
                                                    <div className="mb-3">
                                                        <label className="form-label fw-semibold">
                                                            Select a mother
                                                        </label>

                                                        <div className="list-group">
                                                            {availableMothers.map((mother) => (
                                                                <button
                                                                    type="button"
                                                                    key={mother.id}
                                                                    className="list-group-item list-group-item-action rounded-3 mb-2"
                                                                    style={{
                                                                        border: selectedMother?.id === mother.id
                                                                            ? `2px solid ${colors.green}`
                                                                            : "1px solid #E5EAE5",
                                                                        background: selectedMother?.id === mother.id
                                                                            ? colors.pinkLight
                                                                            : "#FFFFFF",
                                                                    }}
                                                                    onClick={() => {
                                                                        setSelectedMother(mother);
                                                                        setRegistrationError("");
                                                                    }}
                                                                >
                                                                    <div className="d-flex justify-content-between align-items-center">
                                                                        <div className="text-start">
                                                                            <strong style={{ color: colors.green }}>
                                                                                {mother.username}
                                                                            </strong>

                                                                            <div
                                                                                className="small"
                                                                                style={{ color: colors.muted }}
                                                                            >
                                                                                {mother.email || "No email"} · {mother.phone_number || "No phone number"}
                                                                            </div>
                                                                        </div>

                                                                        {selectedMother?.id === mother.id && (
                                                                            <span style={{ color: colors.green }}>
                                                                                ✓ Selected
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {!loadingAvailable &&
                                                    motherSearch.trim() !== "" &&
                                                    availableMothers.length === 0 && (
                                                        <p
                                                            className="small"
                                                            style={{ color: colors.muted }}
                                                        >
                                                            No available mothers found. Try another search.
                                                        </p>
                                                    )}

                                                {selectedMother && (
                                                    <div
                                                        className="p-3 rounded-3 mb-3"
                                                        style={{
                                                            background: "#FFFFFF",
                                                            border: `1px solid ${colors.sage}`,
                                                        }}
                                                    >
                                                        <strong style={{ color: colors.green }}>
                                                            Selected: {selectedMother.username}
                                                        </strong>

                                                        <p className="small mb-0">
                                                            This mother will be registered at {facility}.
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="mb-3">
                                                    <label className="form-label fw-semibold">
                                                        Registration Notes (Optional)
                                                    </label>

                                                    <textarea
                                                        className="form-control rounded-3"
                                                        rows="2"
                                                        value={existingNotes}
                                                        onChange={(e) => setExistingNotes(e.target.value)}
                                                        placeholder="Add registration notes..."
                                                    ></textarea>
                                                </div>

                                                <button
                                                    type="submit"
                                                    className="btn rounded-3 px-4"
                                                    style={{
                                                        background: colors.green,
                                                        color: "#FFFFFF",
                                                        fontWeight: "600",
                                                    }}
                                                    disabled={!selectedMother || registering}
                                                >
                                                    {registering
                                                        ? "Registering..."
                                                        : "Confirm Registration"}
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Registered mothers list */}
                        <div className="card border-0 shadow-sm rounded-4">
                            <div className="card-body p-3 p-md-4">
                                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                                    <div>
                                        <h5
                                            className="fw-bold mb-1"
                                            style={{ color: colors.green }}
                                        >
                                            Mothers List
                                        </h5>

                                        <p
                                            className="small mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            {filteredMothers.length} mother(s) found
                                        </p>
                                    </div>

                                    <div style={{ maxWidth: "350px", width: "100%" }}>
                                        <input
                                            type="search"
                                            className="form-control rounded-3 py-2"
                                            placeholder="🔍 Search mothers..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            style={{
                                                border: "1px solid #E5EAE5",
                                                background: colors.background,
                                            }}
                                        />
                                    </div>
                                </div>

                                {filteredMothers.length === 0 ? (
                                    <div className="text-center py-5">
                                        <div style={{ fontSize: "3rem" }}>
                                            🤱
                                        </div>

                                        <h6
                                            className="fw-bold mt-3"
                                            style={{ color: colors.green }}
                                        >
                                            No mothers found
                                        </h6>

                                        <p
                                            className="mb-0"
                                            style={{ color: colors.muted }}
                                        >
                                            {search
                                                ? "Try another search term."
                                                : "No mothers have been registered at this facility yet."}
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
                                                    <th className="py-3">Email</th>
                                                    <th className="py-3">Phone Number</th>
                                                    <th className="py-3">Profile</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {filteredMothers.map((mother) => (
                                                    <tr key={mother.id}>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div
                                                                    className="rounded-circle d-flex align-items-center justify-content-center"
                                                                    style={{
                                                                        width: "38px",
                                                                        height: "38px",
                                                                        background: colors.pinkLight,
                                                                        color: colors.green,
                                                                        fontWeight: "bold",
                                                                        flexShrink: 0,
                                                                    }}
                                                                >
                                                                    {(mother.username || "M")
                                                                        .charAt(0)
                                                                        .toUpperCase()}
                                                                </div>

                                                                <span
                                                                    className="fw-semibold"
                                                                    style={{ color: colors.green }}
                                                                >
                                                                    {mother.username}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        <td style={{ color: colors.muted }}>
                                                            {mother.email || "Not provided"}
                                                        </td>

                                                        <td style={{ color: colors.muted }}>
                                                            {mother.phone_number || "Not provided"}
                                                        </td>

                                                        <td>
                                                            <Link
                                                                to={`/clinic-mothers/${mother.id}`}
                                                                className="btn btn-sm rounded-3"
                                                                style={{
                                                                    background: colors.sageLight,
                                                                    color: colors.green,
                                                                    border: "none",
                                                                    fontWeight: "600",
                                                                }}
                                                            >
                                                                View Profile →
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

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

export default ClinicMothers;
