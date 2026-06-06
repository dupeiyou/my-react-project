import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Task, NewTask } from '../types';

interface TaskContextType {
  tasks: Task[];  // 确保导出 tasks
  addTask: (newTask: NewTask) => void;
  updateTask: (id: string, updatedTask: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  resetToDefault: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const defaultTasks: Task[] = [
  {
    id: '1',
    title: '学习 React Hooks',
    description: '掌握 useState、useEffect 等基础 Hooks',
    status: 'todo',
    createdAt: Date.now(),
  },
  {
    id: '2',
    title: '搭建项目结构',
    description: '创建 types 文件夹，定义数据类型',
    status: 'in-progress',
    createdAt: Date.now(),
  },
  {
    id: '3',
    title: '部署到 Netlify',
    description: '打包并上传到 Netlify，获得在线网址',
    status: 'done',
    createdAt: Date.now(),
  },
];

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    } else {
      setTasks(defaultTasks);
      localStorage.setItem('tasks', JSON.stringify(defaultTasks));
    }
  }, []);

  const saveToLocalStorage = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('tasks', JSON.stringify(newTasks));
  };

  const addTask = (newTask: NewTask) => {
    const taskToAdd: Task = {
      ...newTask,
      id: Date.now().toString(),
      createdAt: Date.now(),
    };
    saveToLocalStorage([...tasks, taskToAdd]);
  };

  const updateTask = (id: string, updatedTask: Partial<Task>) => {
    const newTasks = tasks.map(task =>
      task.id === id ? { ...task, ...updatedTask } : task
    );
    saveToLocalStorage(newTasks);
  };

  const deleteTask = (id: string) => {
    const newTasks = tasks.filter(task => task.id !== id);
    saveToLocalStorage(newTasks);
  };

  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter(task => task.status === status);
  };

  const resetToDefault = () => {
    setTasks(defaultTasks);
    localStorage.setItem('tasks', JSON.stringify(defaultTasks));
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, getTasksByStatus, resetToDefault }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};