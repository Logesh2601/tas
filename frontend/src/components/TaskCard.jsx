import React, { useState } from 'react';
import { useTask } from '../context/TaskContext.jsx';

const STATUS_CYCLE = ['todo', 'in-progress', 'done'];

const STATUS_STYLES = {
  'todo': 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  'in-progress': 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  'done': 'bg-green-100 text-green-700 hover:bg-green-200'
};

const STATUS_LABELS = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done'
};

const PRIORITY_STYLES = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700'
};

const PRIORITY_DOT = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-green-500'
};

function isOverdue(dueDate) {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  due.setHours(23, 59, 59, 999);
  return due < new Date();
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TaskCard({ task, onEdit }) {
  const { deleteTask, updateTaskStatus } = useTask();
  const [deleting, setDeleting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const overdue = isOverdue(task.due_date) && task.status !== 'done';

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleting(false);
    }
  };

  const handleStatusCycle = async () => {
    const currentIndex = STATUS_CYCLE.indexOf(task.status);
    const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
    setStatusUpdating(true);
    try {
      await updateTaskStatus(task.id, nextStatus);
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div className={`card flex flex-col gap-3 group ${overdue ? 'border-l-4 border-l-red-400' : ''}`}>
      {/* Priority + Status row */}
      <div className="flex items-center justify-between gap-2">
        <span className={`badge ${PRIORITY_STYLES[task.priority]}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[task.priority]} mr-1.5`}></span>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>

        <button
          onClick={handleStatusCycle}
          disabled={statusUpdating}
          title="Click to cycle status"
          className={`badge cursor-pointer transition-colors duration-150 ${STATUS_STYLES[task.status]} ${statusUpdating ? 'opacity-60' : ''}`}
        >
          {statusUpdating ? (
            <span className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 border border-current border-t-transparent rounded-full animate-spin"></div>
              ...
            </span>
          ) : (
            STATUS_LABELS[task.status]
          )}
        </button>
      </div>

      {/* Title */}
      <h3 className={`font-semibold text-gray-900 leading-snug line-clamp-2 ${task.status === 'done' ? 'line-through text-gray-400' : ''}`}>
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Due date */}
      {task.due_date && (
        <div className={`flex items-center gap-1.5 text-xs font-medium ${overdue ? 'text-red-600' : 'text-gray-400'}`}>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {overdue && <span>Overdue · </span>}
          {formatDate(task.due_date)}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-gray-100">
        <button
          onClick={() => onEdit(task)}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm text-gray-600 hover:text-indigo-600 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors duration-150"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </button>
        <div className="w-px h-5 bg-gray-200"></div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm text-gray-600 hover:text-red-600 py-1.5 rounded-lg hover:bg-red-50 transition-colors duration-150 disabled:opacity-60"
        >
          {deleting ? (
            <div className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          )}
          Delete
        </button>
      </div>
    </div>
  );
}
