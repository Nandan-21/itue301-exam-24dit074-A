require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const INITIAL_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395001',
    isOperational: false, // At least one inactive hub required by Task 4
  },
  {
    name: 'Anand Charotar Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
];

const seedDatabase = async () => {
  let hubsInserted = 0;
  for (const hubData of INITIAL_HUBS) {
    const existingHub = await Hub.findOne({
      name: hubData.name,
      pincode: hubData.pincode,
    });
    if (!existingHub) {
      await Hub.create(hubData);
      hubsInserted += 1;
    }
  }

  // Idempotent seed for test agent and test customer accounts
  let usersInserted = 0;
  const seedAccounts = [
    {
      name: 'SwiftParcel Delivery Agent',
      email: 'agent@swiftparcel.in',
      passwordPlain: 'Agent@123',
      phone: '9876543210',
      role: 'agent',
    },
    {
      name: 'Nandan Vakani',
      email: 'customer@swiftparcel.in',
      passwordPlain: 'Customer@123',
      phone: '9876501234',
      role: 'customer',
    },
  ];

  for (const account of seedAccounts) {
    const existingUser = await Customer.findOne({ email: account.email });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(account.passwordPlain, 10);
      await Customer.create({
        name: account.name,
        email: account.email,
        password: hashedPassword,
        phone: account.phone,
        role: account.role,
      });
      usersInserted += 1;
    }
  }

  console.log(
    `[SEED] Completed safely. Hubs added: ${hubsInserted}, Accounts added: ${usersInserted}`
  );
};

// Allow running directly via `node utils/seed.js` or `npm run seed`
if (require.main === module) {
  connectDB()
    .then(seedDatabase)
    .then(() => mongoose.connection.close())
    .then(() => {
      console.log('[SEED] Database connection closed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[SEED] Failed:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase, INITIAL_HUBS };
