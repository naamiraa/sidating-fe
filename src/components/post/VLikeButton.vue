<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePostStore } from '@/stores/post/post.store'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import type { Post } from '@/interfaces/post.interface'

const props = defineProps<{ post: Post }>()

const postStore = usePostStore()
const profileStore = useUserProfileStore()

const selectedUserId = ref<string>('')
const isLoading = ref(true)

onMounted(async () => {
  try {
    if (profileStore.profiles.length === 0) {
      await profileStore.fetchProfiles()
    }
    
    if (profileStore.profiles.length > 0 && !selectedUserId.value) {
      selectedUserId.value = profileStore.profiles[0].id
    }
  } catch (error) {
    console.error('Error loading profiles:', error)
  } finally {
    isLoading.value = false
  }
})

const users = computed(() => profileStore.profiles)

// Cek apakah user sudah like 
const isLiked = computed(() => {
  if (!selectedUserId.value || !props.post.likes) return false
  
  const selectedProfile = profileStore.profiles.find(p => p.id === selectedUserId.value)
  if (!selectedProfile) return false
  
  return props.post.likes.includes(selectedUserId.value) || 
         props.post.likes.includes(selectedProfile.nickname) ||
         props.post.likes.includes(selectedProfile.name)
})

const toggleLike = async () => {
  if (!selectedUserId.value) {
    alert('Silakan pilih user terlebih dahulu!')
    return
  }

  await postStore.likePost(props.post.id, selectedUserId.value)
}
</script>

<template>
  <div class="flex items-center gap-2">
    <select 
      v-model="selectedUserId" 
      class="px-3 py-2 rounded-lg border border-gray-300"
      :disabled="isLoading || users.length === 0"
    >
      <option value="" disabled>
        {{ isLoading ? 'Loading...' : 'Pilih User' }}
      </option>
      <option v-for="u in users" :key="u.id" :value="u.id">
        {{ u.name }}
      </option>
    </select>

    <button 
      @click="toggleLike"
      :disabled="!selectedUserId || isLoading"
      class="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      :class="isLiked ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'"
    >
      <span v-if="isLiked">💗</span>
      <span v-else>🤍</span>
      <span>{{ props.post.likes?.length || 0 }}</span>
    </button>
  </div>
</template>