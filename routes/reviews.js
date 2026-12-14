const express = require('express');
const { Review, Course, User } = require('../models');

const router = express.Router();

// 1. 강의평 전체 조회 (과목별 필터링 + 과목·작성자 조인)
router.get('/', async (req, res, next) => {
  try {
    const where = req.query.courseId ? { courseId: req.query.courseId } : {};
    const reviews = await Review.findAll({
      where,
      include: [
        { model: Course, attributes: ['id', 'title', 'professor'] },
        { model: User, attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
});

// 2. 특정 강의평 상세 조회
router.get('/:id', async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.id, {
      include: [
        { model: Course, attributes: ['id', 'title', 'professor'] },
        { model: User, attributes: ['id', 'name'] },
      ],
    });
    if (!review) return res.status(404).json({ message: '강의평을 찾을 수 없습니다.' });
    res.json(review);
  } catch (err) {
    next(err);
  }
});

// 3. 강의평 등록
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user?.id || req.body.userId || null;
    if (userId) {
      await User.findOrCreate({
        where: { id: userId },
        defaults: { name: req.body.userName || userId },
      });
    }
    const review = await Review.create({ ...req.body, userId });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

// 4. 강의평 수정
router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Review.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ message: '수정할 강의평이 없습니다.' });
    res.json({ message: '강의평이 수정되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

// 5. 강의평 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Review.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: '삭제할 강의평이 없습니다.' });
    res.json({ message: '강의평이 삭제되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;