import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { bookParcel, fetchHubs } from '../api/api';
import './BookParcelPage.css';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);

  const [formData, setFormData] = useState({
    originHub: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  });

  const [errors, setErrors]           = useState({});
  const [submitting, setSubmitting]   = useState(false);
  const [serverError, setServerError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null); // { trackingId }

  // ── Fetch hubs on mount ───────────────────────────────────────────────────
  useEffect(() => {
    const loadHubs = async () => {
      try {
        const response = await fetchHubs();
        // Filter to only operational hubs
        const operationalHubs = response.hubs.filter(hub => hub.isOperational);
        setHubs(operationalHubs);
      } catch (err) {
        console.error('Failed to load hubs:', err);
      } finally {
        setLoadingHubs(false);
      }
    };
    loadHubs();
  }, []);

  // ── Controlled input handler ──────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    // Clear previous server messages on new input
    if (serverError) setServerError('');
    if (successInfo) setSuccessInfo(null);
  };

  // ── Live estimated charge — calculated during render, NOT in state ────────
  const calculateCharge = () => {
    const weight = parseFloat(formData.weightKg);
    if (!weight || weight <= 0) return 0;
    const base = 50 + 20 * weight;
    return Math.round(formData.serviceType === 'express' ? base * 1.5 : base);
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!formData.originHub.trim())
      newErrors.originHub = 'Origin hub is required';
    if (!formData.destinationCity.trim())
      newErrors.destinationCity = 'Destination city is required';
    if (!formData.weightKg)
      newErrors.weightKg = 'Weight is required';
    else if (parseFloat(formData.weightKg) <= 0)
      newErrors.weightKg = 'Weight must be greater than 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit — POST /api/v1/parcels ─────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (submitting) return; // prevent duplicate submissions

    setSubmitting(true);
    setServerError('');
    setSuccessInfo(null);

    try {
      const payload = {
        originHubId:     formData.originHub,      // backend expects originHubId
        destinationCity: formData.destinationCity,
        weightKg:        parseFloat(formData.weightKg),
        serviceType:     formData.serviceType,
      };

      // bookParcel sends POST with Bearer token; backend returns HTTP 201
      const data = await bookParcel(payload, token);

      // The server returns the created parcel — surface its trackingId
      const trackingId = data.parcel?.trackingId ?? data.trackingId ?? 'N/A';
      setSuccessInfo({ trackingId });

      // Reset form after success
      setFormData({ originHub: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch (err) {
      // If token is invalid/expired, logout and redirect to login
      if (err.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      setServerError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedCharge = calculateCharge();

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="book-parcel-page">
      <div className="page-container">
        <div className="page-header">
          <h1>📦 Book a Parcel</h1>
          <p>Fill in the details to book your parcel delivery</p>
        </div>

        {/* Success banner */}
        {successInfo && (
          <div className="success-banner">
            <span className="success-icon">✅</span>
            <div>
              <strong>Parcel booked successfully!</strong>
              <p>Your tracking ID: <span className="tracking-id-display">{successInfo.trackingId}</span></p>
            </div>
          </div>
        )}

        {/* Server error */}
        {serverError && (
          <div className="server-error-msg">{serverError}</div>
        )}

        <form onSubmit={handleSubmit} className="booking-form" noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub *</label>
              <select
                id="originHub"
                name="originHub"
                value={formData.originHub}
                onChange={handleChange}
                className={`form-input ${errors.originHub ? 'error' : ''}`}
                disabled={submitting || loadingHubs}
              >
                <option value="">Select origin hub</option>
                {hubs.map(hub => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} - {hub.city}
                  </option>
                ))}
              </select>
              {errors.originHub && <span className="error-text">{errors.originHub}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City *</label>
              <input
                type="text"
                id="destinationCity"
                name="destinationCity"
                value={formData.destinationCity}
                onChange={handleChange}
                placeholder="Enter destination city"
                className={`form-input ${errors.destinationCity ? 'error' : ''}`}
                disabled={submitting}
              />
              {errors.destinationCity && <span className="error-text">{errors.destinationCity}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg) *</label>
              <input
                type="number"
                id="weightKg"
                name="weightKg"
                value={formData.weightKg}
                onChange={handleChange}
                placeholder="Enter weight in kg"
                step="0.1"
                min="0.1"
                className={`form-input ${errors.weightKg ? 'error' : ''}`}
                disabled={submitting}
              />
              {errors.weightKg && <span className="error-text">{errors.weightKg}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type *</label>
              <select
                id="serviceType"
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="form-input"
                disabled={submitting}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>

          {/* Live charge — updates on every keystroke, never stored in state */}
          <div className="charge-display">
            <div className="charge-label">Estimated Charge:</div>
            <div className="charge-value">₹{estimatedCharge}</div>
          </div>

          <p className="charge-note">
            * Final charge is calculated by the server and may vary slightly.
          </p>

          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
