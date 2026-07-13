import { useState, useMemo, useCallback } from 'react';

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  projectId: string;
  createdAt: string;
}

export function useTaskFilter(tasks: Task[]) {
  const [searchKeyword, setSearchKeyword] = useState('');

  const filteredTasks = useMemo(() => {
    if (!searchKeyword.trim()) {
      return tasks;
    }
    const keyword = searchKeyword.trim().toLowerCase();
    return tasks.filter((task) =>
      task.title.toLowerCase().includes(keyword)
    );
  }, [tasks, searchKeyword]);

  const updateSearch = useCallback((value: string) => {
    setSearchKeyword(value);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchKeyword('');
  }, []);

  return {
    searchKeyword,
    filteredTasks,
    updateSearch,
    clearSearch,
    hasResults: filteredTasks.length > 0,
  };
}