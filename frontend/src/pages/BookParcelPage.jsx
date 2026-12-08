import { useState } from 'react';

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const weight = Number(weightKg) || 0;
  const baseCharge = 50 + 20 * weight;
  const estimate = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <section className="form-panel form-panel-wide">
      <p className="eyebrow">Send a parcel</p>
      <h1>Book a parcel</h1>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Origin hub ID
          <input
            value={originHubId}
            onChange={(event) => setOriginHubId(event.target.value)}
            required
          />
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
        <button className="button button-primary" type="submit">Book parcel</button>
      </form>
      <p className="form-note">Hub selection and parcel submission will connect to the API in checkpoint 2.</p>
    </section>
  );
}
