import React, { useState, useMemo } from 'react';
import { useTask } from '../context/TaskContext.jsx';
import Navbar from './Navbar.jsx';
import TaskCard from './TaskCard.jsx';
import TaskModal from './TaskModal.jsx';

const STAT_FILTERS = [
  { key: 'all', label: 'All', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  { key: 'todo', label: 'To Do', color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' },
  { key: 'in-progress', label: 'In Progress', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  { key: 'done', label: 'Done', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' }
];

export default function Dashboard() {
  const { tasks, loading, createTask, updateTask, filters, setFilters } = useTask();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeStatFilter, setActiveStatFilter] = useState('all');

  // Compute stats from ALL tasks (unfiltered)
  const stats = useMemo(() => ({
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length
  }), [tasks]);

  const handleStatClick = (key) => {
    setActiveStatFilter(key);
    setFilters((prev) => ({ ...prev, status: key === 'all' ? '' : key }));
  };

  const handleSearch = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handlePriorityFilter = (e) => {
    setFilters((prev) => ({ ...prev, priority: e.target.value }));
  };

  const handleStatusFilter = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, status: value }));
    setActiveStatFilter(value || 'all');
  };

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSave = async (data) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask(data);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
            <p className="text-gray-500 text-sm mt-1">
              {tasks.length === 0 ? 'No tasks yet' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {STAT_FILTERS.map((stat) => (
            <button
              key={stat.key}
              onClick={() => handleStatClick(stat.key)}
              className={`rounded-xl border p-4 text-left transition-all duration-150 hover:shadow-sm ${
                activeStatFilter === stat.key
                  ? `${stat.bg} ${stat.border} shadow-sm`
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`text-2xl font-bold ${activeStatFilter === stat.key ? stat.color : 'text-gray-800'}`}>
                {stats[stat.key]}
              </div>
              <div className={`text-sm mt-0.5 ${activeStatFilter === stat.key ? stat.color : 'text-gray-500'}`}>
                {stat.label}
              </div>
            </button>
          ))}
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={filters.search}
              onChange={handleSearch}
              placeholder="Search tasks..."
              className="input-field pl-9"
            />
          </div>

          {/* Status filter */}
          <select
            value={filters.status}
            onChange={handleStatusFilter}
            className="input-field sm:w-40"
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          {/* Priority filter */}
          <select
            value={filters.priority}
            onChange={handlePriorityFilter}
            className="input-field sm:w-40"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Task grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 text-sm">Loading tasks...</p>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            {filters.search || filters.status || filters.priority ? (
              <>
                <h3 className="text-lg font-semibold text-gray-800 mb-1">No tasks match your filters</h3>
                <p className="text-gray-500 text-sm mb-4">Try adjusting your search or filter criteria.</p>
                <button
                  onClick={() => {
                    setFilters({ status: '', priority: '', search: '' });
                    setActiveStatFilter('all');
                  }}
                  className="btn-secondary text-sm"
                >
                  Clear filters
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-gray-800 mb-1">No tasks yet</h3>
                <p className="text-gray-500 text-sm mb-4">Create your first task to get started.</p>
                <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Task
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={openEdit} />
            ))}
          </div>
        )}
      </main>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}
