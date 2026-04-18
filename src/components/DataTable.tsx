// components/DataTable.tsx
'use client';

import { useState } from 'react';

interface DataTableProps<T> {
  data: T[];
  columns: { key: keyof T; label: string; sortable?: boolean }[];
  onSort?: (field: string, dir: 'asc' | 'desc') => void;
  onPageChange?: (page: number) => void;
  total: number;
  page: number;
  pageSize: number;
}

export default function DataTable<T>({ data, columns, onSort, onPageChange, total, page, pageSize }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ field: string; dir: 'asc' | 'desc' }>({ field: '', dir: 'asc' });

  const handleSort = (field: string) => {
    const dir = sort.field === field && sort.dir === 'asc' ? 'desc' : 'asc';
    setSort({ field, dir });
    if (onSort) onSort(field, dir);
  };

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={String(col.key)} onClick={() => col.sortable && handleSort(String(col.key))}>
                {col.label} {col.sortable && '↕'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              {columns.map(col => <td key={String(col.key)}>{String(row[col.key])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button disabled={page === 1} onClick={() => onPageChange && onPageChange(page - 1)}>Prev</button>
        <span>Page {page}</span>
        <button disabled={page * pageSize >= total} onClick={() => onPageChange && onPageChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}