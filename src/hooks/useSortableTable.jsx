import { useState, useMemo } from 'react';

export function parseNumberValue(value) {
  return Number(String(value ?? "").replace(/[^0-9.-]/g, "")) || 0;
}

export function useSortableTable(data, customSortLogic = null) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key !== null && sortConfig.direction !== null) {
      sortableItems.sort((a, b) => {
        if (customSortLogic) {
          const customResult = customSortLogic(a, b, sortConfig);
          if (customResult !== undefined) return customResult;
        }

        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        const directionFactor = sortConfig.direction === 'desc' ? -1 : 1;

        if (aValue < bValue) {
          return 1 * directionFactor;
        }
        if (aValue > bValue) {
          return -1 * directionFactor;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig, customSortLogic]);

  const requestSort = (key) => {
    setSortConfig((current) => {
      if (current.key === key) {
        if (current.direction === null) return { key, direction: 'desc' }; // 1st: Z-A (desc)
        if (current.direction === 'desc') return { key, direction: 'asc' }; // 2nd: A-Z (asc)
        return { key: null, direction: null }; // 3rd: normal
      }
      return { key, direction: 'desc' }; // New column click
    });
  };

  const getSortIndicator = (columnKey) => {
    if (sortConfig.key !== columnKey || !sortConfig.direction) {
      return <span className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">↕</span>;
    }
    if (sortConfig.direction === 'desc') {
      return <span className="ml-1 text-[#1d4ed8] dark:text-[#8fb2ff]">↓</span>; // Z-A
    }
    return <span className="ml-1 text-[#1d4ed8] dark:text-[#8fb2ff]">↑</span>; // A-Z
  };

  const getSortableConfig = (key) => ({
    onClick: () => requestSort(key),
    className: "group cursor-pointer transition hover:text-[#1d4ed8] dark:hover:text-[#8fb2ff] flex items-center",
  });

  return { sortedData, requestSort, sortConfig, getSortIndicator, getSortableConfig };
}
