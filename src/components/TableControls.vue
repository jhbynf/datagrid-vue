<script setup lang="ts">
import type { Table } from "@tanstack/vue-table";
import type { Employee } from "../types/Employee";
import type { OrganizedColumns } from "../composables/useColumnOrganization";

const props = defineProps<{
  data: Employee[];
  columns: { id: string; header: string }[];
  globalFilter: string;
  table: Table<Employee>;
  organizedColumns: OrganizedColumns;
}>();

defineEmits<{
  "update:globalFilter": [value: string];
  openColumnModal: [];
}>();

const onToggleColumn = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value;
  if (value) {
    props.table.getColumn(value)?.toggleVisibility();
  }
};
</script>

<template>
  <div class="controls">
    <h1>
      Virtualized Table - {{ data.length.toLocaleString() }} Rows ×
      {{ columns.length }} Columns
    </h1>

    <div class="search-controls">
      <input
        type="text"
        placeholder="Search all columns..."
        :value="globalFilter"
        class="search-input"
        @input="
          $emit('update:globalFilter', ($event.target as HTMLInputElement).value)
        "
      />

      <select :value="''" class="column-toggle" @change="onToggleColumn">
        <option value="">Toggle Columns...</option>
        <option v-for="col in columns" :key="col.id" :value="col.id">
          {{ col.header }} ({{
            table.getColumn(col.id)?.getIsVisible() ? "Hide" : "Show"
          }})
        </option>
      </select>

      <button class="button-primary" @click="$emit('openColumnModal')">
        📋 Reorder Columns
      </button>
    </div>

    <div class="table-stats">
      <span>
        Showing {{ table.getRowModel().rows.length.toLocaleString() }} of
        {{ data.length.toLocaleString() }} rows
      </span>
      <span>•</span>
      <span>
        {{ organizedColumns.all.length }} of {{ columns.length }} columns visible
      </span>
      <span>•</span>
      <span>
        Pinned: {{ organizedColumns.left.length }} left,
        {{ organizedColumns.right.length }} right
      </span>
      <span>•</span>
      <span style="color: #666; font-size: 0.9em">
        💡 Hover column edges to resize
      </span>
    </div>
  </div>
</template>
