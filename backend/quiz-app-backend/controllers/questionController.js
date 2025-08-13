const Question = require('../models/questionmodel');

exports.getQuestionsByLevel = async (req, res) => {
  try {
    const { level } = req.query;
    if (!['easy', 'medium', 'hard'].includes(level)) {
      return res.status(400).json({ message: 'Level không hợp lệ' });
    }

    const questions = await Question.aggregate([
      { $match: { level } },
      { $sample: { size: 7 } }
    ]);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

exports.createQuestion = async (req, res) => {
  try {
    const newQuestion = new Question(req.body);
    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (err) {
    res.status(400).json({ message: 'Lỗi khi tạo câu hỏi', error: err.message });
  }
};


exports.updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Question.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Lỗi khi cập nhật', error: err.message });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Question.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    res.json({ message: 'Đã xóa câu hỏi thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.find().sort({ level: 1 });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
};

