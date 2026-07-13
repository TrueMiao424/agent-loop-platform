import React from 'react';
import { Task } from '../../../hooks/useTaskFilter';

interface TaskListProps {
  tasks: Task[];
  hasResults: boolean;
  searchActive: boolean;
  selectedTaskId?: string;
  onSelectTask?: (taskId: string) => void;
}

const statusConfig: Record<Task['status'], { label: string; color: string }> = {
  todo: { label: '待办', color: '#6b7280' },
  in_progress: { label: '进行中', color: '#3b82f6' },
  done: { label: '已完成', color: '#10b981' },
};

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  hasResults,
  searchActive,
  selectedTaskId,
  onSelectTask,
}) => {
  if (!hasResults) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIcon}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d1d5db"
            strokeWidth="1.5"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
        </div>
        <p style={styles.emptyText}>未找到任务</p>
        {searchActive && (
          <p style={styles.emptyHint}>尝试使用其他关键词搜索</p>
        )}
      </div>
    );
  }

  return (
    <ul style={styles.list} role="listbox" aria-label="任务列表">
      {tasks.map((task) => {
        const config = statusConfig[task.status];
        const isSelected = task.id === selectedTaskId;
        return (
          <li
            key={task.id}
            role="option"
            aria-selected={isSelected}
            style={{
              ...styles.item,
              ...(isSelected ? styles.itemSelected : {}),
            }}
            onClick={() => onSelectTask?.(task.id)}
          >
            <span
              style={{
                ...styles.statusDot,
                backgroundColor: config.color,
              }}
            />
            <div style={styles.itemContent}>
              <span style={styles.itemTitle}>{task.title}</span>
              <span style={styles.itemMeta}>
                {config.label}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

const styles: Record<string, React.CSSProperties> = {
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    overflowY: 'auto',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 16px',
    cursor: 'pointer',
    borderBottom: '1px solid #f3f4f6',
    transition: 'background-color 0.15s',
  },
  itemSelected: {
    backgroundColor: '#eff6ff',
    borderLeft: '3px solid #3b82f6',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
    marginRight: '10px',
  },
  itemContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  itemTitle: {
    fontSize: '14px',
    color: '#111827',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  itemMeta: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
  },
  emptyIcon: {
    marginBottom: '16px',
  },
  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '0 0 4px 0',
    fontWeight: 500,
  },
  emptyHint: {
    fontSize: '13px',
    color: '#9ca3af',
    margin: 0,
  },
};

export default TaskList;