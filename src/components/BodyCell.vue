<script setup lang="ts">
import { computed } from "vue";
import { FlexRender, type Row, type Column } from "@tanstack/vue-table";
import type { CSSProperties } from "vue";
import type { Employee } from "../types/Employee";

const props = defineProps<{
  row: Row<Employee>;
  column: Column<Employee, unknown>;
  style: CSSProperties;
}>();

const cell = computed(() =>
  props.row.getVisibleCells().find((c) => c.column.id === props.column.id)
);
</script>

<template>
  <td v-if="cell" class="cell" :style="style">
    <FlexRender
      :render="cell.column.columnDef.cell"
      :props="cell.getContext()"
    />
  </td>
</template>
