const express = require('express');
const { Activity } = require('../models');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const activities = await Activity.findAll({ order: [['createdAt', 'DESC']] });
    res.json(activities);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const activity = await Activity.findByPk(req.params.id);
    if (!activity) return res.status(404).json({ message: '대외활동을 찾을 수 없습니다.' });
    res.json(activity);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const activity = await Activity.create({ ...req.body, userId: req.user?.id || null });
    res.status(201).json(activity);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Activity.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ message: '수정할 대외활동이 없습니다.' });
    res.json({ message: '대외활동이 수정되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Activity.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: '삭제할 대외활동이 없습니다.' });
    res.json({ message: '대외활동이 삭제되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;