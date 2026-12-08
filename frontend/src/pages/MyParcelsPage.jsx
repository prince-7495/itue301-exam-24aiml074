import './MyParcelsPage.css';

const MyParcelsPage = () => {
  // This page is ready for API integration in Phase 2
  // For now, showing empty state

  return (
    <div className="my-parcels-page">
      <div className="page-container">
        <div className="page-header">
          <h1>📦 My Parcels</h1>
          <p>Track and manage your parcel deliveries</p>
        </div>

        <div className="parcels-container">
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h2>No Parcels Yet</h2>
            <p>You haven't booked any parcels yet. Start by booking your first parcel!</p>
            <a href="/book" className="book-now-btn">
              Book a Parcel
            </a>
          </div>
        </div>

        {/* ParcelCard components will be rendered here in Phase 2 */}
      </div>
    </div>
  );
};

export default MyParcelsPage;
