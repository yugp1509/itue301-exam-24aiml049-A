const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} | ${trackingId} -> ${destinationCity} (${email || 'no-email'})`);
    await delay(2000);
    console.log(`[NOTIFY] done  ${new Date().toISOString()} | ${trackingId} SMS sent`);
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
  }
});
