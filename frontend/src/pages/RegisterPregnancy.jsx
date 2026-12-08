
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function RegisterPregnancy() {
  const [lastMenstrualPeriod, setLastMenstrualPeriod] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const token = localStorage.getItem("access_token");

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/pregnancy/",
        {
          last_menstrual_period: lastMenstrualPeriod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/pregnancy-tracker");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to register pregnancy. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="card border-0 shadow rounded-4">
            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">
                <div className="display-3">🤰🏽</div>
                <h2 className="fw-bold text-danger">
                  Register Your Pregnancy
                </h2>
                <p className="text-secondary">
                  Let's personalise your motherhood journey.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    First day of your last menstrual period
                  </label>

                  <input
                    type="date"
                    className="form-control form-control-lg"
                    value={lastMenstrualPeriod}
                    onChange={(e) =>
                      setLastMenstrualPeriod(e.target.value)
                    }
                    max={new Date().toISOString().split("T")[0]}
                    required
                  />

                  <div className="form-text">
                    This helps us estimate your pregnancy week and due date.
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-danger btn-lg w-100 rounded-pill"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register My Pregnancy"}
                </button>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPregnancy;
