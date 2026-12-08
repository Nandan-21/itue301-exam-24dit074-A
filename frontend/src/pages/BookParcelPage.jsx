import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/hubs');
        if (!isMounted) return;
        const fetchedHubs = data.hubs || [];
        setHubs(fetchedHubs);
        const firstOperational = fetchedHubs.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (fetchedHubs.length > 0) {
          setOriginHubId(fetchedHubs[0]._id);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load dispatch hubs');
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derived during render from controlled state values (never stored in separate state)
  const numericWeight = Number(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const estimatedCharge = isValidWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a pickup from an operational SwiftParcel hub with instant tariff preview.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-secondary">
          View My Parcels
        </Link>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Your Tracking ID is{' '}
            <strong>{bookedTrackingId}</strong>.{' '}
            <Link to="/my-parcels" style={{ textDecoration: 'underline', marginLeft: '0.35rem' }}>
              Track it in My Parcels
            </Link>
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="originHub">
              Origin Hub
            </label>
            <select
              id="originHub"
              className="form-select"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode}){' '}
                    {hub.isOperational ? '' : '[Unavailable]'}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="destinationCity">
                Destination City
              </label>
              <input
                id="destinationCity"
                type="text"
                className="form-input"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Ahmedabad, Pune, Jaipur"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="weightKg">
                Weight (kg) — 0.1 to 30 kg
              </label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                className="form-input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Service Type</span>
            <div className="radio-group">
              <label
                className={`radio-card ${serviceType === 'standard' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>
                  Standard
                  <span className="radio-subtext">₹50 base + ₹20/kg</span>
                </span>
              </label>

              <label
                className={`radio-card ${serviceType === 'express' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>
                  Express Priority
                  <span className="radio-subtext">1.5× priority multiplier</span>
                </span>
              </label>
            </div>
          </div>

          <div className="estimate-box">
            <div>
              <div className="estimate-label">
                Estimated charge: ₹{estimatedCharge}
              </div>
              <div className="estimate-formula">
                Server verifies final tariff on booking (₹50 + ₹20 × weight
                {serviceType === 'express' ? ' × 1.5' : ''})
              </div>
            </div>
            <span className="estimate-value">₹{estimatedCharge}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
          >
            {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
