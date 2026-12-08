const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusColor = STATUS_COLORS[status] ?? 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <h3>{trackingId}</h3>
        <span className={`status-pill status-${statusColor}`}>{status}</span>
      </div>
      <dl className="parcel-details">
        <div><dt>Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      {status === 'booked' && (
        <button className="button button-danger" type="button" onClick={() => onCancel?.(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
