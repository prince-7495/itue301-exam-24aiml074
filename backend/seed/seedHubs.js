/**
 * Hub Seed Script
 * Usage: npm run seed  (from /backend directory)
 *
 * Seeds at least 3 hubs into MongoDB.
 * Safe to run multiple times — uses upsert to avoid duplicates.
 * One hub is seeded as non-operational (Vadodara Hub).
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

const HUBS = [
  {
    name: 'Surat Hub',
    city: 'Surat',
    pincode: '395007',
    isOperational: true
  },
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true
  },
  {
    name: 'Vadodara Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false   // Not operational — tests hub validation
  },
  {
    name: 'Mumbai Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true
  },
  {
    name: 'Delhi Hub',
    city: 'Delhi',
    pincode: '110001',
    isOperational: true
  }
];

const seed = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected for seeding');
    console.log(`📊 Database: ${mongoose.connection.name}`);

    let inserted = 0;
    let updated  = 0;

    for (const hub of HUBS) {
      const result = await Hub.findOneAndUpdate(
        { name: hub.name },        // find by name
        { $set: hub },             // set all fields
        { upsert: true, new: true, runValidators: true }
      );

      // Upsert: if the doc was newly created, upsertedId is set
      if (result.isNew) {
        inserted++;
        console.log(`  ➕ Inserted: ${hub.name} (${hub.city}) [${hub.isOperational ? 'Operational' : 'NOT Operational'}]`);
      } else {
        updated++;
        console.log(`  🔄 Updated : ${hub.name} (${hub.city}) [${hub.isOperational ? 'Operational' : 'NOT Operational'}]`);
      }
    }

    // Final count
    const total = await Hub.countDocuments();
    console.log(`\n✅ Seeding complete — ${inserted} inserted, ${updated} updated`);
    console.log(`📦 Total hubs in database: ${total}`);

    // Show all hubs
    const allHubs = await Hub.find().select('name city pincode isOperational');
    console.log('\nAll hubs:');
    allHubs.forEach(h => {
      const status = h.isOperational ? '✅ Operational' : '❌ Not Operational';
      console.log(`  • ${h.name} | ${h.city} | ${h.pincode} | ${status}`);
    });

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    if (error.name === 'ValidationError') {
      Object.values(error.errors).forEach(e => console.error('  -', e.message));
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

seed();
