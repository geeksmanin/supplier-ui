export interface HSNItem {
  id: number | string;
  code: string;
  description: string;
  tax_rules: string | any[];
}

export interface HSNReferenceItem {
  hsn: string;
  description: string;
  chapter: number;
  chapter_title: string;
  igst: number;
  bcd: number;
  sws: number;
  cess: number;
}

export interface ChapterSummary {
  chapter: number;
  title: string;
  count: number;
}

