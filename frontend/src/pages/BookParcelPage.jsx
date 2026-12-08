import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const { token, logout } = useAuth();

  const weight = Number(weightKg) || 0;
  const baseCharge = 50 + 20 * weight;
  const estimate = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

  useEffect(() => {
    let active = true;
    apiRequest('/hubs')
      .then((response) => {
        if (active) setHubs(response.data.hubs);
      })
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
        }
        if (active) setError(requestError.message || 'Unable to load hubs.');
      })
      .finally(() => {
        if (active) setLoadingHubs(false);
      });

    return () => {
      active = false;
    };
  }, [logout]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);

    try {
      const response = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });
      setTrackingId(response.data.parcel.trackingId);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
      }
      setError(requestError.message || 'Unable to book your parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-panel form-panel-wide">
      <p className="eyebrow">Send a parcel</p>
      <h1>Book a parcel</h1>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <select
            value={originHubId}
            onChange={(event) => setOriginHubId(event.target.value)}
            required
            disabled={loadingHubs}
          >
            <option value="">{loadingHubs ? 'Loading hubs…' : 'Select an operational hub'}</option>
            {hubs.filter((hub) => hub.isOperational).map((hub) => (
              <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>
            ))}
          </select>
        </label>
        <label>
          Destination city
          <input
            value={destinationCity}
            onChange={(event) => setDestinationCity(event.target.value)}
            required
          />
        </label>
        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
            required
          />
        </label>
        <label>
          Service type
          <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="estimate" aria-live="polite">Estimated charge: ₹{estimate}</p>
        {error && <p className="error-message" role="alert">{error}</p>}
        {trackingId && <p className="success-message" role="status">Booked successfully. Tracking ID: <strong>{trackingId}</strong></p>}
        <button className="button button-primary" type="submit" disabled={submitting || loadingHubs}>
          {submitting ? 'Booking…' : 'Book parcel'}
        </button>
      </form>
    </section>
  );
}
