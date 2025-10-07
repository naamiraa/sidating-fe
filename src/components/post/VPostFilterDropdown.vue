<script setup lang="ts">
import { computed, onMounted } from 'vue'
import VDropdown from '@/components/common/VDropdown.vue'
import { useUserProfileStore } from '@/stores/profile/profile.store'

const props = defineProps<{
  selectedUserId: string,
  sortOrder: string
}>()

const emit = defineEmits(['update:selectedUserId', 'update:sortOrder'])

const profileStore = useUserProfileStore()

onMounted(async () => {
  if (profileStore.profiles.length === 0) {
    await profileStore.fetchProfiles()
  }
})

// opsi urutan (sort)
const sortOptions = ['Ascending', 'Descending']

const userOptions = computed(() => [
  { id: '', name: 'Semua' },
  ...profileStore.profiles.map(u => ({ id: u.id, name: u.name })),
])
</script>

<template>
  <div class="flex gap-4">
    <!-- Dropdown user -->
    <VDropdown
      :options="userOptions.map(u => u.name)"
      :model-value="userOptions.find(u => u.id === selectedUserId)?.name || 'Semua'"
      @update:model-value="val => {
        const user = userOptions.find(u => u.name === val)
        emit('update:selectedUserId', user?.id || '')
      }"
    />

    <!-- Dropdown sort order -->
    <VDropdown
      :options="sortOptions"
      :model-value="sortOrder"
      @update:model-value="emit('update:sortOrder', $event)"
    />
  </div>
</template>
