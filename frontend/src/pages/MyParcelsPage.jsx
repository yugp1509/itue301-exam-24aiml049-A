import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/parcels/my', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!active) return;
        setParcels(res.data.parcels || []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setCancelError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await api.patch(
        `/parcels/${target._id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setCancelError(err.response?.data?.message || 'Unable to cancel parcel.');
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <section aria-labelledby="my-parcels-title">
      <div className="view-head">
        <div>
          <h2 id="my-parcels-title">My parcels</h2>
          <p className="muted small">Track delivery progress or cancel booked parcels</p>
        </div>

        <div className="row">
          <label htmlFor="status-filter" className="small" style={{ fontWeight: 600 }}>
            Status
          </label>
          <select
            id="status-filter"
            style={{ width: 'auto', minWidth: 180 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {cancelError && (
        <div className="alert-error" role="alert" style={{ marginBottom: 16 }}>
          {cancelError}
        </div>
      )}

      {loading ? (
        <div className="card" role="status">
          <p className="muted">Loading your parcels…</p>
        </div>
      ) : error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card">
          <p className="muted">
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        <div className="stack">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
