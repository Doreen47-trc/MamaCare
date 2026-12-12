import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";

function PasswordResetConfirm() {
    const { uid, token } = useParams();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [complete, setComplete] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("The passwords do not match.");
            return;
        }

        setLoading(true);
        try {
            await api.post("accounts/password-reset/confirm/", {
                uid,
                token,
                password,
            });
            setComplete(true);
        } catch (requestError) {
            const responseData = requestError.response?.data;
            const passwordError = responseData?.password;
            setError(
                responseData?.token?.[0] ||
                (Array.isArray(passwordError) ? passwordError[0] : null) ||
                responseData?.detail ||
                "Unable to reset your password. The link may be invalid or expired."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="container py-5">
            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-5">
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4 p-md-5">
                            <h1 className="h3 fw-bold mb-2">Choose a new password</h1>

                            {complete ? (
                                <>
                                    <div className="alert alert-success" role="status">
                                        Your password has been reset. You can now sign in.
                                    </div>
                                    <Link
                                        to="/login"
                                        className="btn btn-success w-100 rounded-pill py-2"
                                    >
                                        Go to login
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <p className="text-secondary mb-4">
                                        Choose a strong password you have not used before.
                                    </p>

                                    {error && (
                                        <div className="alert alert-danger" role="alert">
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit}>
                                        <label className="form-label fw-semibold" htmlFor="new-password">
                                            New password
                                        </label>
                                        <input
                                            id="new-password"
                                            type="password"
                                            className="form-control mb-3"
                                            autoComplete="new-password"
                                            value={password}
                                            onChange={(event) => setPassword(event.target.value)}
                                            required
                                        />

                                        <label className="form-label fw-semibold" htmlFor="confirm-password">
                                            Confirm new password
                                        </label>
                                        <input
                                            id="confirm-password"
                                            type="password"
                                            className="form-control mb-4"
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(event) => setConfirmPassword(event.target.value)}
                                            required
                                        />

                                        <button
                                            type="submit"
                                            className="btn btn-success w-100 rounded-pill py-2"
                                            disabled={loading}
                                        >
                                            {loading ? "Saving..." : "Reset password"}
                                        </button>
                                    </form>
                                </>
                            )}

                            {!complete && (
                                <div className="text-center mt-4">
                                    <Link to="/login" className="text-decoration-none">
                                        Back to login
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default PasswordResetConfirm;
