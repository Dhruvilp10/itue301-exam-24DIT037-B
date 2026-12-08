import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { apiRequest } from '../services/api.js';

const STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiRequest('/parcels/my', { token })
      .then((response) => {
        if (active) setParcels(response.data.parcels);
      })
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (active) setError('Unable to load your parcels. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => parcels.filter((parcel) => statusFilter === 'all' || parcel.status === statusFilter),
    [parcels, statusFilter],
  );

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;

    setError('');
    try {
      const response = await apiRequest(`/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      setParcels((current) => current.map((item) => (
        item._id === response.data.parcel._id ? response.data.parcel : item
      )));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(requestError.message || 'Unable to cancel this parcel.');
    }
  }

  return (
    <section>
      <p className="eyebrow">Your deliveries</p>
      <h1>My parcels</h1>
      <label className="filter-control">
        Filter by status
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All</option>
          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      {loading && <p role="status">Loading your parcels…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && visibleParcels.length === 0 && (
        <p className="muted">{parcels.length ? 'No parcels match this filter.' : 'You have no parcels yet.'}</p>
      )}
      <div className="parcel-list">
        {visibleParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={cancelParcel}
          />
        ))}
      </div>
    </section>
  );
}
