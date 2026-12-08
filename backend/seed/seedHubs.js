require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const SAMPLE_HUBS = [
  { name: 'Coimbatore Central', city: 'Coimbatore', pincode: '641001', isOperational: true },
  { name: 'Salem Junction', city: 'Salem', pincode: '636001', isOperational: true },
  { name: 'Erode Depot', city: 'Erode', pincode: '638001', isOperational: true },
  { name: 'Madurai North', city: 'Madurai', pincode: '625001', isOperational: true },
  { name: 'Karur Dispatch', city: 'Karur', pincode: '639001', isOperational: false }
];

async function seedHubs() {
  await connectDB();
  const existingCount = await Hub.countDocuments();
  if (existingCount > 0) {
    console.log(`Hub collection already has ${existingCount} documents. Skipping seed.`);
  } else {
    await Hub.insertMany(SAMPLE_HUBS);
    console.log(`Seeded ${SAMPLE_HUBS.length} hubs (including 1 non-operational hub).`);
  }
  await mongoose.disconnect();
}

seedHubs().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
