import type { ReactElement, ReactNode } from "react";

export interface DataTableColumn<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  caption: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  isDimmed?: boolean;
}

/**
 * Responsive table (it scrolls sideways on small screens).
 *
 * @param props - Component props.
 * @param props.caption - Accessible description of the table.
 * @param props.columns - Column headers and how to render each cell.
 * @param props.rows - The rows to show.
 * @param props.getRowKey - Returns a stable key for a row.
 * @param props.isDimmed - True while the data is being refreshed.
 * @returns The table.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  isDimmed = false,
}: DataTableProps<T>): ReactElement {
  return (
    <div
      className={`overflow-x-auto rounded-xl border border-[#E8D8C3] bg-white shadow-sm transition-opacity ${
        isDimmed ? "opacity-60" : ""
      }`}
    >
      <table className="w-full min-w-[640px] text-start text-sm">
        <caption className="sr-only">{caption}</caption>

        <thead className="bg-[#F8F4ED] text-xs font-semibold uppercase tracking-wide text-[#806B56]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={`px-4 py-3 ${column.className?.includes("text-end") ? "text-end" : "text-start"} ${column.className ?? ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E8D8C3]">
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="text-[#4B3621] hover:bg-[#F8F4ED]/50">
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`px-4 py-3 align-middle ${column.className ?? ""}`}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}