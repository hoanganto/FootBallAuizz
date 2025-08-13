const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

router.post('/submit', quizController.submitQuiz);
router.get('/quiz/:quizId/details', quizController.getQuizDetail);

module.exports = router;
