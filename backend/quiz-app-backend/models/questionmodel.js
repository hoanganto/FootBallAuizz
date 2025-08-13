const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question_text: { type: String, required: true },
  image_url: { type: String },
  option: { type: [String], required: true },
  level: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  correct_answer: { type: Number, required: true },  // index của đáp án đúng
  score: { type: Number, default: 1 }
});

module.exports = mongoose.model('Question', questionSchema);
