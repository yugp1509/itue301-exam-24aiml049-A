import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password };

      const res = await api.post(endpoint, payload);
      login(res.data.customer, res.data.token);
      navigate(res.data.customer.role === 'agent' ? '/agent' : '/book');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="auth-title">
      <div className="view-head">
        <h2 id="auth-title">
          {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create a customer account'}
        </h2>
        <p className="muted small">Book and track courier parcels in real time</p>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
            <h3>{mode === 'login' ? 'Account sign in' : 'Register'}</h3>
            <div className="seg" style={{ background: 'var(--paper)' }}>
              <button
                type="button"
                aria-pressed={mode === 'login'}
                style={{ color: mode === 'login' ? 'var(--ink)' : 'var(--slate)' }}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={mode === 'register'}
                style={{ color: mode === 'register' ? 'var(--ink)' : 'var(--slate)' }}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Register
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="field">
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anjali R."
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-phone">Phone number</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </div>

            {error && (
              <div className="alert-error" role="alert" style={{ marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading
                ? 'Please wait…'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </button>
          </form>
        </section>

        <section className="card">
          <h3>Regional courier booking &amp; tracking</h3>
          <div className="barcode" aria-hidden="true" />
          <dl className="meta">
            <div>
              <dt>Standard rate</dt>
              <dd>₹50 base + ₹20 / kg</dd>
            </div>
            <div>
              <dt>Express multiplier</dt>
              <dd>1.5× standard price</dd>
            </div>
            <div>
              <dt>Weight range</dt>
              <dd>0.1 kg – 30 kg</dd>
            </div>
            <div>
              <dt>Tracking</dt>
              <dd>Live status &amp; instant cancel</dd>
            </div>
          </dl>
        </section>
      </div>
    </section>
  );
}
