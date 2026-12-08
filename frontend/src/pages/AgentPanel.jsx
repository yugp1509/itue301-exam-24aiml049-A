import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_LABEL = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [hubSearch, setHubSearch] = useState('');
  const [hubFilter, setHubFilter] = useState('all');

  useEffect(() => {
    let active = true;
    async function loadAgentData() {
      try {
        setLoading(true);
        const [parcelsRes, hubsRes] = await Promise.all([
          api.get('/parcels', { headers: { Authorization: `Bearer ${token}` } }),
          api.get('/hubs')
        ]);
        if (!active) return;
        const parcelList = parcelsRes.data.parcels || [];
        setParcels(parcelList);
        setHubs(hubsRes.data.hubs || []);
        if (parcelList.length > 0) {
          setSelectedId(parcelList[0]._id);
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.response?.data?.message || 'Unable to load agent workspace.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAgentData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const selectedParcel = parcels.find((p) => p._id === selectedId) || null;
  const currentIdx = selectedParcel ? FLOW.indexOf(selectedParcel.status) : -1;
  const nextStatus =
    currentIdx !== -1 && currentIdx < FLOW.length - 1 ? FLOW[currentIdx + 1] : null;

  async function handleAdvanceStatus() {
    if (!selectedParcel || !nextStatus) return;
    setActionMsg('');
    try {
      const res = await api.patch(
        `/parcels/${selectedParcel._id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.parcel;
      setParcels((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      setActionMsg(`Updated ${updated.trackingId} to ${updated.status}.`);
    } catch (err) {
      setActionMsg(err.response?.data?.message || 'Failed to update status.');
    }
  }

  async function handleToggleHub(hubId) {
    try {
      const res = await api.patch(
        `/hubs/${hubId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updatedHub = res.data.hub;
      setHubs((prev) => prev.map((h) => (h._id === updatedHub._id ? updatedHub : h)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle hub status.');
    }
  }

  const filteredHubs = hubs.filter((h) => {
    const q = hubSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      [h.name, h.city, h.pincode].some((v) => String(v).toLowerCase().includes(q));
    const matchesStatus =
      hubFilter === 'all' || (hubFilter === 'on' ? h.isOperational : !h.isOperational);
    return matchesQuery && matchesStatus;
  });

  const activeParcelsCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;

  return (
    <section aria-labelledby="agent-title" className="stack">
      <div className="view-head">
        <h2 id="agent-title">Agent Panel — Dispatch &amp; Hub Control</h2>
        <p className="muted small">Advance parcel statuses sequentially or toggle hub status</p>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">
          <p className="muted">Loading agent tools…</p>
        </div>
      ) : (
        <>
          <dl className="kpis">
            <div>
              <dt>Hubs</dt>
              <dd>{hubs.length}</dd>
            </div>
            <div>
              <dt>Operational</dt>
              <dd>{hubs.filter((h) => h.isOperational).length}</dd>
            </div>
            <div>
              <dt>Parcels in progress</dt>
              <dd>{activeParcelsCount}</dd>
            </div>
          </dl>

          <div className="agent-grid">
            <section className="card" aria-labelledby="assigned-title">
              <h3 id="assigned-title">Parcels queue</h3>
              {parcels.length === 0 ? (
                <p className="muted" style={{ marginTop: 12 }}>
                  No parcels booked yet.
                </p>
              ) : (
                <ul className="parcel-list" style={{ marginTop: 16 }}>
                  {parcels.map((p) => (
                    <li key={p._id}>
                      <button
                        type="button"
                        className="parcel-btn"
                        aria-pressed={p._id === selectedId}
                        onClick={() => {
                          setSelectedId(p._id);
                          setActionMsg('');
                        }}
                      >
                        <span className="mono small">{p.trackingId}</span>
                        <span className="route">
                          {p.originHubId?.name || 'Origin'} → {p.destinationCity}
                        </span>
                        <span className="sub">
                          <span
                            className={`pill ${
                              p.status === 'delivered'
                                ? 'done'
                                : p.status === 'cancelled'
                                ? ''
                                : 'live'
                            }`}
                          >
                            {STATUS_LABEL[p.status] || p.status}
                          </span>
                          <span>{p.weightKg} kg · {p.serviceType}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card" aria-labelledby="editor-title">
              {selectedParcel ? (
                <>
                  <h3 id="editor-title" className="mono">
                    {selectedParcel.trackingId}
                  </h3>
                  <div className="editor-meta" style={{ marginTop: 12 }}>
                    <p>
                      {selectedParcel.originHubId?.name || 'Origin'} →{' '}
                      {selectedParcel.destinationCity}
                    </p>
                    <p className="small muted">
                      {selectedParcel.weightKg} kg · {selectedParcel.serviceType} · ₹
                      {selectedParcel.charge}
                    </p>
                    <p className="row small">
                      Current status{' '}
                      <span
                        className={`pill ${
                          selectedParcel.status === 'delivered'
                            ? 'done'
                            : selectedParcel.status === 'cancelled'
                            ? ''
                            : 'live'
                        }`}
                      >
                        {STATUS_LABEL[selectedParcel.status] || selectedParcel.status}
                      </span>
                    </p>
                  </div>

                  <div className="save-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!nextStatus}
                      onClick={handleAdvanceStatus}
                    >
                      {nextStatus
                        ? `Move to ${STATUS_LABEL[nextStatus]}`
                        : 'No further updates'}
                    </button>
                  </div>

                  {actionMsg && (
                    <p className="small" style={{ marginTop: 12, fontWeight: 600 }}>
                      {actionMsg}
                    </p>
                  )}
                </>
              ) : (
                <p className="muted">Select a parcel from the queue to update its status.</p>
              )}
            </section>
          </div>

          <section className="card" aria-labelledby="hub-control-title">
            <h3 id="hub-control-title">Hub operational status</h3>
            <div className="toolbar" style={{ marginTop: 16 }}>
              <div>
                <label className="sr-only" htmlFor="agent-hub-search">
                  Search hubs
                </label>
                <input
                  id="agent-hub-search"
                  type="search"
                  value={hubSearch}
                  onChange={(e) => setHubSearch(e.target.value)}
                  placeholder="Search by name, city or pincode"
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="agent-hub-filter">
                  Filter by status
                </label>
                <select
                  id="agent-hub-filter"
                  value={hubFilter}
                  onChange={(e) => setHubFilter(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="on">Operational</option>
                  <option value="off">Paused</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Hub</th>
                    <th scope="col">City</th>
                    <th scope="col">Pincode</th>
                    <th scope="col">Operational</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHubs.map((hub) => (
                    <tr key={hub._id}>
                      <th scope="row">{hub.name}</th>
                      <td>{hub.city}</td>
                      <td className="mono">{hub.pincode}</td>
                      <td>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={hub.isOperational}
                          className="switch"
                          onClick={() => handleToggleHub(hub._id)}
                        >
                          {hub.isOperational ? 'Operational' : 'Paused'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="cache-note">
              Hub list is cached for 60s; toggling any hub invalidates the cache immediately.
            </p>
          </section>
        </>
      )}
    </section>
  );
}
