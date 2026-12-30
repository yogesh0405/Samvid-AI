/**
 * Samvid AI — Responsive DataTable & Detail Layout
 * Renders a clean table on desktop/tablet and scannable cards on narrow viewports.
 */
import React from 'react';
import { Card } from './Card';

export interface TableColumn<T> {
  key: string;
  header: string;
  width?: string;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: TableColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  selectedKey?: string | null;
  onSelectRow?: (row: T) => void;
  emptyState?: React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  selectedKey,
  onSelectRow,
  emptyState,
}: DataTableProps<T>) {
  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <Card padding="none" style={{ overflow: 'hidden' }}>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '14px',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-default)' }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    padding: '12px 16px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-secondary)',
                    width: col.width,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const key = getRowKey(row, idx);
              const isSelected = selectedKey === key;
              return (
                <tr
                  key={key}
                  onClick={onSelectRow ? () => onSelectRow(row) : undefined}
                  tabIndex={onSelectRow ? 0 : undefined}
                  onKeyDown={
                    onSelectRow
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectRow(row);
                          }
                        }
                      : undefined
                  }
                  style={{
                    borderBottom: idx < rows.length - 1 ? '1px solid var(--border-default)' : 'none',
                    backgroundColor: isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                    cursor: onSelectRow ? 'pointer' : undefined,
                    transition: 'background-color var(--transition-fast)',
                  }}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        padding: '14px 16px',
                        verticalAlign: 'top',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
