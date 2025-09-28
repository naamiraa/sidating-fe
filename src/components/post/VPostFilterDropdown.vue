<script setup lang="ts">
import VDropdown from '@/components/common/VDropdown.vue'

const props = defineProps<{
  users: string[],
  selectedUser: string,
  sortOrder: string
}>()

const emit = defineEmits(['update:selectedUser', 'update:sortOrder'])

const sortOptions = ["Ascending", "Descending"]
</script>

<template>
  <div class="flex gap-4">
    <!-- Filter by User -->
    <VDropdown
      :options="['Semua', ...users]"
      :model-value="selectedUser"
      @update:model-value="emit('update:selectedUser', $event)"
    />

    <!-- Sort Order -->
    <VDropdown
      :options="sortOptions"
      :model-value="sortOrder"
      @update:model-value="emit('update:sortOrder', $event)"
    />
  </div>
</template>
