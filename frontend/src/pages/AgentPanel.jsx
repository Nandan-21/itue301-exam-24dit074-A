import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const AgentPanel = () => {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [hubMessage, setHubMessage] = useState('');

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    const loadHubs = async () => {
      try {
        const data = await apiRequest('/hubs');
        setHubs(data.hubs || []);
      } catch {
        // Keep panel resilient even if hubs fail to load
      }
    };
    loadHubs();
  }, []);

  const handleToggleHub = async (hubId) => {
    setHubMessage('');
    try {
      const data = await apiRequest(`/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });
      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setHubMessage(data.message);
    } catch (err) {
      setHubMessage(err.message || 'Failed to update hub status');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');

    try {
      const data = await apiRequest(`/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setStatusMessage(
        `${data.parcel.trackingId}: status updated to ${data.parcel.status}`
      );
      setParcelId('');
    } catch (err) {
      setStatusError(err.message || 'Unable to update parcel status');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Lazy-loaded agent workspace for parcel status transitions and hub availability.
          </p>
        </div>
      </div>

      <div className="agent-grid">
        <section className="card">
          <h2 style={{ marginTop: 0, marginBottom: '0.25rem', fontSize: '1.15rem' }}>
            Parcel Status Updates
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1.15rem' }}>
            Sequential transition flow: booked → in-transit → out-for-delivery → delivered
          </p>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

          <form className="form-grid" onSubmit={handleUpdateStatus}>
            <div className="form-group">
              <label className="form-label" htmlFor="parcelIdInput">
                Parcel ID (MongoDB ObjectId)
              </label>
              <input
                id="parcelIdInput"
                type="text"
                className="form-input"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="Paste parcel _id to advance status"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="nextStatusSelect">
                Next Status
              </label>
              <select
                id="nextStatusSelect"
                className="form-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {STATUS_FLOW.slice(1).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              Update Parcel Status
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, marginBottom: '0.25rem', fontSize: '1.15rem' }}>
            Dispatch Hub Operations
          </h2>
          <p className="page-subtitle" style={{ marginBottom: '1.15rem' }}>
            Toggling a hub invalidates the cached hub list on the backend.
          </p>

          {hubMessage && <div className="alert alert-success">{hubMessage}</div>}

          <div className="hub-list">
            {hubs.map((hub) => (
              <div key={hub._id} className="hub-row">
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {hub.name}
                    <span
                      className={`hub-status-pill ${hub.isOperational ? 'online' : 'offline'}`}
                    >
                      {hub.isOperational ? 'Operational' : 'Offline'}
                    </span>
                  </div>
                  <div className="hub-meta">
                    {hub.city} · Pincode {hub.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn ${hub.isOperational ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => handleToggleHub(hub._id)}
                >
                  {hub.isOperational ? 'Disable' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AgentPanel;
