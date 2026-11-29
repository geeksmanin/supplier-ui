# Implementation Plan: In-Chat Interactive Table System with In-Place Recompose

## 1. Overview & Objectives
We are introducing a first-class, interactive **Table View** directly inside the chat interface (`@geeksman/comments`).
Key requirements:
1. **HTML Table Format**: Store and transmit tables as standard HTML markup (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`), with explicit inline styles for column widths (e.g., `style="width: 40%"`).
2. **In-Place Recompose Mode**:
   - When a user clicks **Recompose** on a message containing a table, the table is **not** flattened or copied into the bottom text composer.
   - Instead, the message bubble transforms directly into an **interactive, in-place table editor**.
   - All cell values, headers, and column widths remain pre-filled.
   - Users can dynamically add/delete rows and columns, adjust widths, and click **Send**, which posts a new message with the modified table to the chat.
3. **Table Insertion Mechanism in Composer**:
   - A dedicated **Table** action button in the composer toolbar.
   - A configuration popover/dialog allowing users to specify columns, custom column widths (% or px), and initial rows, or pick quick presets like **Order Items & Qty**.
   - Interactive draft table editor directly in the composer preview before sending.
4. **Order Chat Items & Qty Integration**:
   - Automated helper to serialize order/cart items into a formatted table message when initiating order conversations.
   - Quick "Insert Order Items" button in the chat action bar to pull active items directly into a table message.
5. **Responsive & Mobile Usability**:
   - Horizontal scrolling with a sticky first column (`Item Name`) and touch-friendly cell targets for mobile devices.

---

## 2. Architecture & Component Structure

### New Modules in `@geeksman/comments` (`src/components/table/` & `src/types/table.ts`):
```
comments-ui/packages/comments/src/
├── types/
│   └── table.ts                     # TableData, TableColumn, TableRow, TableCell definitions
├── utils/
│   ├── tableHtmlConverter.ts         # HTML <table> <-> TableData parsing & serialization
│   └── textParser.ts                # Updated to preserve & recognize HTML table blocks
├── components/
│   ├── table/
│   │   ├── ChatTableView.tsx        # Read-only styled table with horizontal scroll & sticky column
│   │   ├── ChatTableEditor.tsx       # In-place dynamic table editor with matrix manipulation
│   │   ├── InsertTableModal.tsx     # Composer popover for defining columns, widths & presets
│   │   ├── ColumnWidthPopover.tsx   # Per-column width adjuster (% or px)
│   │   └── OrderTablePresets.ts     # Pre-configured templates (e.g. Order Items & Qty)
│   ├── ChatPanelDesktop.tsx         # Integrated with table insertion, in-place recompose, & rendering
│   ├── ChatPanelMobile.tsx          # Mobile adaptations with sticky first column & touch matrix
```

---

## 3. Data Models (`src/types/table.ts`)

```typescript
export interface TableColumn {
  id: string;
  header: string;
  width?: string;       // e.g., '40%', '120px'
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'number' | 'currency';
}

export interface TableRow {
  id: string;
  cells: Record<string, string>; // columnId -> cell value
}

export interface TableData {
  columns: TableColumn[];
  rows: TableRow[];
  caption?: string;
  totalRow?: Record<string, string>;
}
```

---

## 4. Phase-by-Phase Execution Plan

### Phase 1: Table Serialization & HTML Parser (`src/utils/tableHtmlConverter.ts`)
- **Parser (`htmlToTableData`)**:
  - Parses an HTML `<table>` string into a structured `TableData` object.
  - Extracts column headers, `style="width: ..."` from `<th>` or `<td>`, and cell text content.
  - Safely sanitizes content and handles malformed HTML.
- **Serializer (`tableDataToHtml`)**:
  - Converts a `TableData` object back into standardized HTML markup:
    ```html
    <table class="chat-table" style="width: 100%; border-collapse: collapse;">
      <thead>
        <tr>
          <th style="width: 40%; text-align: left;">Item</th>
          <th style="width: 20%; text-align: right;">Qty</th>
          ...
        </tr>
      </thead>
      <tbody>
        ...
      </tbody>
    </table>
    ```
- **Detection & Extraction (`extractTableBlocks`)**:
  - Detects whether message content has a `<table>` block.
  - Splits message content into pre-table text, table data, and post-table text.

### Phase 2: Read-Only Table View (`ChatTableView.tsx`)
- Renders tables inside chat bubbles with:
  - Responsive horizontal scroll container (`overflow-x: auto`).
  - Sticky first column (`position: sticky; left: 0; background: inherit; z-index: 1`) so product/item names stay visible while scrolling.
  - Modern subtle borders, alternating row backgrounds, and right-aligned numeric columns.
  - Quick action: "Copy as Text / TSV" to easily paste into spreadsheets.

### Phase 3: Dynamic In-Place Table Editor (`ChatTableEditor.tsx`)
- Editable matrix interface supporting:
  - **Direct Cell Editing**: Click cell to type; Tab / Shift+Tab to navigate between cells; Enter to jump to the cell below.
  - **Dynamic Rows**:
    - "+ Add Row" button at the bottom.
    - Delete row button (`Trash2`) on row hover or swipe.
  - **Dynamic Columns**:
    - "+ Column" button to append a new column.
    - Clickable column headers to rename or configure alignment and width.
    - Delete column option.
  - **Bottom Action Bar**:
    - **Send as New Message**: serializes the updated `TableData` to HTML and triggers `onSendMessage(newContent)`.
    - **Cancel**: exits recompose mode and restores original view.

### Phase 4: Composer Integration & Insert Table Modal (`InsertTableModal.tsx`)
- **Composer Toolbar Button**: Adds a `Table` icon button in `ChatPanelDesktop` and `ChatPanelMobile`.
- **Insert Modal / Popover**:
  - **Preset Selector**:
    1. *Order Items & Qty*: Pre-populates `Item Name` (40%), `Qty` (20%), `Unit` (15%), `Rate` (25%).
    2. *Simple 2-Column*: `Key`, `Value`.
    3. *Custom Matrix*: User chooses N columns and defines custom headers & widths.
- **Composer Table Draft State**:
  - When inserted, an active `ChatTableEditor` renders in the draft container above the send bar.
  - Allows filling items and quantities immediately, typing accompanying text in the textarea, and sending together.

### Phase 5: In-Place Recompose Wiring in `ChatPanelDesktop` & `ChatPanelMobile`
- Track `recomposingTableMsgId: string | null` in `useChatController` or local state.
- In `handleRecompose(msg)`:
  - Check if `msg.content` contains a table.
  - If it contains a table:
    - Set `recomposingTableMsgId = msg.id`.
    - Do **not** touch or clear `newComment` or the textarea.
    - Scroll the message into clear view.
  - If it does not contain a table:
    - Retain standard behavior (copying text into the composer).
- When in recompose mode on a specific message:
  - The message bubble swaps its read-only `ChatTableView` with `ChatTableEditor`.
  - On "Send", calls `handleSendMessage` with the new HTML table message, resets `recomposingTableMsgId = null`.
  - On "Cancel", resets `recomposingTableMsgId = null`.

### Phase 6: Order Items & Qty Integration
- Create `src/utils/orderTableUtils.ts`:
  - `createOrderItemsTable(items: OrderItem[]): string`
  - Takes order items (name, quantity, pack/unit, rate, total) and generates the HTML table.
- Provide integration points:
  - When initiating order chat in staff UI / customer portal, post an automated initial message with the items table.
  - Add an "Insert Order Items" button in the chat toolbar if an `activeOrder` or `cart` context is provided.

### Phase 7: Verification & Testing
- Validate unit parsing of nested HTML tables, whitespace, and special characters.
- Test in-place recompose flow on desktop and mobile viewports.
- Run `tsc --noEmit` and `npm run build` across `@geeksman/comments`, `ajitpharma`, and `ajitpharma-staff-ui`.
- Sync vendor directories and ensure zero build/runtime regressions.
