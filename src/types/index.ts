// 任务状态类型（固定三个值）
export type TaskStatus = 'todo' | 'in-progress' | 'done';

// 单个任务的数据结构
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: number;
}

// 新建任务时用的类型（不需要 id 和 createdAt）
export type NewTask = Omit<Task, 'id' | 'createdAt'>;