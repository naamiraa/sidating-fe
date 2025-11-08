<script setup lang="ts">
import { computed, onMounted } from 'vue'
import VDropdown from '@/components/common/VDropdown.vue'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import { useAuthStore } from '@/stores/auth/auth.store'

const props = defineProps<{
  selectedUserId?: string,
  sortOrder: string
}>()

const emit = defineEmits(['update:selectedUserId', 'update:sortOrder'])

const authStore = useAuthStore()
const profileStore = useUserProfileStore()
const isAdmin = computed(() => authStore.user?.roleName === 'Admin')

onMounted(async () => {
  if (isAdmin.value && props.selectedUserId !== undefined && profileStore.profiles.length === 0) {
    try {
      await profileStore.fetchProfiles()
    } catch (error) {
      console.error('Gagal fetch profiles:', error)
    }
  }
})

const sortOptions = ['Ascending', 'Descending']

const userOptions = computed(() => {
  if (!isAdmin.value) return []
  return [
    { id: '', name: 'Semua' },
    ...profileStore.profiles.map(u => ({ id: u.id, name: u.name }))
  ]
})
</script>

<template>
  <div class="flex gap-4">
    <VDropdown
      v-if="isAdmin && props.selectedUserId !== undefined"
      :options="userOptions.map(u => u.name)"
      :model-value="userOptions.find(u => u.id === props.selectedUserId)?.name || 'Semua'"
      @update:model-value="val => {
        const user = userOptions.find(u => u.name === val)
        emit('update:selectedUserId', user?.id || '')
      }"
    />

    <VDropdown
      :options="sortOptions"
      :model-value="props.sortOrder"
      @update:model-value="emit('update:sortOrder', $event)"
    />
  </div>
</template>
