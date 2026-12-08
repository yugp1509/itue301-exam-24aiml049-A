const STATUS_COLOR_MAP = {
  booked: { bg: '#DBEAFE', color: '#1E40AF', border: '#93C5FD' },
  'in-transit': { bg: '#FFEDD5', color: '#C2410C', border: '#FDBA74' },
  'out-for-delivery': { bg: '#F3E8FF', color: '#6B21A8', border: '#D8B4FE' },
  delivered: { bg: '#DCFCE7', color: '#166534', border: '#86EFAC' },
  cancelled: { bg: '#E5E7EB', color: '#374151', border: '#D1D5DB' }
};

const STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STEP_LABELS = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub,
  onCancel
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const currentStepIndex = STEPS.indexOf(status);

  return (
    <article className="card">
      <div className="label-head">
        <div>
          <p className="mono small muted">{trackingId}</p>
          <h3 style={{ marginTop: 4 }}>
            {originHub ? `${originHub.name} → ${destinationCity}` : destinationCity}
          </h3>
        </div>

        <div className="row" style={{ gap: 8 }}>
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="pill"
            style={{
              backgroundColor: pillStyle.bg,
              color: pillStyle.color,
              borderColor: pillStyle.border
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="barcode" aria-hidden="true" />

      <dl className="meta">
        <div>
          <dt>Destination city</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd style={{ textTransform: 'capitalize' }}>{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd className="mono">₹{Number(charge).toLocaleString('en-IN')}</dd>
        </div>
      </dl>

      {status === 'cancelled' ? (
        <p className="cancelled-note">
          This parcel was cancelled. Contact the origin hub for assistance.
        </p>
      ) : (
        <ol className="steps" aria-label="Delivery progress">
          {STEPS.map((step, index) => {
            const isDone =
              index < currentStepIndex ||
              (index === currentStepIndex && status === 'delivered');
            const isCurrent = index === currentStepIndex;
            const classes = [isDone ? 'done' : '', isCurrent ? 'current' : '']
              .filter(Boolean)
              .join(' ');
            return (
              <li
                key={step}
                className={classes}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {STEP_LABELS[step]}
              </li>
            );
          })}
        </ol>
      )}

      {status === 'booked' && typeof onCancel === 'function' && (
        <div className="row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
