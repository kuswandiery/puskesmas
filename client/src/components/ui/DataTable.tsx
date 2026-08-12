import { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LoadingState, EmptyState } from "./Card";
import { Button } from "./Button";

interface Column<T> {
  key: string;
  header: string;
  render: (row: T, index: number) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyAction?: ReactNode;
  keyField: (row: T) => string | number;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
}

export function DataTable<T>({
  columns,
  data,
  loading,
  emptyAction,
  keyField,
  page,
  pageSize,
  total,
  onPageChange,
}: DataTableProps<T>) {
  const totalPages = pageSize ? Math.max(1, Math.ceil((total || 0) / pageSize)) : 1;

  if (loading) {
    return <LoadingState />;
  }

  if (data.length === 0) {
    return <EmptyState action={emptyAction} />;
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 font-medium whitespace-nowrap ${col.className || ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={keyField(row)} className="border-b border-gray-100 hover:bg-gray-50 transition">
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ""}`}>
                    {col.render(row, index)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onPageChange && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <span className="text-xs text-gray-500">
            Menampilkan halaman {page || 1} dari {totalPages}
          </span>
          <div className="flex gap-1">
            <Button
              variant="secondary"
              size="sm"
              disabled={!page || page <= 1}
              onClick={() => onPageChange((page || 1) - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!page || page >= totalPages}
              onClick={() => onPageChange((page || 1) + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
