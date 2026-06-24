const express = require('express');
const { prepare } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks
router.get('/', (req, res) => {
  const { status, priority, search } = req.query;
  const userId = req.user.id;

  try {
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const tasks = prepare(query).all(...params);
    res.json({ tasks });
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { title, description, status, priority, due_date } = req.body;
  const userId = req.user.id;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const taskStatus = status || 'todo';
  const taskPriority = priority || 'medium';

  const validStatuses = ['todo', 'in-progress', 'done'];
  const validPriorities = ['low', 'medium', 'high'];

  if (!validStatuses.includes(taskStatus)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  if (!validPriorities.includes(taskPriority)) {
    return res.status(400).json({ error: 'Invalid priority value' });
  }

  try {
    const result = prepare(
      `INSERT INTO tasks (title, description, status, priority, due_date, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      title.trim(),
      description || null,
      taskStatus,
      taskPriority,
      due_date || null,
      userId
    );

    const task = prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('task:created', { task });
    }

    res.status(201).json({ task });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { title, description, status, priority, due_date } = req.body;

  try {
    const existing = prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found or not authorized' });
    }

    const validStatuses = ['todo', 'in-progress', 'done'];
    const validPriorities = ['low', 'medium', 'high'];

    const newTitle = title !== undefined ? title.trim() : existing.title;
    const newDescription = description !== undefined ? description : existing.description;
    const newStatus = status !== undefined ? status : existing.status;
    const newPriority = priority !== undefined ? priority : existing.priority;
    const newDueDate = due_date !== undefined ? due_date : existing.due_date;

    if (!newTitle) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    if (!validPriorities.includes(newPriority)) {
      return res.status(400).json({ error: 'Invalid priority value' });
    }

    prepare(
      `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?,
       updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`
    ).run(newTitle, newDescription, newStatus, newPriority, newDueDate || null, id, userId);

    const task = prepare('SELECT * FROM tasks WHERE id = ?').get(id);

    const io = req.app.get('io');
    if (io) {
      io.emit('task:updated', { task });
    }

    res.json({ task });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const existing = prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found or not authorized' });
    }

    prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, userId);

    const io = req.app.get('io');
    if (io) {
      io.emit('task:deleted', { taskId: Number(id) });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/tasks/:id/status
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { status } = req.body;

  const validStatuses = ['todo', 'in-progress', 'done'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Valid status is required' });
  }

  try {
    const existing = prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found or not authorized' });
    }

    prepare(
      'UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?'
    ).run(status, id, userId);

    const task = prepare('SELECT * FROM tasks WHERE id = ?').get(id);

    const io = req.app.get('io');
    if (io) {
      io.emit('task:updated', { task });
    }

    res.json({ task });
  } catch (err) {
    console.error('Update status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
