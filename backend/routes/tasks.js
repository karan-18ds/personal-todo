const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.use(auth); // every task route requires login

// Only these fields can be set by the client. "user" is deliberately not here.
function pick(body) {
  const out = {};
  if (body.title !== undefined) out.title = String(body.title).trim();
  if (body.description !== undefined) out.description = String(body.description).trim();
  if (body.priority !== undefined) out.priority = body.priority;
  if (body.dueDate !== undefined) out.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  return out;
}

// find ONE task, but only if it belongs to the logged-in user
const findMine = (req) =>
  mongoose.isValidObjectId(req.params.id)
    ? Task.findOne({ _id: req.params.id, user: req.userId })
    : null;


    const PRIORITIES = ['low', 'medium', 'high'];

// Builds the MongoDB filter. "user" is ALWAYS included, so a user only ever sees their own tasks.
function buildFilter(userId, q) {
  const filter = { user: userId };
  const now = new Date();

  if (q.status === 'pending') filter.completed = false;
  if (q.status === 'completed') filter.completed = true;
  if (q.status === 'overdue') { filter.completed = false; filter.dueDate = { $lt: now }; }
  if (q.status === 'upcoming') { filter.completed = false; filter.dueDate = { $gte: now }; }

  if (PRIORITIES.includes(q.priority)) filter.priority = q.priority;

  if (q.search) {
    // escape special characters so the search text can't break the regex
    const text = String(q.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(text, 'i');
    filter.$or = [{ title: re }, { description: re }];
  }
  return filter;
}

// GET /api/tasks?status=overdue&priority=high&search=report
router.get('/', async (req, res) => {
  const tasks = await Task.find(buildFilter(req.userId, req.query)).lean();

  // open tasks first, earliest due date first, tasks without a due date last
  tasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const ad = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const bd = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return ad - bd || new Date(b.createdAt) - new Date(a.createdAt);
  });

  res.json(tasks);
});



router.get('/stats', async (req, res) => {
  const now = new Date();
  const base = buildFilter(req.userId, { priority: req.query.priority, search: req.query.search });
  const [all, pending, completed, overdue, upcoming] = await Promise.all([
    Task.countDocuments(base),
    Task.countDocuments({ ...base, completed: false }),
    Task.countDocuments({ ...base, completed: true }),
    Task.countDocuments({ ...base, completed: false, dueDate: { $lt: now } }),
    Task.countDocuments({ ...base, completed: false, dueDate: { $gte: now } }),
  ]);
  res.json({ all, pending, completed, overdue, upcoming });
});

router.post('/', async (req, res) => {
  const fields = pick(req.body);
  if (!fields.title) return res.status(400).json({ message: 'Title is required' });
  const task = await Task.create({ ...fields, user: req.userId });
  res.status(201).json(task);
});

router.put('/:id', async (req, res) => {
  const task = await findMine(req);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  Object.assign(task, pick(req.body));
  await task.save();
  res.json(task);
});

router.patch('/:id/toggle', async (req, res) => {
  const task = await findMine(req);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date() : null;
  await task.save();
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
  const result = await Task.deleteOne({ _id: req.params.id, user: req.userId });
  if (!result.deletedCount) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
});

module.exports = router;