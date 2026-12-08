import './ParcelCard.css';

const ParcelCard = ({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) => {
  const statusColorMap = {
    'booked': '#3b82f6',         // Blue
    'in-transit': '#f97316',     // Orange
    'out-for-delivery': '#a855f7', // Purple
    'delivered': '#22c55e',      // Green
    'cancelled': '#6b7280'       // Grey
  };

  const statusColor = statusColorMap[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div className="tracking-id">#{trackingId}</div>
        {serviceType === 'express' && (
          <span className="express-tag">EXPRESS</span>
        )}
      </div>

      <div className="parcel-card-body">
        <div className="parcel-info">
          <div className="info-row">
            <span className="label">Destination:</span>
            <span className="value">{destinationCity}</span>
          </div>
          <div className="info-row">
            <span className="label">Weight:</span>
            <span className="value">{weightKg} kg</span>
          </div>
          <div className="info-row">
            <span className="label">Service:</span>
            <span className="value">{serviceType}</span>
          </div>
          <div className="info-row">
            <span className="label">Charge:</span>
            <span className="value">₹{charge}</span>
          </div>
        </div>

        <div className="parcel-card-footer">
          <span 
            className="status-badge" 
            style={{ backgroundColor: statusColor }}
          >
            {status}
          </span>
          {status === 'booked' && (
            <button 
              className="cancel-btn"
              onClick={() => onCancel(trackingId)}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParcelCard;
