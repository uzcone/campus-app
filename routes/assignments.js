const express = require('express');
const { Assignment, Course } = require('../models');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.isCompleted !== undefined) where.isCompleted = req.query.isCompleted === 'true';
    if (req.query.CourseId) where.CourseId = req.query.CourseId;

    const assignments = await Assignment.findAll({
      where,
      include: [{ model: Course, attributes: ['id', 'title', 'professor'] }],
      order: [['dueDate', 'ASC']],
    });
    res.json(assignments);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id, {
      include: [{ model: Course, attributes: ['id', 'title', 'professor'] }],
    });
    if (!assignment) return res.status(404).json({ message: '과제를 찾을 수 없습니다.' });
    res.json(assignment);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const assignment = await Assignment.create({
      ...req.body,
      courseTitle: req.body.courseTitle || '과목 과제',
      userId: req.user?.id || null,
    });
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Assignment.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ message: '수정할 과제가 없습니다.' });
    res.json({ message: '과제가 수정되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Assignment.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: '삭제할 과제가 없습니다.' });
    res.json({ message: '과제가 삭제되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;