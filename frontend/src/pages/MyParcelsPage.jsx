import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await apiRequest('/parcels/my', {
          method: 'GET',
          token,
        });
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (!isMounted) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchParcels();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const data = await apiRequest(`/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      // Update only the cancelled parcel in state from the API response
      setParcels((prevParcels) =>
        prevParcels.map((parcel) =>
          parcel._id === data.parcel._id ? data.parcel : parcel
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Unable to cancel parcel');
    }
  };

  // Client-side filter & summary counts derived at render time from already-fetched array
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const cancelledCount = parcels.filter((p) => p.status === 'cancelled').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track real-time parcel status or cancel eligible bookings.
          </p>
        </div>

        <div className="parcels-toolbar">
          <label htmlFor="statusFilter" className="form-label" style={{ margin: 0 }}>
            Filter by status:
          </label>
          <select
            id="statusFilter"
            className="form-select"
            style={{ width: 'auto', minWidth: '175px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <Link to="/book" className="btn btn-primary">
            + Book Parcel
          </Link>
        </div>
      </div>

      {!loading && !error && (
        <div className="stats-strip" aria-label="Shipment Summary">
          <div className="stat-card">
            <div className="stat-label">Total Shipments</div>
            <div className="stat-value">{parcels.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active</div>
            <div className="stat-value">{activeCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Delivered</div>
            <div className="stat-value">{deliveredCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cancelled</div>
            <div className="stat-value">{cancelledCount}</div>
          </div>
        </div>
      )}

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <div className="loading-state" role="status">
          Loading your parcels...
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          {parcels.length === 0
            ? 'You have not booked any parcels yet.'
            : `No parcels match the '${statusFilter}' filter.`}
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;
