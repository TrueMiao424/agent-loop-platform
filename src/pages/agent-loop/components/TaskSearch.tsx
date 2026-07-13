import React, { useRef, useEffect } from 'react';

interface TaskSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
}

const TaskSearch: React.FC<TaskSearchProps> = ({
  value,
  onChange,
  onClear,
  placeholder = '搜索任务标题...',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleClear = () => {
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        <svg
          style={styles.icon}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          style={styles.input}
          aria-label="任务搜索"
        />
        {value && (
          <button
            onClick={handleClear}
            style={styles.clearBtn}
            aria-label="清除搜索"
          >
            ✕
          </button>
        )}
        {!value && (
          <span style={styles.shortcut}>⌘K</span>
        )}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
  },
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    padding: '0 12px',
    transition: 'border-color 0.2s',
  },
  icon: {
    color: '#9ca3af',
    flexShrink: 0,
    marginRight: '8px',
  },
  input: {
    flex: 1,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    padding: '8px 0',
    fontSize: '14px',
    lineHeight: '1.5',
    color: '#111827',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#9ca3af',
    fontSize: '14px',
    padding: '4px',
    borderRadius: '4px',
    lineHeight: 1,
  },
  shortcut: {
    fontSize: '12px',
    color: '#9ca3af',
    backgroundColor: '#f3f4f6',
    padding: '2px 6px',
    borderRadius: '4px',
    fontFamily: 'monospace',
  },
};

export default TaskSearch;