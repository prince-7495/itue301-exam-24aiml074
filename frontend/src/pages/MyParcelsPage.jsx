import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyParcels, cancelParcel } from '../api/api';
import ParcelCard from '../components/ParcelCard';
import './MyParcelsPage.css';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [cancelMessage, setCancelMessage] = useState('');

  useEffect(() => {
    // AbortController lets us ignore the response if the component unmounts
    const controller = new AbortController();

    const loadParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await fetchMyParcels(token, controller.signal);
        // API returns either an array or { parcels: [...] }
        setParcels(Array.isArray(data) ? data : data.parcels ?? []);
      } catch (err) {
        if (err.name === 'AbortError') return; // component unmounted — ignore

        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }

        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadParcels();

    return () => controller.abort(); // cleanup on unmount
  }, [token, logout, navigate]);

  // ── Cancel handler ────────────────────────────────────────────────────────
  const handleCancel = async (parcelId) => {
    setCancelMessage('');

    try {
      const updated = await cancelParcel(parcelId, token);
      // Replace only the cancelled parcel in state — no full refetch
      const updatedParcel = updated.parcel ?? updated;
      setParcels(prev =>
        prev.map(p => (p._id === updatedParcel._id ? updatedParcel : p))
      );
      setCancelMessage('Parcel cancelled successfully.');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setCancelMessage('Failed to cancel parcel. Please try again.');
    }
  };

  // ── Client-side filter — derived during render, no extra API call ─────────
  const filteredParcels =
    filter === 'All' ? parcels : parcels.filter(p => p.status === filter);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="my-parcels-page">
      <div className="page-container">
        <div className="page-header">
          <h1>📦 My Parcels</h1>
          <p>Track and manage your parcel deliveries</p>
        </div>

        {/* Status filter */}
        <div className="filter-bar">
          <label htmlFor="statusFilter">Filter by status:</label>
          <select
            id="statusFilter"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="filter-select"
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>

        {/* Feedback messages */}
        {cancelMessage && (
          <div className={`feedback-msg ${cancelMessage.includes('success') ? 'success' : 'error'}`}>
            {cancelMessage}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading your parcels...</p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="error-state">
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        {/* Success state — parcel list */}
        {!loading && !error && (
          <div className="parcels-container">
            {filteredParcels.length > 0 ? (
              filteredParcels.map(parcel => (
                <ParcelCard
                  key={parcel._id}
                  trackingId={parcel.trackingId}
                  destinationCity={parcel.destinationCity}
                  weightKg={parcel.weightKg}
                  serviceType={parcel.serviceType}
                  status={parcel.status}
                  charge={parcel.charge}
                  onCancel={() => handleCancel(parcel._id)}
                />
              ))
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  {filter === 'All' ? '📭' : '🔍'}
                </div>
                <h2>
                  {filter === 'All'
                    ? 'No Parcels Yet'
                    : `No "${filter}" parcels found`}
                </h2>
                <p>
                  {filter === 'All'
                    ? "You haven't booked any parcels yet."
                    : 'Try selecting a different status filter.'}
                </p>
                {filter === 'All' && (
                  <Link to="/book" className="book-now-btn">
                    Book a Parcel
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyParcelsPage;
