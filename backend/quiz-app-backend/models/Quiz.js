const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  level: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  score: { type: Number, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
}, { timestamps: false });

module.exports = mongoose.model('Quiz', quizSchema);
