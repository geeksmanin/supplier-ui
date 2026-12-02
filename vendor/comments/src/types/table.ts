export interface TableColumn {
  id: string;
  header: string;
  width?: string; // e.g. '40%', '120px', 'auto'
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'number' | 'currency';
}

export interface TableRow {
  id: string;
  cells: Record<string, string>; // columnId -> cell string value
}

export interface TableData {
  columns: TableColumn[];
  rows: TableRow[];
  caption?: string;
  totalRow?: Record<string, string>;
}

export interface TableBlock {
  type: 'text' | 'table';
  content?: string;
  tableData?: TableData;
}
