require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const GUJARAT_HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Textile Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Junction', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Rajkot Central Depot', city: 'Rajkot', pincode: '360001', isOperational: true },
  { name: 'Anand Station Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Nadiad Junction Hub', city: 'Nadiad', pincode: '387001', isOperational: true },
  { name: 'Gandhinagar Sector Hub', city: 'Gandhinagar', pincode: '382010', isOperational: true },
  { name: 'Bhavnagar Port Hub', city: 'Bhavnagar', pincode: '364001', isOperational: true },
  { name: 'Jamnagar Dispatch', city: 'Jamnagar', pincode: '361001', isOperational: true },
  { name: 'Junagadh Station Hub', city: 'Junagadh', pincode: '362001', isOperational: true },
  { name: 'Bharuch Industrial Hub', city: 'Bharuch', pincode: '392001', isOperational: true },
  { name: 'Navsari Station Hub', city: 'Navsari', pincode: '396445', isOperational: true },
  { name: 'Vapi Industrial Hub', city: 'Vapi', pincode: '396191', isOperational: true },
  { name: 'Mehsana North Hub', city: 'Mehsana', pincode: '384001', isOperational: true },
  { name: 'Morbi Ceramic Hub', city: 'Morbi', pincode: '363641', isOperational: true },
  { name: 'Gandhidham Port Hub', city: 'Gandhidham', pincode: '370201', isOperational: true },
  { name: 'Valsad Station Hub', city: 'Valsad', pincode: '396001', isOperational: true },
  { name: 'Palanpur Junction Hub', city: 'Palanpur', pincode: '385001', isOperational: true },
  { name: 'Surendranagar Hub', city: 'Surendranagar', pincode: '363001', isOperational: true },
  { name: 'Bhuj Kutch Hub', city: 'Bhuj', pincode: '370001', isOperational: false }
];

async function seedHubs() {
  await connectDB();
  const existing = await Hub.find().sort({ createdAt: 1 });

  // Update any existing hub documents in-place so existing Parcel references remain valid
  for (let i = 0; i < existing.length && i < GUJARAT_HUBS.length; i += 1) {
    existing[i].name = GUJARAT_HUBS[i].name;
    existing[i].city = GUJARAT_HUBS[i].city;
    existing[i].pincode = GUJARAT_HUBS[i].pincode;
    existing[i].isOperational = GUJARAT_HUBS[i].isOperational;
    await existing[i].save();
  }

  if (GUJARAT_HUBS.length > existing.length) {
    await Hub.insertMany(GUJARAT_HUBS.slice(existing.length));
  }

  console.log(`Synced ${GUJARAT_HUBS.length} Gujarat hubs (including 1 non-operational hub).`);
  await mongoose.disconnect();
}

seedHubs().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
