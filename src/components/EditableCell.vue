<script setup lang="ts">
import { ref, watch } from "vue";
import type { CellContext } from "@tanstack/vue-table";
import type { Employee } from "../types/Employee";

const props = defineProps<{ info: CellContext<Employee, unknown> }>();

const isEditing = ref(false);
const value = ref<unknown>(props.info.getValue());

// Keep the local value in sync when the underlying data changes
watch(
  () => props.info.getValue(),
  (next) => {
    value.value = next;
  }
);

const onBlur = () => {
  props.info.table.options.meta?.updateData(
    props.info.row.index,
    props.info.column.id,
    value.value
  );
  isEditing.value = false;
};

// Local directive: focus the input as soon as it is mounted
const vFocus = {
  mounted: (el: HTMLInputElement) => el.focus(),
};
</script>

<template>
  <input
    v-if="isEditing"
    v-focus
    :value="value as string"
    class="editable-cell-input"
    @input="value = ($event.target as HTMLInputElement).value"
    @blur="onBlur"
  />
  <div
    v-else
    class="editable-cell-display"
    title="Click to edit"
    @click="isEditing = true"
  >
    {{ value }}
  </div>
</template>
