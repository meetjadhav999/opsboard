require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate({ email: process.argv[2]?.toLowerCase() || '' }, { role: 'admin' });
  console.log(user ? 'Done' : 'User not found');
  await mongoose.disconnect();
})();
