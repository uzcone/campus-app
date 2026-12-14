const express = require('express');
const { Course, User, Assignment, Review } = require('../models');

const router = express.Router();

// 1. 개설 과목 전체 조회 (수강생·과제·강의평 조인 조회)
router.get('/', async (req, res, next) => {
  try {
    const where = req.query.semester ? { semester: req.query.semester } : {};
    const courses = await Course.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'name'], through: { attributes: [] } },
        { model: Assignment },
        { model: Review },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(courses);
  } catch (err) {
    next(err);
  }
});

// 2. 특정 과목 상세 조회
router.get('/:id', async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ['id', 'name'], through: { attributes: [] } },
        { model: Assignment },
        { model: Review },
      ],
    });
    if (!course) return res.status(404).json({ message: '과목을 찾을 수 없습니다.' });
    res.json(course);
  } catch (err) {
    next(err);
  }
});

// 3. 새 개설 과목 등록
router.post('/', async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
});

// 4. 과목 정보 수정
router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Course.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ message: '수정할 과목이 없습니다.' });
    res.json({ message: '과목이 수정되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

// 5. 과목 삭제
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Course.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: '삭제할 과목이 없습니다.' });
    res.json({ message: '과목이 삭제되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

// 6. 수강신청 (User ↔ Course N:M 연결)
router.post('/:id/enroll', async (req, res, next) => {
  try {
    const userId = req.user?.id || req.body.userId;
    if (!userId) return res.status(400).json({ message: '학생 ID가 필요합니다.' });

    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: '과목을 찾을 수 없습니다.' });

    const [user] = await User.findOrCreate({
      where: { id: userId },
      defaults: { name: req.body.userName || userId },
    });
    await course.addUser(user);
    res.status(201).json({ message: '수강신청 완료', courseId: course.id, userId: user.id });
  } catch (err) {
    next(err);
  }
});

// 7. 수강취소 (User ↔ Course N:M 해제)
router.delete('/:id/enroll', async (req, res, next) => {
  try {
    const userId = req.user?.id || req.body?.userId || req.query.userId;
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: '과목을 찾을 수 없습니다.' });

    await course.removeUser(userId);
    res.json({ message: '수강신청 취소', courseId: course.id, userId });
  } catch (err) {
    next(err);
  }
});

module.exports = router;