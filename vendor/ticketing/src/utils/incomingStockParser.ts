export interface ParsedTaskItem {
  id: string;
  location: string;
  sort_order: number;
  item_name: string;
  item_code: string;
  batch_spec: string;
  repack_instruction: string;
  expected_qty: number;
  completed_qty: number;
  unit: string;
  is_completed: boolean;
  checked_by_name?: string;
}

export interface ParsedIncomingStockTask {
  ref_no: string;
  is_header_crossed: boolean;
  date_str: string;
  rec_at: string;
  locations: string[];
  items: ParsedTaskItem[];
  box_tray_note?: string;
  total_no_products?: number;
  started_time?: string;
  checked_by?: string;
  raw_text: string;
}

const stripMarkup = (s: string): string =>
  s.replace(/[*~]/g, '').replace(/\s+/g, ' ').trim();

const hasStrikethrough = (s: string): boolean => /~[^~]+~/.test(s);

const parseQtyNumber = (raw: string): number => {
  const cleaned = raw.replace(/[~*,\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

export function isCheckedReplyMessage(text: string): boolean {
  const normalized = stripMarkup(text || '').toUpperCase();
  return normalized === 'CHECKED' || normalized === 'CHECKED OK' || normalized === 'VERIFIED';
}

export function parseIncomingStockTaskMessage(rawText: string): ParsedIncomingStockTask | null {
  if (!rawText || typeof rawText !== 'string') return null;

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^=+$/.test(l));

  if (lines.length === 0) return null;

  const firstNonCaptionIdx = lines.findIndex((l) =>
    /(?:Phys?cial|Physical)\s*(?:\/\s*)?Received\s+Stocks/i.test(l) ||
    /^={2,}\s*[^=]+?\s*={2,}$/.test(stripMarkup(l))
  );
  if (firstNonCaptionIdx === -1) return null;

  const headerLine = lines[firstNonCaptionIdx];
  let refNo = '';
  let isHeaderCrossed = false;
  let dateStr = '';
  let recAt = '';
  let startIdx = firstNonCaptionIdx + 1;

  const newHeaderMatch = headerLine.match(
    /(?:Phys?cial|Physical)\s*(?:\/\s*)?Received\s+Stocks\s+~?(No\.?\s*~?\d+)~?/i
  );
  if (newHeaderMatch) {
    refNo = stripMarkup(newHeaderMatch[1]).replace(/\s+/g, '');
    isHeaderCrossed = hasStrikethrough(headerLine);
  } else {
    const oldLocHeader = stripMarkup(headerLine).match(/^={2,}\s*([^=]+?)\s*={2,}$/);
    const secondLine = lines[firstNonCaptionIdx + 1] || '';
    const oldRefMatch = secondLine.match(/Received\s+~?(No\.?\s*~?\d+)~?\s+DATE\s*:-\s*([^*\n]+)/i);
    if (oldLocHeader && oldRefMatch) {
      recAt = oldLocHeader[1].trim();
      refNo = stripMarkup(oldRefMatch[1]).replace(/\s+/g, '');
      isHeaderCrossed = hasStrikethrough(secondLine);
      dateStr = stripMarkup(oldRefMatch[2]);
      startIdx = firstNonCaptionIdx + 2;
    } else {
      return null;
    }
  }

  let currentLocation = 'GENERAL';
  const locations: string[] = [];
  const items: ParsedTaskItem[] = [];
  let boxTrayNote: string | undefined;
  let totalNoProducts: number | undefined;
  let startedTime: string | undefined;
  let checkedBy: string | undefined;

  let currentItem: ParsedTaskItem | null = null;
  let itemCounter = 0;

  const pushLocation = (loc: string) => {
    if (loc && !locations.includes(loc)) {
      locations.push(loc);
    }
  };

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];
    const clean = stripMarkup(line);

    // Date & Rec At line
    if (/^DATE\s*:-/i.test(clean)) {
      const dateMatch = clean.match(/DATE\s*:-\s*([^:]+?)(?:\s*:\s*Rec\s*At\s*:\s*(.+))?$/i);
      if (dateMatch) {
        dateStr = (dateMatch[1] || '').trim();
        recAt = (dateMatch[2] || '').trim();
      }
      continue;
    }

    // Location header: *===DELY ROOM===DELY ROOM===(2 Items)*
    const locMatch = clean.match(/^={2,}\s*([^=]+?)\s*={2,}/);
    if (locMatch) {
      currentLocation = locMatch[1].trim().toUpperCase();
      pushLocation(currentLocation);
      continue;
    }

    // Numbered item: *(1) ECO GREEN TISSUE PAPER PACKET/7031* or *(1)* ~*ECO GREEN...*~
    const itemMatch = line.match(/^\*?\((\d+)\)\*?\s*(.+)$/);
    if (itemMatch) {
      itemCounter += 1;
      const itemRaw = itemMatch[2].trim();
      const itemClean = stripMarkup(itemRaw);
      const slashIdx = itemClean.lastIndexOf('/');
      const itemName = slashIdx > 0 ? itemClean.slice(0, slashIdx).trim() : itemClean;
      const itemCode = slashIdx > 0 ? itemClean.slice(slashIdx + 1).trim() : '';
      const crossed = hasStrikethrough(itemRaw);
      pushLocation(currentLocation);
      currentItem = {
        id: `${refNo}-${currentLocation}-${itemCounter}`,
        location: currentLocation,
        sort_order: itemCounter,
        item_name: itemName,
        item_code: itemCode,
        batch_spec: '',
        repack_instruction: '',
        expected_qty: 0,
        completed_qty: 0,
        unit: 'PIECE',
        is_completed: crossed,
      };
      items.push(currentItem);
      continue;
    }

    // RecQnty line: *(RecQnty > 120 PACKET) To Re-Pack / Stack : 1 PACKET*
    const qtyMatch = clean.match(/RecQnty\s*>\s*([\d,]+)\s+([A-Za-z]+)\)?\s*(.*)$/i);
    if (qtyMatch && currentItem) {
      const expectedQty = parseQtyNumber(qtyMatch[1]);
      const unit = qtyMatch[2].trim().toUpperCase();
      const repack = (qtyMatch[3] || '').trim();
      const qtyCrossed = /RecQnty\s*>\s*~[^~]+~/i.test(line);
      currentItem.expected_qty = expectedQty;
      currentItem.unit = unit;
      if (repack) {
        currentItem.repack_instruction = repack;
      }
      if (qtyCrossed || currentItem.is_completed) {
        currentItem.is_completed = true;
        currentItem.completed_qty = expectedQty;
      }
      continue;
    }

    // Footer metadata
    if (/^\(Box\/Trays/i.test(clean)) {
      boxTrayNote = clean;
      continue;
    }
    const totalMatch = clean.match(/TotalNoProducts\s*:\s*(\d+)/i);
    if (totalMatch) {
      totalNoProducts = Number(totalMatch[1]);
      continue;
    }
    const timeMatch = clean.match(/(?:Physcial|Physical)\s+Check\s+Started\s+Time\s*:\s*(.+)$/i);
    if (timeMatch) {
      startedTime = timeMatch[1].trim();
      continue;
    }
    const checkedByMatch = clean.match(/\(Checked\s*By\)\s*:\s*(?:\.{2,})?\s*(.*)$/i);
    if (checkedByMatch) {
      const name = checkedByMatch[1].replace(/^\.{2,}/, '').trim();
      if (name) {
        checkedBy = name;
      }
      continue;
    }
    if (/^\(Send\s*SMS\)$/i.test(clean)) {
      continue;
    }

    // Batch/packing line under an item
    if (currentItem && !currentItem.batch_spec) {
      currentItem.batch_spec = clean;
    }
  }

  if (items.length === 0) return null;

  if (checkedBy) {
    items.forEach((it) => {
      if (it.is_completed && !it.checked_by_name) {
        it.checked_by_name = checkedBy;
      }
    });
  }

  return {
    ref_no: refNo,
    is_header_crossed: isHeaderCrossed,
    date_str: dateStr,
    rec_at: recAt,
    locations,
    items,
    box_tray_note: boxTrayNote,
    total_no_products: totalNoProducts ?? items.length,
    started_time: startedTime,
    checked_by: checkedBy,
    raw_text: rawText,
  };
}
