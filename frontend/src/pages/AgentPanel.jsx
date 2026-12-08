import './AgentPanel.css';

const AgentPanel = () => {
  // This page is ready for Phase 2 implementation
  // For now, showing basic dashboard layout

  return (
    <div className="agent-panel-page">
      <div className="page-container">
        <div className="page-header">
          <h1>🛡️ Agent Panel</h1>
          <p>Manage and update parcel statuses</p>
        </div>

        <div className="agent-dashboard">
          <div className="dashboard-card">
            <div className="card-icon">📦</div>
            <h3>Total Parcels</h3>
            <p className="card-value">0</p>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">🚚</div>
            <h3>In Transit</h3>
            <p className="card-value">0</p>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">✅</div>
            <h3>Delivered</h3>
            <p className="card-value">0</p>
          </div>
        </div>

        <div className="status-update-section">
          <h2>Parcel Status Updates</h2>
          <p className="section-description">
            Status update functionality will be implemented in Phase 2
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
