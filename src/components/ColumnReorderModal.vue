<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { VueDraggable } from "vue-draggable-plus";
import type { ColumnPinning } from "../types/Employee";

const props = defineProps<{
  isOpen: boolean;
  columns: { id: string; header: string }[];
  columnOrder: string[];
  columnPinning: ColumnPinning;
}>();

const emit = defineEmits<{
  close: [];
  "update:columnOrder": [order: string[]];
  pin: [columnId: string, side: "left" | "right"];
  unpin: [columnId: string];
}>();

// Local, draggable copy of the order kept in sync with the prop
const localOrder = ref<string[]>([...props.columnOrder]);

watch(
  () => props.columnOrder,
  (next) => {
    if (next.join(",") !== localOrder.value.join(",")) {
      localOrder.value = [...next];
    }
  }
);

watch(
  localOrder,
  (next) => {
    if (next.join(",") !== props.columnOrder.join(",")) {
      emit("update:columnOrder", [...next]);
    }
  },
  { deep: true }
);

const columnMap = computed(
  () => new Map(props.columns.map((col) => [col.id, col]))
);

const getColumnPinStatus = (columnId: string): "left" | "right" | false => {
  if (props.columnPinning.left?.includes(columnId)) return "left";
  if (props.columnPinning.right?.includes(columnId)) return "right";
  return false;
};

const togglePin = (columnId: string, side: "left" | "right") => {
  if (getColumnPinStatus(columnId) === side) {
    emit("unpin", columnId);
  } else {
    emit("pin", columnId, side);
  }
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Reorder Columns</h2>
        <button class="close-button" @click="emit('close')">×</button>
      </div>

      <div class="modal-body">
        <p class="modal-description">
          Drag and drop to reorder columns. Use pin buttons to pin columns to
          left or right.
        </p>

        <VueDraggable
          v-model="localOrder"
          class="sortable-columns-list"
          :animation="150"
          handle=".sortable-column-item"
        >
          <div
            v-for="id in localOrder"
            :key="id"
            class="column-item-wrapper"
          >
            <template v-if="columnMap.get(id)">
              <div
                class="sortable-column-item"
                :class="
                  getColumnPinStatus(id)
                    ? `pinned-${getColumnPinStatus(id)}`
                    : ''
                "
              >
                <div class="drag-handle">⋮⋮</div>
                <span class="column-name">{{ columnMap.get(id)?.header }}</span>
                <span
                  v-if="getColumnPinStatus(id)"
                  :class="`pin-indicator pin-${getColumnPinStatus(id)}`"
                >
                  📌 {{ getColumnPinStatus(id) }}
                </span>
              </div>
              <div class="column-controls">
                <button
                  :class="`pin-button ${
                    getColumnPinStatus(id) === 'left' ? 'active' : ''
                  }`"
                  :title="getColumnPinStatus(id) === 'left' ? 'Unpin' : 'Pin Left'"
                  @click="togglePin(id, 'left')"
                >
                  📌L
                </button>
                <button
                  :class="`pin-button ${
                    getColumnPinStatus(id) === 'right' ? 'active' : ''
                  }`"
                  :title="
                    getColumnPinStatus(id) === 'right' ? 'Unpin' : 'Pin Right'
                  "
                  @click="togglePin(id, 'right')"
                >
                  📌R
                </button>
              </div>
            </template>
          </div>
        </VueDraggable>
      </div>

      <div class="modal-footer">
        <button class="button-secondary" @click="emit('close')">Done</button>
      </div>
    </div>
  </div>
</template>
