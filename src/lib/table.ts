export interface Column<Row> {
  key: string;
  label: string;
  numeric?: boolean;
  cellClass?: string;
  /** False for a column that cannot be sorted by */
  sortable?: boolean;
  /** What the column sorts by. The row's property named by key unless given. */
  value?: (row: Row) => string | number | null | undefined;
  /** What the cell shows, when that is not the value sorted by */
  text?: (row: Row) => string;
}

export interface SortOrder {
  key: string;
  direction: 1 | -1;
}

function cellValue<Row>(column: Column<Row>, row: Row): string | number | null | undefined {
  if (column.value) return column.value(row);
  return (row as Record<string, string | number | null | undefined>)[column.key];
}

export function cellText<Row>(column: Column<Row>, row: Row): string {
  return column.text ? column.text(row) : String(cellValue(column, row) ?? "");
}

/** A copy of the rows in the given order. A missing value sorts as the lowest. */
export function sortedRows<Row>(rows: Row[], columns: Column<Row>[], order: SortOrder | null): Row[] {
  const column = columns.find((candidate) => candidate.key === order?.key);
  if (!column || !order) return [...rows];
  const lowest = column.numeric ? -Infinity : "";
  return [...rows].sort((a, b) => {
    const x = cellValue(column, a) ?? lowest;
    const y = cellValue(column, b) ?? lowest;
    return (x < y ? -1 : x > y ? 1 : 0) * order.direction;
  });
}
