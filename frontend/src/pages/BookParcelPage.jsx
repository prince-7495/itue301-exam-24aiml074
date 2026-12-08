import { useState } from 'react';
import './BookParcelPage.css';

const BookParcelPage = () => {
  const [formData, setFormData] = useState({
    originHub: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const calculateCharge = () => {
    const weight = parseFloat(formData.weightKg);
    if (!weight || weight <= 0) return 0;

    // Base calculation: ₹50 + ₹20 × weightKg
    let charge = 50 + (20 * weight);

    // For express: multiply by 1.5
    if (formData.serviceType === 'express') {
      charge = charge * 1.5;
    }

    // Round to nearest rupee
    return Math.round(charge);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.originHub.trim()) {
      newErrors.originHub = 'Origin hub is required';
    }

    if (!formData.destinationCity.trim()) {
      newErrors.destinationCity = 'Destination city is required';
    }

    if (!formData.weightKg) {
      newErrors.weightKg = 'Weight is required';
    } else if (parseFloat(formData.weightKg) <= 0) {
      newErrors.weightKg = 'Weight must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      const charge = calculateCharge();
      alert(`Parcel booking prepared!\n\nOrigin: ${formData.originHub}\nDestination: ${formData.destinationCity}\nWeight: ${formData.weightKg} kg\nService: ${formData.serviceType}\nCharge: ₹${charge}\n\nAPI integration will be implemented in Phase 2`);
      
      // Reset form
      setFormData({
        originHub: '',
        destinationCity: '',
        weightKg: '',
        serviceType: 'standard'
      });
    }
  };

  const estimatedCharge = calculateCharge();

  return (
    <div className="book-parcel-page">
      <div className="page-container">
        <div className="page-header">
          <h1>📦 Book a Parcel</h1>
          <p>Fill in the details to book your parcel delivery</p>
        </div>

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub *</label>
              <input
                type="text"
                id="originHub"
                name="originHub"
                value={formData.originHub}
                onChange={handleChange}
                placeholder="Enter origin hub"
                className={`form-input ${errors.originHub ? 'error' : ''}`}
              />
              {errors.originHub && (
                <span className="error-text">{errors.originHub}</span>
              )}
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
              />
              {errors.destinationCity && (
                <span className="error-text">{errors.destinationCity}</span>
              )}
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
              />
              {errors.weightKg && (
                <span className="error-text">{errors.weightKg}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type *</label>
              <select
                id="serviceType"
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="form-input"
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>

          <div className="charge-display">
            <div className="charge-label">Estimated Charge:</div>
            <div className="charge-value">₹{estimatedCharge}</div>
          </div>

          <button type="submit" className="submit-btn">
            Book Parcel
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
