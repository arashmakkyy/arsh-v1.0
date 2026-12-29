import type { ReactNode } from "react";

export type DataGridValue = string | number | null;
export interface DataGridRow {
  id: string;
  [key: string]: DataGridValue;
}
export interface DataGridSort {
  key: string;
  dir: "asc" | "desc";
}
export type DataGridFilters = Record<string, string | string[]>;
export type DataGridColumnType = "text" | "number" | "currency" | "percent" | "select" | "date";
export type DataGridAggregate = "sum" | "average" | "min" | "max" | "count" | "none";
export type DataGridDensity = "compact" | "standard" | "comfortable";
export type DataGridExportFormat = "csv" | "xlsx";

export interface DataGridColumn {
  key: string;
  label: string;
  width?: number;
  minWidth?: number;
  type?: DataGridColumnType;
  dateFormat?: Intl.DateTimeFormatOptions;
  decimals?: number;
  editable?: boolean;
  options?: string[];
  pinned?: boolean;
  hidden?: boolean;
  aggregate?: DataGridAggregate;
  sortable?: boolean;
  filterable?: boolean;
  groupable?: boolean;
  /** Optional custom cell content; editing, copy, and totals still use the raw value. */
  renderCell?: (value: DataGridValue, row: DataGridRow) => ReactNode;
}

export interface DataGridBulkAction {
  label: string;
  icon?: ReactNode;
  tone?: "danger";
  onAction: (rows: DataGridRow[]) => void;
}

export interface DataGridRowsRequest {
  start: number;
  end: number;
  sort: DataGridSort[];
  filters: DataGridFilters;
  search: string;
  signal: AbortSignal;
}
export interface DataGridRowsResult {
  rows: DataGridRow[];
  rowCount: number;
  totals?: Record<string, number | null>;
}
export interface DataGridDataSource {
  getRows: (request: DataGridRowsRequest) => Promise<DataGridRowsResult>;
  blockSize?: number;
}
export type DataGridExportNode = DataGridRow | { label: string; children: DataGridExportNode[] };

export interface DataGridProps {
  columns: DataGridColumn[];
  label: string;
  rows?: DataGridRow[];
  defaultRows?: DataGridRow[];
  onRowsChange?: (rows: DataGridRow[]) => void;
  maxHeight?: number;
  sort?: DataGridSort[];
  defaultSort?: DataGridSort[];
  onSortChange?: (sort: DataGridSort[]) => void;
  filters?: DataGridFilters;
  defaultFilters?: DataGridFilters;
  onFiltersChange?: (filters: DataGridFilters) => void;
  selectedRowIds?: string[];
  defaultSelectedRowIds?: string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  hiddenColumns?: string[];
  defaultHiddenColumns?: string[];
  onHiddenColumnsChange?: (keys: string[]) => void;
  pinnedColumns?: string[];
  defaultPinnedColumns?: string[];
  onPinnedColumnsChange?: (keys: string[]) => void;
  density?: DataGridDensity;
  defaultDensity?: DataGridDensity;
  onDensityChange?: (density: DataGridDensity) => void;
  rowSelection?: boolean;
  rowNumbers?: boolean;
  selectionStats?: boolean;
  toolbar?: boolean;
  totals?: boolean;
  groupBy?: string[];
  defaultGroupBy?: string[];
  onGroupByChange?: (keys: string[]) => void;
  exportFormats?: DataGridExportFormat[];
  dataSource?: DataGridDataSource;
  bulkActions?: DataGridBulkAction[];
  canDeleteRows?: boolean;
  exportFileName?: string;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
}
