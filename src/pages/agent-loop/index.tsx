import React, { useState, useMemo } from 'react';
import TaskSearch from './components/TaskSearch';
import TaskList from './components/TaskList';
import { useTaskFilter, Task } from '../../hooks/useTaskFilter';

const mockTasks: Task[] = [
  { id: '1', title: '实现用户登录功能', status: 'done', projectId: 'proj-1', createdAt: '2024-01-15' },
  { id: '2', title: '设计数据库表结构', status: 'done', projectId: 'proj-1', createdAt: '2024-01-14' },
  { id: '3', title: '编写 API 接口文档', status: 'in_progress', projectId: 'proj-1', createdAt: '2024-01-16' },
  { id: '4', title: '优化页面加载性能', status: 'todo', projectId: 'proj-1', createdAt: '2024-01-17' },
  { id: '5', title: '修复列表排序 bug', status: 'in_progress', projectId: 'proj-2', createdAt: '2024-01-17' },
  { id: '6', title: '添加暗黑模式支持', status: 'todo', projectId: 'proj-2', createdAt: '2024-01-18' },
  { id: '7', title: '集成支付模块', status: 'todo', projectId: 'proj-2', createdAt: '2024-01-18' },
  { id: '8', title: '配置 CI/CD 流水线', status: 'in_progress', projectId: 'proj-1', createdAt: '2024-01-19' },
  { id: '9', title: '编写单元测试', status: 'todo', projectId: 'proj-1', createdAt: '2024-01-19' },
  { id: '10', title: '实现消息通知功能', status: 'todo', projectId: 'proj-2', createdAt: '2024-01-20' },
];

const projects = [
  { id: 'all', name: '全部项目' },
  { id: 'proj-1', name: 'Agent Loop 平台' },
  { id: 'proj-2', name: '移动端应用' },
];

const AgentLoopPage: React.FC = () => {
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(undefined);

  const projectTasks = useMemo(() => {
    if (selectedProjectId === 'all') {
      return mockTasks;
    }
    return mockTasks.filter((t) => t.projectId === selectedProjectId);
  }, [selectedProjectId]);

  const { searchKeyword, filteredTasks, updateSearch, clearSearch, hasResults } =
    useTaskFilter(projectTasks);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedProjectId(e.target.value);
    clearSearch();
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Agent Loop 看板</h1>
        <div style={styles.projectSelector}>
          <label htmlFor="project-select" style={styles.projectLabel}>
            项目：
          </label>
          <select
            id="project-select"
            value={selectedProjectId}
            onChange={handleProjectChange}
            style={styles.select}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div style={styles.content}>
        <aside style={styles.sidebar}>
          <TaskSearch
            value={searchKeyword}
            onChange={updateSearch}
            onClear={clearSearch}
          />
          <div style={styles.listHeader}>
            <span style={styles.listTitle}>任务列表</span>
            <span style={styles.listCount}>
              {filteredTasks.length} 项
              {searchKeyword && ` / 共 ${projectTasks.length} 项`}
            </span>
          </div>
          <TaskList
            tasks={filteredTasks}
            hasResults={hasResults}
            searchActive={!!searchKeyword.trim()}
            selectedTaskId={selectedTaskId}
            onSelectTask={setSelectedTaskId}
          />
        </aside>

        <main style={styles.main}>
          {selectedTaskId ? (
            <div style={styles.taskDetail}>
              <h2 style={styles.detailTitle}>
                {mockTasks.find((t) => t.id === selectedTaskId)?.title ?? ''}
              </h2>
              <p style={styles.detailHint}>任务详情区域</p>
            </div>
          ) : (
            <div style={styles.placeholder}>
              <p style={styles.placeholderText}>选择一个任务查看详情</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    backgroundColor: '#ffffff',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
  },
  projectSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  projectLabel: {
    fontSize: '14px',
    color: '#6b7280',
  },
  select: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
    color: '#374151',
    backgroundColor: '#ffffff',
    outline: 'none',
    cursor: 'pointer',
  },
  content: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  sidebar: {
    width: '320px',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 16px',
    borderBottom: '1px solid #f3f4f6',
  },
  listTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#6b7280',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },
  listCount: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  placeholder: {
    textAlign: 'center',
  },
  placeholderText: {
    fontSize: '15px',
    color: '#9ca3af',
  },
  taskDetail: {
    padding: '32px',
    width: '100%',
    maxWidth: '600px',
  },
  detailTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 12px 0',
  },
  detailHint: {
    fontSize: '14px',
    color: '#9ca3af',
  },
};

export default AgentLoopPage;