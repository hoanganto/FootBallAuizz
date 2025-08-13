const mongoose = require('mongoose');

const quizDetailSchema = new mongoose.Schema({
  quiz_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  question_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  selected_answer: { type: Number, required: true },
  is_correct: { type: Boolean, required: true },
}, { timestamps: false });

module.exports = mongoose.model('QuizDetail', quizDetailSchema);
