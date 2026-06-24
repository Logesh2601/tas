import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';
import socket from '../services/socket.js';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;

      const res = await api.get('/tasks', { params });
      setTasks(res.data.tasks);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Socket event listeners for real-time updates
  useEffect(() => {
    const handleTaskCreated = ({ task }) => {
      setTasks((prev) => {
        // Avoid duplicates
        if (prev.find((t) => t.id === task.id)) return prev;
        return [task, ...prev];
      });
    };

    const handleTaskUpdated = ({ task }) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? task : t))
      );
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    };

    socket.on('task:created', handleTaskCreated);
    socket.on('task:updated', handleTaskUpdated);
    socket.on('task:deleted', handleTaskDeleted);

    return () => {
      socket.off('task:created', handleTaskCreated);
      socket.off('task:updated', handleTaskUpdated);
      socket.off('task:deleted', handleTaskDeleted);
    };
  }, []);

  const createTask = async (taskData) => {
    const res = await api.post('/tasks', taskData);
    return res.data.task;
  };

  const updateTask = async (id, taskData) => {
    const res = await api.put(`/tasks/${id}`, taskData);
    return res.data.task;
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
  };

  const updateTaskStatus = async (id, status) => {
    const res = await api.patch(`/tasks/${id}/status`, { status });
    return res.data.task;
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        updateTaskStatus,
        filters,
        setFilters
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTask() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTask must be used within TaskProvider');
  return ctx;
}
