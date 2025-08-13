const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum:['user', 'admin'], default: 'user' }, // Mặc định là user, admin có thể được gán khi tạo tài khoản
});


module.exports = mongoose.model('User', userSchema);