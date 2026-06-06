import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, Typography, Space } from 'antd';
import { EditOutlined, DeleteOutlined, HolderOutlined } from '@ant-design/icons';
import type { Task } from '../types';

const { Text } = Typography;

interface SortableTaskCardProps {
  id: string;
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

const SortableTaskCard: React.FC<SortableTaskCardProps> = ({ id, task, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginBottom: '12px',
    opacity: isDragging ? 0.5 : 1,
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onEdit();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onDelete();
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        size="small"
        hoverable
        style={{ cursor: 'default' }}
        bodyStyle={{ padding: '12px' }}
      >
        {/* 可拖拽区域：只有拖拽手柄可以触发拖拽 */}
        <div 
          {...attributes} 
          {...listeners}
          style={{ 
            cursor: 'grab', 
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <HolderOutlined style={{ color: '#999', fontSize: '14px' }} />
          <Text strong style={{ flex: 1 }}>{task.title}</Text>
        </div>
        
        {/* 任务描述 */}
        <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '8px' }}>
          {task.description}
        </Text>
        
        {/* 创建时间和操作按钮 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary" style={{ fontSize: '10px' }}>
            创建于 {new Date(task.createdAt).toLocaleDateString()}
          </Text>
          <Space size="small">
            <EditOutlined 
              onClick={handleEdit}
              style={{ cursor: 'pointer', color: '#1890ff' }}
            />
            <DeleteOutlined 
              onClick={handleDelete}
              style={{ cursor: 'pointer', color: '#ff4d4f' }}
            />
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default SortableTaskCard;