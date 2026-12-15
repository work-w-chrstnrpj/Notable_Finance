
import { useEffect, useMemo, useRef, useState, isValidElement } from "react";
import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight, Check, Ban, Copy, Pencil, Trash2, Minus, Printer, CreditCard } from "lucide-react";
import { cx } from "@/lib/finance-helpers";
import styles from "./data-table.module.css";

/** Pull a comparable value out of a table cell (string, number, or element). */
function cellText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(cellText).join("");
  if (isValidElement(node)) {
    const props = node.props as { value?: unknown; children?: ReactNode };
    if (typeof props.value === "number") return String(props.value);
    return cellText(props.children);
  }
  return "";
}

const MIN_COLUMN_WIDTH = 96;
const MAX_AUTO_COLUMN_WIDTH = 360;

/** Starting width for each column: its longest text (header or up to 200 rows), kept between the min and max. */
function autoColumnWidths(headers: string[], rows: ReactNode[][], selectable: boolean): number[] {
  const sample = rows.slice(0, 200);
  return headers.map((header, index) => {
    let longest = header.length * 1.15 + 3; // uppercase header plus the sort caret
    for (const row of sample) {
      const length = cellText(row[index]).length;
      if (length > longest) longest = length;
    }
    const width = Math.round(longest * 8.5 + 32 + (selectable && index === 0 ? 36 : 0));
    return Math.min(MAX_AUTO_COLUMN_WIDTH, Math.max(MIN_COLUMN_WIDTH, width));
  });
}

/**
 * Final widths: a dragged width always wins, other columns use their content width, and any
 * spare room in the card is shared across the non-dragged columns in proportion to their width.
 */
function fitColumnWidths(auto: number[], headers: string[], dragged: Record<string, number>, containerWidth: number): number[] {
  const base = auto.map((width, index) => dragged[headers[index]] ?? width);
  const extra = containerWidth - base.reduce((sum, width) => sum + width, 0);
  if (extra <= 0) return base;
  const flexible = headers.map((header) => dragged[header] === undefined);
  const flexTotal = base.reduce((sum, width, index) => sum + (flexible[index] ? width : 0), 0);
  if (flexTotal === 0) return base;
  return base.map((width, index) => (flexible[index] ? width + Math.floor((extra * width) / flexTotal) : width));
}

function cellSortKey(node: ReactNode): { num: number | null; text: string } {
  // MoneyValue and similar carry a numeric `value` prop — sort numerically.
  if (isValidElement(node) && typeof (node.props as { value?: unknown }).value === "number") {
    return { num: (node.props as { value: number }).value, text: "" };
  }
  const text = cellText(node).trim();
  const numeric = text.replace(/[₱,\s]/g, "");
  if (numeric && /^-?\d*\.?\d+$/.test(numeric)) {
    return { num: Number(numeric), text };
  }
  // Dates like "Jul 5, 2026".
  if (/\b\d{4}\b/.test(text)) {
    const parsed = Date.parse(text);
    if (!Number.isNaN(parsed)) return { num: parsed, text };
  }
  return { num: null, text: text.toLowerCase() };
}

const COLUMN_WIDTHS_KEY = "nf_column_widths:";

/** Column widths the owner set for one table, kept across restarts until they change them again. */
function readColumnWidths(tableId: string | undefined): Record<string, number> {
  if (!tableId) return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(COLUMN_WIDTHS_KEY + tableId) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1])),
    );
  } catch {
    return {};
  }
}

function DataTable({
  headers,
  rows,
  footerRows = [],
  onRowClick,
  unsortableColumns = [],
  wide = true,
  resizable = false,
  tableId,
  pageSize = 0,
  pageSizeOptions = [10, 25, 50, 100],
  pageSummary,
  rowClassName,
  selectable = false,
  selectedIds,
  disabledIds,
  selectionDisabledIds,
  onToggleSelect,
  onBulkAction,
  showBulkEdit = true,
  bulkEditLabel = "Edit",
  showBulkDuplicate = true,
  showBulkDelete = true,
  showBulkPrint = false,
  showBulkCover = false,
  recordIds,
  bulkDeleteLabel = "Soft Delete",
  bulkDeleteDanger = false,
}: {
  headers: string[];
  rows: ReactNode[][];
  footerRows?: ReactNode[][];
  onRowClick?: (recordId: string) => void;
  /** Column indices that should not be clickable/sortable (e.g. icon columns). */
  unsortableColumns?: number[];
  /** Size the table to its content and let the wrapper scroll horizontally. */
  wide?: boolean;
  resizable?: boolean;
  /** Names this table (and view) so the column widths the owner sets are remembered across restarts. */
  tableId?: string;
  /** Rows per page. 0 = no pagination (default, backward-compatible). */
  pageSize?: number;
  /** Available page-size options when pagination is active. */
  pageSizeOptions?: number[];
  /** Optional summary text shown beside the pagination controls (e.g. "325 records"). */
  pageSummary?: string;
  /** Optional callback to apply a className to each row based on its index or content. */
  rowClassName?: (recordId: string, row: ReactNode[]) => string | undefined;
  /** Enable Notion-style row selection checkboxes. */
  selectable?: boolean;
  /** Set of original row indices that are currently selected. */
  selectedIds?: Set<string>;
  /** Set of original row indices that are temporarily disabled (dimmed, excluded from totals). */
  disabledIds?: Set<string>;
  /** Rows that remain clickable but must not participate in selection or bulk actions. */
  selectionDisabledIds?: Set<string>;
  /** Callback when a row checkbox is toggled. Receives the original row index and new selected state. */
  onToggleSelect?: (recordId: string, selected: boolean) => void;
  /** Callback when a bulk action is triggered from the floating toolbar. */
  onBulkAction?: (action: "enable" | "disable" | "duplicate" | "delete" | "edit" | "print" | "cover") => void;
  /** Show the mass-edit button in the bulk toolbar (Income/Expense). */
  showBulkEdit?: boolean;
  bulkEditLabel?: string;
  showBulkDuplicate?: boolean;
  showBulkDelete?: boolean;
  /** Show the Print Receipt button in the bulk toolbar (Expense). */
  /** Array of record IDs, parallel to `rows`. Used for ID-based selection/disable. */
  recordIds?: string[];
  showBulkPrint?: boolean;
  /** Show the "Cover the expense" button in the bulk toolbar (CC Transactions, Unpaid CC, To Pay). */
  showBulkCover?: boolean;
  /** Soft Delete / Hard Delete label for the selection toolbar. */
  bulkDeleteLabel?: string;
  /** Red danger styling when hard-delete mode is on. */
  bulkDeleteDanger?: boolean;
}) {
  const [sort, setSort] = useState<{ col: number; dir: "asc" | "desc" } | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [activePageSize, setActivePageSize] = useState(pageSize);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => readColumnWidths(tableId));
  const drag = useRef<{ x: number; width: number } | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = wrapRef.current;
    if (!resizable || !element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setContainerWidth(element.clientWidth));
    observer.observe(element);
    setContainerWidth(element.clientWidth);
    return () => observer.disconnect();
  }, [resizable]);
  const autoWidths = useMemo(() => autoColumnWidths(headers, rows, selectable), [headers, rows, selectable]);
  const widths = fitColumnWidths(autoWidths, headers, columnWidths, containerWidth);
  const minColumnWidth = MIN_COLUMN_WIDTH;
  function resizeColumn(header: string, width: number) {
    setColumnWidths((previous) => {
      const next = { ...previous, [header]: Math.max(minColumnWidth, width) };
      if (tableId) {
        try {
          window.localStorage.setItem(COLUMN_WIDTHS_KEY + tableId, JSON.stringify(next));
        } catch {
          // Storage full or blocked: the width still applies for this session.
        }
      }
      return next;
    });
  }
  // A different table or view brings its own saved widths.
  const lastTableId = useRef(tableId);
  useEffect(() => {
    if (lastTableId.current === tableId) return;
    lastTableId.current = tableId;
    setColumnWidths(readColumnWidths(tableId));
  }, [tableId]);
  const skip = new Set(unsortableColumns);

  function toggleSort(col: number) {
    setSort((prev) => {
      if (!prev || prev.col !== col) return { col, dir: "asc" };
      if (prev.dir === "asc") return { col, dir: "desc" };
      return null; // third click restores original order
    });
  }

  // Keep original indices so row clicks still map to the right record.
  const ordered = useMemo(() => {
    const indexed = rows.map((row, index) => ({ row, index }));
    if (!sort) return indexed;
    const { col, dir } = sort;
    return [...indexed].sort((a, b) => {
      const ka = cellSortKey(a.row[col]);
      const kb = cellSortKey(b.row[col]);
      let cmp: number;
      if (ka.num !== null && kb.num !== null) cmp = ka.num - kb.num;
      else cmp = ka.text.localeCompare(kb.text);
      return dir === "asc" ? cmp : -cmp;
    });
  }, [rows, sort]);

  // Pagination
  const paginationActive = activePageSize > 0;
  const totalPages = paginationActive ? Math.max(1, Math.ceil(ordered.length / activePageSize)) : 1;
  // Clamp current page when total pages shrinks (e.g. after filter change).
  const safePage = Math.min(currentPage, totalPages - 1);
  const paginated = paginationActive
    ? ordered.slice(safePage * activePageSize, (safePage + 1) * activePageSize)
    : ordered;

  // Reset to first page when sort or rows change.
  const prevRowCount = rows.length;
  if (paginationActive && currentPage > 0 && rows.length !== prevRowCount) {
    setCurrentPage(0);
  }

  // Check if any rows are selected (for bulk toolbar visibility)
  const hasSelection = selectable && (selectedIds?.size ?? 0) > 0;

  // Check if all visible (paginated) rows are selected
  const allVisibleSelected =
    selectable && recordIds &&
    paginated.some(({ index }) => !selectionDisabledIds?.has(recordIds[index])) &&
    paginated.filter(({ index }) => !selectionDisabledIds?.has(recordIds[index]))
      .every(({ index }) => selectedIds?.has(recordIds[index]));

  // Indeterminate: some but not all visible rows are selected
  const someVisibleSelected =
    selectable && recordIds &&
    !allVisibleSelected &&
    paginated.some(({ index }) => !selectionDisabledIds?.has(recordIds[index]) && selectedIds?.has(recordIds[index]));

  // Determine if we should show "Enable" or "Disable" in the toolbar
  const selectedHasDisabled =
    selectable &&
    (selectedIds?.size ?? 0) > 0 &&
    Array.from(selectedIds!).some((id) => disabledIds?.has(id));

  return (
    <div className={styles["table-container"]}>
      {hasSelection && (
        <div className={styles["bulk-toolbar"]}>
          <span className={styles["bulk-toolbar__count"]}>
            {selectedIds!.size} selected
          </span>
          <div className={styles["bulk-toolbar__divider"]} />
          <button
            type="button"
            className={styles["bulk-toolbar__btn"]}
            onClick={() => onBulkAction?.(selectedHasDisabled ? "enable" : "disable")}
          >
            <Ban size={14} />
            <span>{selectedHasDisabled ? "Enable" : "Disable"}</span>
          </button>
          {showBulkEdit && (
            <button
              type="button"
              className={styles["bulk-toolbar__btn"]}
              onClick={() => onBulkAction?.("edit")}
            >
              <Pencil size={14} />
              <span>{bulkEditLabel}</span>
            </button>
          )}
          {showBulkPrint && (
            <button
              type="button"
              className={styles["bulk-toolbar__btn"]}
              onClick={() => onBulkAction?.("print")}
            >
              <Printer size={14} />
              <span>Print Receipt</span>
            </button>
          )}
          {showBulkCover && (
            <button
              type="button"
              className={styles["bulk-toolbar__btn"]}
              onClick={() => onBulkAction?.("cover")}
            >
              <CreditCard size={14} />
              <span>Cover the expense</span>
            </button>
          )}
          {showBulkDuplicate && <button
            type="button"
            className={styles["bulk-toolbar__btn"]}
            onClick={() => onBulkAction?.("duplicate")}
          >
            <Copy size={14} />
            <span>Duplicate</span>
          </button>}
          {showBulkDelete && <button
            type="button"
            className={cx(
              styles["bulk-toolbar__btn"],
              bulkDeleteDanger ? styles["bulk-toolbar__btn--danger"] : undefined,
            )}
            onClick={() => onBulkAction?.("delete")}
          >
            <Trash2 size={14} />
            <span>{bulkDeleteLabel}</span>
          </button>}
        </div>
      )}
      <div ref={wrapRef} className={styles["table-wrap"]}>
        <table
          className={cx(styles["data-table"], wide && styles["data-table--wide"], resizable && styles["data-table--resizable"])}
          style={resizable ? { width: widths.reduce((sum, width) => sum + width, 0) } : undefined}
        >
        {resizable && (
          <colgroup>
            {headers.map((header, index) => <col key={header} style={{ width: widths[index] }} />)}
          </colgroup>
        )}
        <thead>
          <tr>
            {headers.map((header, columnIndex) => {
              const sortable = !skip.has(columnIndex);
              const active = sort?.col === columnIndex;
              const isFirstColumn = selectable && columnIndex === 0;
              return (
                <th
                  key={header}
                  className={cx(isFirstColumn && styles["th-checkbox"])}
                  style={resizable && wide && columnIndex === 1 ? { left: widths[0] } : undefined}
                  aria-label={resizable ? header : undefined}
                  aria-sort={
                    active ? (sort?.dir === "asc" ? "ascending" : "descending") : "none"
                  }
                >
                  {isFirstColumn && (
                    <button
                      type="button"
                      className={cx(
                        styles["row-checkbox"], styles["row-checkbox--header"],
                        hasSelection && styles["row-checkbox--visible"],
                        allVisibleSelected && styles["row-checkbox--checked"],
                        someVisibleSelected && styles["row-checkbox--indeterminate"],
                      )}
                      aria-label="Select all rows"
                      aria-pressed={allVisibleSelected ? true : someVisibleSelected ? "mixed" : false}
                      onClick={() => {
                        if (!onToggleSelect || !recordIds) return;
                        const visibleIds = paginated.map(({ index }) => recordIds[index]).filter((id) => id && !selectionDisabledIds?.has(id));
                        if (allVisibleSelected) {
                          for (const id of visibleIds) {
                            onToggleSelect(id, false);
                          }
                        } else {
                          for (const id of visibleIds) {
                            onToggleSelect(id, true);
                          }
                        }
                      }}
                    >
                      <span className={styles["row-checkbox__box"]}>
                        {someVisibleSelected ? (
                          <Minus size={12} strokeWidth={3} />
                        ) : (
                          <Check size={12} strokeWidth={3} />
                        )}
                      </span>
                    </button>
                  )}
                  {sortable ? (
                    <button
                      type="button"
                      className={cx(styles["th-sort"], active && styles["th-sort--active"])}
                      onClick={() => toggleSort(columnIndex)}
                    >
                      {header}
                      <span className={styles["th-sort__icon"]}>
                        {active ? (
                          sort?.dir === "asc" ? (
                            <ChevronUp size={13} />
                          ) : (
                            <ChevronDown size={13} />
                          )
                        ) : (
                          <ChevronsUpDown size={13} />
                        )}
                      </span>
                    </button>
                  ) : (
                    header
                  )}
                  {resizable && (
                    <div
                      className={styles["column-resize"]}
                      role="separator"
                      aria-label={`Resize ${header} column`}
                      aria-orientation="vertical"
                      aria-valuemin={minColumnWidth}
                      aria-valuenow={widths[columnIndex]}
                      tabIndex={0}
                      onPointerDown={(event) => {
                        if (event.button !== 0) return;
                        drag.current = { x: event.clientX, width: widths[columnIndex] };
                        event.currentTarget.setPointerCapture(event.pointerId);
                      }}
                      onPointerMove={(event) => {
                        if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                        resizeColumn(header, drag.current.width + event.clientX - drag.current.x);
                      }}
                      onLostPointerCapture={() => { drag.current = null; }}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                        event.preventDefault();
                        resizeColumn(header, widths[columnIndex] + (event.key === "ArrowRight" ? 16 : -16));
                      }}
                    />
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {paginated.map(({ row, index }) => {
            const isSelected = (recordIds && selectedIds?.has(recordIds[index])) ?? false;
            return (
              <tr
                key={`row-${index}`}
                className={cx(
                  onRowClick && styles["table-row--clickable"],
                  selectable && recordIds && selectedIds?.has(recordIds[index]) && styles["table-row--selected"],
                  selectable && recordIds && disabledIds?.has(recordIds[index]) && styles["record-disabled"],
                  rowClassName?.(recordIds?.[index] ?? "", row),
                )}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={() => {
                          const id = recordIds?.[index];
                          if (id) onRowClick?.(id);
                        }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget || !onRowClick || !recordIds) {
                    return;
                  }

                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    const id = recordIds[index];
                    if (id) onRowClick(id);
                  }
                }}
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`cell-${index}-${cellIndex}`}
                    title={resizable ? cellText(cell) : undefined}
                    style={resizable && wide && cellIndex === 1 ? { left: widths[0] } : undefined}
                    className={cx(selectable && cellIndex === 0 && styles["td-checkbox"])}
                  >
                    {selectable && cellIndex === 0 && (
                      <button
                        type="button"
                        className={cx(styles["row-checkbox"], isSelected && styles["row-checkbox--checked"])}
                        aria-label="Select row"
                        aria-pressed={isSelected}
                          disabled={selectionDisabledIds?.has(recordIds?.[index] ?? "")}
                          onClick={(event) => {
                          event.stopPropagation();
                          const id = recordIds?.[index];
                          if (id) onToggleSelect?.(id, !isSelected);
                        }}
                      >
                        <span className={styles["row-checkbox__box"]}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                      </button>
                    )}
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
        {footerRows.length > 0 && (
          <tfoot>
            {footerRows.map((row, rowIndex) => (
              <tr key={`footer-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={`footer-cell-${rowIndex}-${cellIndex}`}
                    style={resizable && wide && cellIndex === 1 ? { left: widths[0] } : undefined}
                  >{cell}</td>
                ))}
              </tr>
            ))}
          </tfoot>
        )}
      </table>

      {paginationActive && (
        <div className={styles["table-pagination"]}>
          <div className={styles["table-pagination__info"]}>
            {pageSummary ?? `${ordered.length} records`}
          </div>
          <div className={styles["table-pagination__controls"]}>
            <select
              value={activePageSize}
              onChange={(e) => {
                setActivePageSize(Number(e.target.value));
                setCurrentPage(0);
              }}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
            <button
              type="button"
              className={styles["table-pagination__btn"]}
              disabled={safePage === 0}
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={14} />
            </button>
            {/* Show at most 5 page buttons with ellipsis */}
            {buildPageButtons(totalPages, safePage, setCurrentPage)}
            <button
              type="button"
              className={styles["table-pagination__btn"]}
              disabled={safePage >= totalPages - 1}
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

/** Build a compact set of page buttons with "..." ellipsis. */
function buildPageButtons(
  totalPages: number,
  current: number,
  setCurrent: (fn: (p: number) => number) => void,
) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => (
      <button
        key={i}
        type="button"
        className={cx(styles["table-pagination__btn"], i === current && styles["table-pagination__btn--active"])}
        onClick={() => setCurrent(() => i)}
      >
        {i + 1}
      </button>
    ));
  }

  const pages: ReactNode[] = [];
  const add = (v: number) =>
    pages.push(
      <button
        key={v}
        type="button"
        className={cx(styles["table-pagination__btn"], v === current && styles["table-pagination__btn--active"])}
        onClick={() => setCurrent(() => v)}
      >
        {v + 1}
      </button>,
    );
  const addEllipsis = (key: string) =>
    pages.push(
      <span key={key} className={styles["table-pagination__btn"]} style={{ border: "none", background: "none", cursor: "default" }}>
        …
      </span>,
    );

  add(0);
  if (current > 2) addEllipsis("start");
  for (let i = Math.max(1, current - 1); i <= Math.min(totalPages - 2, current + 1); i++) {
    add(i);
  }
  if (current < totalPages - 3) addEllipsis("end");
  add(totalPages - 1);

  return pages;
}

export { cellText, cellSortKey, DataTable };
