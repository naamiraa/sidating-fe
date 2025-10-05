<script setup lang="ts">
import VDropdown from '@/components/common/VDropdown.vue'
import type { UserProfile } from '@/interfaces/profile.interface'
import { profileService } from '@/services/profile.service'

const props = defineProps<{
  selectedUserId: string,
  sortOrder: string
}>()

const emit = defineEmits(['update:selectedUserId', 'update:sortOrder'])

// Ambil semua profile
const users: UserProfile[] = profileService.getAllProfiles()

const sortOptions = ["Ascending", "Descending"]

// Mapping dropdown: value = id, display = name
const userOptions = [
  { id: '', name: 'Semua' },
  ...users.map(u => ({ id: u.id, name: u.name }))
]
</script>

<template>
  <div class="flex gap-4">
    <VDropdown
      :options="userOptions.map(u => u.name)"
      :model-value="userOptions.find(u => u.id === selectedUserId)?.name || 'Semua'"
      @update:model-value="val => {
        const user = userOptions.find(u => u.name === val)
        emit('update:selectedUserId', user?.id || '')
      }"
    />

    <VDropdown
      :options="sortOptions"
      :model-value="sortOrder"
      @update:model-value="emit('update:sortOrder', $event)"
    />
  </div>
</template>
