const express = require('express');
const { Certificate } = require('../models');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const certificates = await Certificate.findAll({ order: [['issueDate', 'DESC']] });
    res.json(certificates);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const certificate = await Certificate.findByPk(req.params.id);
    if (!certificate) return res.status(404).json({ message: '자격증을 찾을 수 없습니다.' });
    res.json(certificate);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const certificate = await Certificate.create({ ...req.body, userId: req.user?.id || null });
    res.status(201).json(certificate);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const [updated] = await Certificate.update(req.body, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ message: '수정할 자격증이 없습니다.' });
    res.json({ message: '자격증이 수정되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Certificate.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ message: '삭제할 자격증이 없습니다.' });
    res.json({ message: '자격증이 삭제되었습니다.', id: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;