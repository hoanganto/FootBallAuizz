const Quiz = require('../models/Quiz');
const QuizDetail = require('../models/QuizDetail');


exports.submitQuiz = async (req, res) => {
  try {
    const { user_id, level, score, start_time, end_time, details } = req.body;

    if (!details || !Array.isArray(details)) {
      return res.status(400).json({ message: 'Details must be an array.' });
    }

    const newQuiz = await Quiz.create({ user_id, level, score, start_time, end_time });

    const quizDetails = details.map(item => ({
      quiz_id: newQuiz._id,
      question_id: item.question_id,
      selected_answer: item.selected_answer,
      is_correct: item.is_correct
    }));

    await QuizDetail.insertMany(quizDetails);

    res.status(201).json({ message: 'Quiz saved successfully', quizId: newQuiz._id });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Failed to save quiz', error: error.message });
  }
};

exports.getQuizDetail = async (req, res) => {
  try {
    const { quizId } = req.params;

    const details = await QuizDetail.find({ quiz_id: quizId })
      .populate('question_id') // để lấy nội dung câu hỏi
      .lean();

    res.status(200).json(details);
  } catch (error) {
    console.error('Get quiz detail error:', error);
    res.status(500).json({ message: 'Failed to get quiz detail' });
  }
};

