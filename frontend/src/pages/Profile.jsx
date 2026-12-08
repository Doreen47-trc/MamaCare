
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    county: '',
    town: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('profiles/me/');

        setFormData({
          full_name: response.data.full_name || '',
          date_of_birth: response.data.date_of_birth || '',
          county: response.data.county || '',
          town: response.data.town || '',
          emergency_contact_name:
            response.data.emergency_contact_name || '',
          emergency_contact_phone:
            response.data.emergency_contact_phone || '',
        });
      } catch (err) {
        console.error('Profile loading error:', err);
        setError('Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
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
    setMessage('');
    setError('');

    try {
      await api.patch('profiles/me/', formData);
      setMessage('Your profile has been updated successfully! ❤️');
    } catch (err) {
      console.error('Profile update error:', err);
      setError('Unable to update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <span className="navbar-brand fw-bold text-danger fs-4">
          Mama Care ❤️
        </span>

        <button
          className="btn btn-outline-secondary rounded-pill px-4"
          onClick={() => navigate('/mother-dashboard')}
        >
          Back to Dashboard
        </button>
      </nav>

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 p-md-5">

                <h2 className="fw-bold text-danger mb-2">
                  My Personal Profile 🌸
                </h2>

                <p className="text-secondary mb-4">
                  Keep your personal information up to date.
                </p>

                {message && (
                  <div className="alert alert-success">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      className="form-control"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="date_of_birth"
                      className="form-control"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      County
                    </label>
                    <input
                      type="text"
                      name="county"
                      className="form-control"
                      value={formData.county}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Town
                    </label>
                    <input
                      type="text"
                      name="town"
                      className="form-control"
                      value={formData.town}
                      onChange={handleChange}
                    />
                  </div>

                  <hr className="my-4" />

                  <h5 className="fw-bold mb-3">
                    Emergency Contact
                  </h5>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Contact Person's Name
                    </label>
                    <input
                      type="text"
                      name="emergency_contact_name"
                      className="form-control"
                      value={formData.emergency_contact_name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Contact Phone Number
                    </label>
                    <input
                      type="tel"
                      name="emergency_contact_phone"
                      className="form-control"
                      value={formData.emergency_contact_phone}
                      onChange={handleChange}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-danger rounded-pill px-5"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>

              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;
