import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('Salem');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        setHubsLoading(true);
        const res = await api.get('/hubs');
        if (!active) return;
        const list = res.data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch {
        if (active) setError('Unable to load pickup hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render from controlled state (not stored in useState)
  const parsedWeight = parseFloat(weightKg);
  const isWeightValid =
    Number.isFinite(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const estimatedCharge = isWeightValid
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an operational pickup hub.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(
        '/parcels',
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setBookedParcel(res.data.parcel);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="book-page-title">
      <div className="view-head">
        <h2 id="book-page-title">Book a parcel</h2>
        <p className="muted small">Charges update as you type</p>
      </div>

      <div className="grid-2">
        <section className="card" aria-labelledby="book-form-title">
          <h3 id="book-form-title">Shipment details</h3>

          <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
            <div className="field">
              <label htmlFor="fromHub">Pickup hub</label>
              <select
                id="fromHub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading hubs…</option>
                ) : (
                  hubs.map((hub) => (
                    <option
                      key={hub._id}
                      value={hub._id}
                      disabled={!hub.isOperational}
                    >
                      {hub.name}, {hub.city}
                      {!hub.isOperational ? ' (Paused)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="field">
              <label htmlFor="toCity">Destination city</label>
              <input
                id="toCity"
                list="city-suggestions"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="Enter destination city"
                required
              />
              <datalist id="city-suggestions">
                <option value="Salem" />
                <option value="Erode" />
                <option value="Tiruppur" />
                <option value="Madurai" />
                <option value="Thanjavur" />
                <option value="Coimbatore" />
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="weight">Weight (kg)</label>
              <input
                id="weight"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                inputMode="decimal"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <fieldset className="service-options">
              <legend>Service</legend>
              <label className="service-card">
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <strong>Standard</strong>
                <span>₹50 base + ₹20 per kg</span>
              </label>

              <label className="service-card">
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <strong>Express</strong>
                <span>Standard price × 1.5</span>
              </label>
            </fieldset>

            <div className="quote" aria-live="polite">
              <p className="muted small">
                Estimated charge:{' '}
                {estimatedCharge !== null ? `₹${estimatedCharge}` : '–'}
              </p>
              <p className="quote-price">
                {estimatedCharge !== null
                  ? `₹${estimatedCharge.toLocaleString('en-IN')}`
                  : '–'}
              </p>
              <p className="mono small">
                {isWeightValid
                  ? `(₹50 + ₹20 × ${parsedWeight} kg)${
                      serviceType === 'express' ? ' × 1.5 express' : ''
                    }`
                  : 'Enter a weight from 0.1 to 30 kg'}
              </p>
            </div>

            {error && (
              <div className="alert-error" role="alert" style={{ marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button
              className="btn btn-primary"
              type="submit"
              style={{ width: '100%' }}
              disabled={submitting || !isWeightValid || hubsLoading}
            >
              {submitting ? 'Booking…' : 'Book parcel'}
            </button>
          </form>
        </section>

        <section className="card" aria-labelledby="booking-summary-title">
          <h3 id="booking-summary-title">Booking receipt</h3>

          {bookedParcel ? (
            <div className="booked" style={{ marginTop: 16 }} role="status">
              <p className="small muted">Booked. Your tracking ID</p>
              <p className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
                {bookedParcel.trackingId}
              </p>
              <div className="barcode" aria-hidden="true" />
              <dl className="meta">
                <div>
                  <dt>Origin hub</dt>
                  <dd>{bookedParcel.originHubId?.name || 'Hub'}</dd>
                </div>
                <div>
                  <dt>Destination</dt>
                  <dd>{bookedParcel.destinationCity}</dd>
                </div>
                <div>
                  <dt>Service</dt>
                  <dd style={{ textTransform: 'capitalize' }}>
                    {bookedParcel.serviceType}
                  </dd>
                </div>
                <div>
                  <dt>Charged</dt>
                  <dd className="mono">
                    ₹{Number(bookedParcel.charge).toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div style={{ marginTop: 16 }}>
              <p className="muted">
                Submit the booking form to generate a tracking ID and dispatch your parcel.
              </p>
              <div className="barcode" aria-hidden="true" />
              <p className="small muted">
                Final charges are calculated on the server using the official tariff rule.
              </p>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
