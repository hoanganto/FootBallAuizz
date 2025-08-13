const express = require('express');
const router = express.Router();
const { getMe } = require('../controllers/userController');
const { authenticateToken} = require('../middleware/authMIddleware');

router.get('/me', authenticateToken, getMe);

module.exports = router;