<script setup lang="ts">
import VDropdown from '@/components/common/VDropdown.vue'
import type { UserProfile } from '@/interfaces/profile.interface'
import { profileService } from '@/services/profile.service'

const props = defineProps<{
  selectedUser: string,
  sortOrder: string
}>()

const emit = defineEmits(['update:selectedUser', 'update:sortOrder'])

// Ambil semua profile
const users: UserProfile[] = profileService.getAllProfiles()

const sortOptions = ["Ascending", "Descending"]

// Mapping nama untuk dropdown
const userNames = ['Semua', ...users.map(u => u.name)]
</script>

<template>
  <div class="flex gap-4">
    <!-- Filter by User -->
    <VDropdown
      :options="userNames"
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
