const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeColor = STATUS_COLOR_MAP[status] || 'grey';
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <div className="detail-label">Tracking ID</div>
          <div className="parcel-tracking-id">{trackingId}</div>
        </div>

        <div className="parcel-tags">
          {isExpress && <span className="express-tag">EXPRESS</span>}
          <span className={`status-badge status-${badgeColor}`}>
            <span className="status-dot" aria-hidden="true" />
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="parcel-detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>

        <div className="parcel-detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>

        <div className="parcel-detail-item">
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>

        <div className="parcel-detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value parcel-charge-value">₹{charge}</span>
        </div>
      </div>

      {canCancel && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
};

export default ParcelCard;
