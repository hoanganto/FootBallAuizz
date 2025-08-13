const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const User = require('../models/User');

router.get('/', async (req, res) => {
  const level = req.query.level;
  try {
    const leaderboard = await Quiz.aggregate([
      { $match: { level: level } },

      // Nhóm theo user_id và lấy điểm cao nhất
      {
        $group: {
          _id: "$user_id",
          score: { $max: "$score" },
          documents: {
            $push: {
              score: "$score",
              start_time: "$start_time",
              end_time: "$end_time"
            }
          }
        }
      },

      // Lọc các document có điểm cao nhất
      {
        $addFields: {
          highestScoreDocuments: {
            $filter: {
              input: "$documents",
              as: "doc",
              cond: { $eq: ["$$doc.score", "$score"] }
            }
          }
        }
      },

      // Tìm document có thời gian làm bài ngắn nhất
      {
        $addFields: {
          bestDocument: {
            $reduce: {
              input: "$highestScoreDocuments",
              initialValue: {
                end_time: new Date(2100, 0, 1),
                start_time: new Date(2000, 0, 1)
              },
              in: {
                $cond: {
                  if: {
                    $lt: [
                      { $subtract: ["$$this.end_time", "$$this.start_time"] },
                      { $subtract: ["$$value.end_time", "$$value.start_time"] }
                    ]
                  },
                  then: "$$this",
                  else: "$$value"
                }
              }
            }
          }
        }
      },

      // Tính duration = end - start
      {
        $addFields: {
          start_time: "$bestDocument.start_time",
          end_time: "$bestDocument.end_time",
          duration: {
            $subtract: ["$bestDocument.end_time", "$bestDocument.start_time"]
          }
        }
      },

      // Lấy thông tin người dùng
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },

      // Chọn trường cần thiết
      {
        $project: {
          user_fullname: '$user.fullname',
          score: 1,
          start_time: 1,
          end_time: 1,
          duration: 1
        }
      },

      // Sắp xếp theo điểm giảm dần và thời gian tăng dần
      { $sort: { score: -1, duration: 1 } },

      { $limit: 20 }
    ]);

    res.json(leaderboard);
  } catch (err) {
    console.error("Error in leaderboard:", err);
    res.status(500).json({ message: 'Lỗi server khi lấy bảng xếp hạng' });
  }
});

module.exports = router;
