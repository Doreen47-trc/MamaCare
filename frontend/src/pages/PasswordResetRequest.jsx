import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function PasswordResetRequest() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await api.post("accounts/password-reset/", {
                email,
            });
            setMessage(response.data.message);
        } catch (requestError) {
            const responseData = requestError.response?.data;
            setError(
                responseData?.email?.[0] ||
                responseData?.detail ||
                "Unable to request a password reset. Please try again."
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
                            <h1 className="h3 fw-bold mb-2">Reset your password</h1>
                            <p className="text-secondary mb-4">
                                Enter the email address on your account. We’ll
                                send a link if it matches an active account.
                            </p>

                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    {error}
                                </div>
                            )}
                            {message && (
                                <div className="alert alert-success" role="status">
                                    {message}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <label className="form-label fw-semibold" htmlFor="reset-email">
                                    Email address
                                </label>
                                <input
                                    id="reset-email"
                                    type="email"
                                    className="form-control mb-4"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                />
                                <button
                                    type="submit"
                                    className="btn btn-success w-100 rounded-pill py-2"
                                    disabled={loading}
                                >
                                    {loading ? "Sending..." : "Send reset link"}
                                </button>
                            </form>

                            <div className="text-center mt-4">
                                <Link to="/login" className="text-decoration-none">
                                    Back to login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default PasswordResetRequest;
