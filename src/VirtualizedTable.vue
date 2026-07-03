<script setup lang="ts">
import { ref, computed, watch, type Ref } from "vue";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useVueTable,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
  type ColumnOrderState,
  type ColumnSizingState,
  type Header,
  type Updater,
} from "@tanstack/vue-table";
import { useVirtualizer } from "@tanstack/vue-virtual";

// Types and utilities
import type { Employee, ColumnPinning } from "./types/Employee";
import { generateLargeDataset } from "./utils/dataGenerator";
import { useTableColumns } from "./composables/useTableColumns";
import {
  useOrganizedColumns,
  useColumnPinning,
} from "./composables/useColumnOrganization";

// Components
import HeaderCell from "./components/HeaderCell.vue";
import BodyCell from "./components/BodyCell.vue";
import ColumnReorderModal from "./components/ColumnReorderModal.vue";
import TableControls from "./components/TableControls.vue";

// Generate 10,000 rows for demonstration
const data = ref<Employee[]>(generateLargeDataset(10000));
const sorting = ref<SortingState>([]);
const columnFilters = ref<ColumnFiltersState>([]);
const globalFilter = ref("");
const columnVisibility = ref<VisibilityState>({});
const columnPinning = ref<ColumnPinning>({ left: [], right: [] });
const columnSizing = ref<ColumnSizingState>({});
const isColumnModalOpen = ref(false);

// Column definitions
const columns = useTableColumns();

// Initialize column order from the column definitions
const columnOrder = ref<ColumnOrderState>(columns.map((col) => col.id!));

// Column pinning handlers (kept separate from the table, mirroring the original)
const { handlePinColumn, handleUnpinColumn } = useColumnPinning(columnPinning);

// Helper to apply a TanStack updater to a ref
function valueUpdater<T>(updater: Updater<T>, target: Ref<T>) {
  target.value =
    typeof updater === "function"
      ? (updater as (old: T) => T)(target.value)
      : updater;
}

const table = useVueTable({
  get data() {
    return data.value;
  },
  columns,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  enableColumnResizing: true,
  columnResizeMode: "onChange",
  columnResizeDirection: "ltr",
  state: {
    get sorting() {
      return sorting.value;
    },
    get columnFilters() {
      return columnFilters.value;
    },
    get globalFilter() {
      return globalFilter.value;
    },
    get columnVisibility() {
      return columnVisibility.value;
    },
    get columnOrder() {
      return columnOrder.value;
    },
    get columnPinning() {
      return columnPinning.value;
    },
    get columnSizing() {
      return columnSizing.value;
    },
  },
  onSortingChange: (updater) => valueUpdater(updater, sorting),
  onColumnFiltersChange: (updater) => valueUpdater(updater, columnFilters),
  onGlobalFilterChange: (updater) => valueUpdater(updater, globalFilter),
  onColumnVisibilityChange: (updater) => valueUpdater(updater, columnVisibility),
  onColumnOrderChange: (updater) => valueUpdater(updater, columnOrder),
  onColumnPinningChange: (updater) => valueUpdater(updater, columnPinning),
  onColumnSizingChange: (updater) => valueUpdater(updater, columnSizing),
  defaultColumn: {
    minSize: 40,
    maxSize: 400,
    size: 150,
  },
  meta: {
    updateData: (rowIndex, columnId, value) => {
      data.value = data.value.map((row, index) =>
        index === rowIndex ? { ...row, [columnId]: value } : row
      );
    },
  },
});

// Organized columns (pinned left, center, pinned right)
const organizedColumns = useOrganizedColumns(
  () => table.getVisibleLeafColumns(),
  columnPinning,
  columnOrder
);

// Columns in the plain shape needed by the controls / modal
const columnMeta = computed(() =>
  columns.map((col) => ({ id: col.id!, header: col.header as string }))
);

// Rows
const rows = computed(() => table.getRowModel().rows);

// Scroll container
const tableContainerRef = ref<HTMLDivElement | null>(null);

// Row virtualizer
const rowVirtualizer = useVirtualizer(
  computed(() => ({
    count: rows.value.length,
    getScrollElement: () => tableContainerRef.value,
    estimateSize: () => 35,
    overscan: 10,
  }))
);

// Column virtualizer for center (scrollable) columns only
const columnVirtualizer = useVirtualizer(
  computed(() => ({
    horizontal: true,
    count: organizedColumns.value.center.length,
    getScrollElement: () => tableContainerRef.value,
    estimateSize: (index: number) =>
      organizedColumns.value.center[index]?.getSize() ?? 150,
    overscan: 5,
  }))
);

const virtualRows = computed(() => rowVirtualizer.value.getVirtualItems());
const virtualColumns = computed(() => columnVirtualizer.value.getVirtualItems());

// Force the column virtualizer to remeasure when column sizing changes
watch(
  columnSizing,
  () => {
    columnVirtualizer.value.measure();
  },
  { deep: true }
);

// Pair each virtual (center) column with its resolved Column object
const virtualCenterColumns = computed(() =>
  virtualColumns.value.flatMap((virtualColumn) => {
    const column = organizedColumns.value.center[virtualColumn.index];
    return column ? [{ column, virtualColumn }] : [];
  })
);

// Header lookup by column id
const headerMap = computed(() => {
  const map = new Map<string, Header<Employee, unknown>>();
  for (const header of table.getHeaderGroups()[0]?.headers ?? []) {
    map.set(header.column.id, header);
  }
  return map;
});

// Widths / offsets for pinned columns (reactive to resizing)
const leftPinnedWidth = computed(() =>
  organizedColumns.value.left.reduce(
    (sum, col) => sum + (col.getSize() || 150),
    0
  )
);
const rightPinnedWidth = computed(() =>
  organizedColumns.value.right.reduce(
    (sum, col) => sum + (col.getSize() || 150),
    0
  )
);
const leftOffsets = computed(() => {
  const offsets: number[] = [];
  let acc = 0;
  for (const col of organizedColumns.value.left) {
    offsets.push(acc);
    acc += col.getSize() || 150;
  }
  return offsets;
});
const rightOffsets = computed(() =>
  organizedColumns.value.right.map((_, index) =>
    organizedColumns.value.right
      .slice(index + 1)
      .reduce((sum, col) => sum + (col.getSize() || 150), 0)
  )
);

// Total sizes
const totalSize = computed(() => rowVirtualizer.value.getTotalSize());
const totalWidth = computed(
  () =>
    columnVirtualizer.value.getTotalSize() +
    leftPinnedWidth.value +
    rightPinnedWidth.value
);
</script>

<template>
  <div class="virtualized-table-container">
    <TableControls
      v-model:global-filter="globalFilter"
      :data="data"
      :columns="columnMeta"
      :table="table"
      :organized-columns="organizedColumns"
      @open-column-modal="isColumnModalOpen = true"
    />

    <!-- Column Reorder Modal -->
    <ColumnReorderModal
      v-model:column-order="columnOrder"
      :is-open="isColumnModalOpen"
      :columns="columnMeta"
      :column-pinning="columnPinning"
      @close="isColumnModalOpen = false"
      @pin="handlePinColumn"
      @unpin="handleUnpinColumn"
    />

    <div
      ref="tableContainerRef"
      class="table-container"
      style="height: 600px; width: 100%; overflow: auto"
    >
      <table
        :style="{
          height: `${totalSize}px`,
          width: `${totalWidth}px`,
          position: 'relative',
          display: 'block',
          borderCollapse: 'separate',
          borderSpacing: 0,
        }"
      >
        <!-- Header -->
        <thead
          class="header"
          :style="{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            background: '#f8f9fa',
            borderBottom: '2px solid #dee2e6',
            height: '40px',
            width: `${totalWidth}px`,
            minWidth: '100%',
            display: 'block',
          }"
        >
          <tr
            :style="{
              display: 'flex',
              height: '40px',
              width: `${totalWidth}px`,
              position: 'relative',
            }"
          >
            <!-- Left Pinned Headers -->
            <HeaderCell
              v-for="(column, index) in organizedColumns.left"
              :key="`h-left-${column.id}`"
              :header="headerMap.get(column.id)!"
              :column="column"
              :is-pinned="'left'"
              :style="{
                position: 'absolute',
                top: 0,
                left: `${leftOffsets[index]}px`,
                width: `${column.getSize()}px`,
                height: '40px',
                borderRight: '1px solid #dee2e6',
                padding: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                background: '#f8f9fa',
                zIndex: 12,
                borderLeft:
                  leftPinnedWidth > 0 &&
                  index === organizedColumns.left.length - 1
                    ? '2px solid #adb5bd'
                    : 'none',
              }"
              @pin="handlePinColumn"
              @unpin="handleUnpinColumn"
            />

            <!-- Center Scrollable Headers -->
            <HeaderCell
              v-for="{ column, virtualColumn } in virtualCenterColumns"
              :key="`h-center-${column.id}`"
              :header="headerMap.get(column.id)!"
              :column="column"
              :is-pinned="false"
              :style="{
                position: 'absolute',
                top: 0,
                left: `${leftPinnedWidth + virtualColumn.start}px`,
                width: `${virtualColumn.size}px`,
                height: '40px',
                borderRight: '1px solid #dee2e6',
                padding: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                background: '#f8f9fa',
              }"
              @pin="handlePinColumn"
              @unpin="handleUnpinColumn"
            />

            <!-- Right Pinned Headers -->
            <HeaderCell
              v-for="(column, index) in organizedColumns.right"
              :key="`h-right-${column.id}`"
              :header="headerMap.get(column.id)!"
              :column="column"
              :is-pinned="'right'"
              :style="{
                position: 'absolute',
                top: 0,
                right: `${rightOffsets[index]}px`,
                width: `${column.getSize()}px`,
                height: '40px',
                borderLeft: '1px solid #dee2e6',
                padding: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                background: '#f8f9fa',
                zIndex: 12,
                borderRight:
                  rightPinnedWidth > 0 && index === 0
                    ? '2px solid #adb5bd'
                    : 'none',
              }"
              @pin="handlePinColumn"
              @unpin="handleUnpinColumn"
            />
          </tr>
        </thead>

        <!-- Body -->
        <tbody style="display: block">
          <tr
            v-for="virtualRow in virtualRows"
            :key="rows[virtualRow.index].id"
            class="row"
            :style="{
              position: 'absolute',
              top: `${virtualRow.start + 40}px`,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              borderBottom: '1px solid #eee',
              display: 'flex',
            }"
          >
            <!-- Left Pinned Cells -->
            <BodyCell
              v-for="(column, index) in organizedColumns.left"
              :key="`c-left-${column.id}`"
              :row="rows[virtualRow.index]"
              :column="column"
              :style="{
                position: 'absolute',
                top: 0,
                left: `${leftOffsets[index]}px`,
                width: `${column.getSize()}px`,
                height: '100%',
                borderRight: '1px solid #eee',
                padding: '6px 8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                background: '#fff',
                zIndex: 9,
                borderLeft:
                  leftPinnedWidth > 0 &&
                  index === organizedColumns.left.length - 1
                    ? '2px solid #adb5bd'
                    : 'none',
              }"
            />

            <!-- Center Scrollable Cells -->
            <BodyCell
              v-for="{ column, virtualColumn } in virtualCenterColumns"
              :key="`c-center-${column.id}`"
              :row="rows[virtualRow.index]"
              :column="column"
              :style="{
                position: 'absolute',
                top: 0,
                left: `${leftPinnedWidth + virtualColumn.start}px`,
                width: `${virtualColumn.size}px`,
                height: '100%',
                borderRight: '1px solid #eee',
                padding: '6px 8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }"
            />

            <!-- Right Pinned Cells -->
            <BodyCell
              v-for="(column, index) in organizedColumns.right"
              :key="`c-right-${column.id}`"
              :row="rows[virtualRow.index]"
              :column="column"
              :style="{
                position: 'absolute',
                top: 0,
                right: `${rightOffsets[index]}px`,
                width: `${column.getSize()}px`,
                height: '100%',
                borderLeft: '1px solid #eee',
                padding: '6px 8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                background: '#fff',
                zIndex: 9,
                borderRight:
                  rightPinnedWidth > 0 && index === 0
                    ? '2px solid #adb5bd'
                    : 'none',
              }"
            />
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
