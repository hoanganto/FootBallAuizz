const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');

router.get('/', questionController.getQuestionsByLevel); // /api/questions?level=easy
router.get('/all', questionController.getAllQuestions); // admin xem danh sách
router.post('/', questionController.createQuestion); // thêm
router.put('/:id', questionController.updateQuestion); // sửa
router.delete('/:id', questionController.deleteQuestion); // xóa



module.exports = router;

