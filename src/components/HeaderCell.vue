<script setup lang="ts">
import { ref } from "vue";
import { FlexRender, type Header, type Column } from "@tanstack/vue-table";
import type { CSSProperties } from "vue";
import type { Employee } from "../types/Employee";

const props = defineProps<{
  header: Header<Employee, unknown>;
  column: Column<Employee, unknown>;
  style: CSSProperties;
  isPinned: "left" | "right" | false;
}>();

const emit = defineEmits<{
  pin: [columnId: string, side: "left" | "right"];
  unpin: [columnId: string];
}>();

// Local hover state to highlight the resizer handle
const hovering = ref(false);

const onSort = (event: MouseEvent) => {
  props.header.column.getToggleSortingHandler()?.(event);
};

const togglePin = (side: "left" | "right") => {
  if (props.isPinned) {
    emit("unpin", props.column.id);
  } else {
    emit("pin", props.column.id, side);
  }
};
</script>

<template>
  <th
    class="header-cell"
    :style="[
      style,
      {
        display: 'flex',
        background: isPinned ? '#e3f2fd' : '#f8f9fa',
        borderLeft:
          isPinned === 'left'
            ? '3px solid #2196f3'
            : isPinned === 'right'
              ? '3px solid #ff9800'
              : 'none',
      },
    ]"
  >
    <div
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      "
    >
      <div
        :style="{
          display: 'flex',
          alignItems: 'center',
          cursor: column.getCanSort() ? 'pointer' : 'default',
          flex: 1,
          minWidth: 0,
        }"
        @click="onSort"
      >
        <span
          style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap"
        >
          <FlexRender
            :render="column.columnDef.header"
            :props="header.getContext()"
          />
        </span>
        <span v-if="column.getCanSort()" style="margin-left: 4px; flex-shrink: 0">
          {{
            column.getIsSorted() === "asc"
              ? " ↑"
              : column.getIsSorted() === "desc"
                ? " ↓"
                : " ⇅"
          }}
        </span>
      </div>

      <div style="display: flex; gap: 2px; flex-shrink: 0">
        <button
          :style="{
            background: isPinned === 'left' ? '#2196f3' : 'transparent',
            color: isPinned === 'left' ? 'white' : '#666',
            border: '1px solid #ccc',
            borderRadius: '2px',
            padding: '1px 4px',
            fontSize: '10px',
            cursor: 'pointer',
          }"
          :title="isPinned === 'left' ? 'Unpin' : 'Pin Left'"
          @click="togglePin('left')"
        >
          📌L
        </button>
        <button
          :style="{
            background: isPinned === 'right' ? '#ff9800' : 'transparent',
            color: isPinned === 'right' ? 'white' : '#666',
            border: '1px solid #ccc',
            borderRadius: '2px',
            padding: '1px 4px',
            fontSize: '10px',
            cursor: 'pointer',
          }"
          :title="isPinned === 'right' ? 'Unpin' : 'Pin Right'"
          @click="togglePin('right')"
        >
          📌R
        </button>
      </div>
    </div>

    <!-- Column resizer -->
    <div
      v-if="column.getCanResize()"
      class="column-resizer"
      :class="{ resizing: column.getIsResizing() }"
      title="Drag to resize"
      :style="{
        position: 'absolute',
        right: 0,
        top: 0,
        height: '100%',
        width: '5px',
        background:
          hovering || column.getIsResizing() ? '#2196f3' : 'transparent',
        cursor: 'col-resize',
        userSelect: 'none',
        touchAction: 'none',
        zIndex: 1,
      }"
      @mousedown="header.getResizeHandler()($event)"
      @touchstart="header.getResizeHandler()($event)"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
    >
      <div
        :style="{
          position: 'absolute',
          right: '2px',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '1px',
          height: '60%',
          background: hovering || column.getIsResizing() ? '#fff' : '#ccc',
        }"
      />
    </div>
  </th>
</template>
