import { useState } from 'react';
import { Layout, Row, Col, Card, Typography, Button, Modal, Form, Input, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { DndContext,type DragEndEvent, closestCorners, useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useTasks } from './context/TaskContext';
import type { NewTask, TaskStatus} from './types';
import SortableTaskCard from './components/SortableTaskCard';

const { Header, Content } = Layout;
const { Title } = Typography;
const { TextArea } = Input;

const columnsConfig: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: '待处理' },
  { id: 'in-progress', title: '进行中' },
  { id: 'done', title: '已完成' },
];

// 可拖拽区域的组件（用于列容器）
function DroppableColumn({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div 
      ref={setNodeRef} 
      style={{ 
        height: '100%',
        transition: 'background-color 0.2s ease',
        backgroundColor: isOver ? '#e6f7ff' : 'transparent',
        borderRadius: '8px',
      }}
    >
      {children}
    </div>
  );
}

function App() {
  const { tasks, addTask, updateTask, deleteTask, resetToDefault } = useTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<{ id: string; title: string; description: string } | null>(null);
  const [form] = Form.useForm();

  // 获取所有任务ID（用于 SortableContext）
  const allTaskIds = tasks.map(task => task.id);

  // 根据状态筛选任务
  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  // 处理拖拽结束 - 支持任意方向跨列拖拽
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // 找到被拖拽的任务
    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;
    
    // 确定目标列ID
    let targetStatus: TaskStatus | null = null;
    
    // 情况1：拖拽到了列容器上（列ID）
    if (overId === 'todo' || overId === 'in-progress' || overId === 'done') {
      targetStatus = overId as TaskStatus;
    } 
    // 情况2：拖拽到了另一个任务卡片上
    else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) {
        targetStatus = overTask.status;
      }
    }
    
    // 如果找到了目标列，且状态不同，则移动任务
    if (targetStatus && targetStatus !== activeTask.status) {
      updateTask(activeId, { status: targetStatus });
      message.success(`任务已移动到「${columnsConfig.find(c => c.id === targetStatus)?.title}」`);
    }
  };

  const handleAddClick = () => {
    setEditingTask(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditClick = (task: { id: string; title: string; description: string }) => {
    setEditingTask(task);
    form.setFieldsValue({ title: task.title, description: task.description });
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    form.validateFields().then(values => {
      if (editingTask) {
        updateTask(editingTask.id, { title: values.title, description: values.description });
        message.success('任务已更新');
      } else {
        const newTask: NewTask = {
          title: values.title,
          description: values.description,
          status: 'todo',
        };
        addTask(newTask);
        message.success('任务已添加');
      }
      setIsModalOpen(false);
      form.resetFields();
    });
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除吗？',
      onOk: () => {
        deleteTask(id);
        message.success('已删除');
      },
    });
  };

  const handleReset = () => {
    Modal.confirm({
      title: '确认重置',
      content: '重置将恢复默认任务列表，当前所有修改将丢失，确定要重置吗？',
      onOk: () => {
        resetToDefault();
        message.success('已恢复默认任务');
      },
    });
  };

  return (
    <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{ backgroundColor: '#001529', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={2} style={{ color: 'white', margin: 0 }}>任务看板</Title>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddClick}>
              新建任务
            </Button>
          </div>
        </Header>
        <Content style={{ padding: '24px' }}>
          {/* 只有一个 SortableContext，包含所有任务 */}
          <SortableContext items={allTaskIds} strategy={verticalListSortingStrategy}>
            <Row gutter={[24, 24]}>
              {columnsConfig.map((column) => (
                <Col key={column.id} xs={24} sm={12} md={8}>
                  <DroppableColumn id={column.id}>
                    <Card
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{column.title}</span>
                          <span style={{ fontSize: '14px', color: '#999' }}>
                            {getTasksByStatus(column.id).length}
                          </span>
                        </div>
                      }
                      style={{ height: 'calc(100vh - 120px)', overflow: 'auto' }}
                    >
                      {getTasksByStatus(column.id).map((task) => (
                        <SortableTaskCard
                          key={task.id}
                          id={task.id}
                          task={task}
                          onEdit={() => handleEditClick({ id: task.id, title: task.title, description: task.description })}
                          onDelete={() => handleDelete(task.id)}
                        />
                      ))}
                      {getTasksByStatus(column.id).length === 0 && (
                        <div style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
                          拖拽任务到此处
                        </div>
                      )}
                    </Card>
                  </DroppableColumn>
                </Col>
              ))}
            </Row>
          </SortableContext>
        </Content>

        <Modal
          title={editingTask ? '编辑任务' : '新建任务'}
          open={isModalOpen}
          onOk={handleSubmit}
          onCancel={() => setIsModalOpen(false)}
          okText="保存"
          cancelText="取消"
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="title"
              label="标题"
              rules={[{ required: true, message: '请输入标题' }]}
            >
              <Input placeholder="例如：学习 TypeScript" />
            </Form.Item>
            <Form.Item
              name="description"
              label="描述"
              rules={[{ required: true, message: '请输入描述' }]}
            >
              <TextArea rows={3} placeholder="详细描述任务内容" />
            </Form.Item>
          </Form>
        </Modal>
      </Layout>
    </DndContext>
  );
}

export default App;