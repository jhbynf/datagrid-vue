import { computed, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from "vue";
import type { Column } from "@tanstack/vue-table";
import type { Employee, ColumnPinning } from "../types/Employee";

export interface OrganizedColumns {
  left: Column<Employee, unknown>[];
  center: Column<Employee, unknown>[];
  right: Column<Employee, unknown>[];
  all: Column<Employee, unknown>[];
}

// Composable to organize columns into left pinned, center, and right pinned.
// Accepts refs/getters so the result stays reactive to visibility, order and pinning.
export function useOrganizedColumns(
  visibleColumns: MaybeRefOrGetter<Column<Employee, unknown>[]>,
  columnPinning: MaybeRefOrGetter<ColumnPinning>,
  columnOrder: MaybeRefOrGetter<string[]>
): ComputedRef<OrganizedColumns> {
  return computed(() => {
    const cols = toValue(visibleColumns);
    const pinning = toValue(columnPinning);
    const order = toValue(columnOrder);

    // Create a map for quick lookup of column objects by ID
    const columnMap = new Map(cols.map((col) => [col.id, col]));

    // Get columns in the correct order based on columnOrder state
    const orderedVisibleColumns = order
      .map((id) => columnMap.get(id))
      .filter((col): col is NonNullable<typeof col> => Boolean(col));

    const leftPinned = (pinning.left || [])
      .map((id) => columnMap.get(id))
      .filter((col): col is NonNullable<typeof col> => Boolean(col));
    const rightPinned = (pinning.right || [])
      .map((id) => columnMap.get(id))
      .filter((col): col is NonNullable<typeof col> => Boolean(col));
    const center = orderedVisibleColumns.filter(
      (col) =>
        !pinning.left?.includes(col.id) && !pinning.right?.includes(col.id)
    );

    return {
      left: leftPinned,
      center,
      right: rightPinned,
      all: [...leftPinned, ...center, ...rightPinned],
    };
  });
}

// Composable for column pinning handlers operating on a pinning ref.
export function useColumnPinning(columnPinning: Ref<ColumnPinning>) {
  const handlePinColumn = (columnId: string, side: "left" | "right") => {
    const prev = columnPinning.value;

    // Remove from current position
    const left = (prev.left || []).filter((id) => id !== columnId);
    const right = (prev.right || []).filter((id) => id !== columnId);

    // Add to new position
    if (side === "left") {
      left.push(columnId);
    } else {
      right.push(columnId);
    }

    columnPinning.value = { left, right };
  };

  const handleUnpinColumn = (columnId: string) => {
    columnPinning.value = {
      left: (columnPinning.value.left || []).filter((id) => id !== columnId),
      right: (columnPinning.value.right || []).filter((id) => id !== columnId),
    };
  };

  return { handlePinColumn, handleUnpinColumn };
}
