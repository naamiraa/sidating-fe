<script setup lang="ts">
import { ref, watchEffect, computed } from 'vue'
import { postService } from '@/services/post.service'
import { profileService } from '@/services/profile.service'
import type { Post } from '@/interfaces/post.interface'

const props = defineProps<{ post: Post }>()

// pilihan user dari profile
const users = computed(() => profileService.getAllProfiles().map(u => u.name))
const selectedUser = ref(users.value[0] || '') // default user

const isLiked = ref(false)

watchEffect(() => {
  if (selectedUser.value) {
    isLiked.value = props.post.likes.includes(selectedUser.value)
  }
})

const toggleLike = () => {
  if (!selectedUser.value) return

  if (isLiked.value) {
    // unlike
    props.post.likes = props.post.likes.filter(u => u !== selectedUser.value)
  } else {
    // like
    postService.likePost(props.post.id, selectedUser.value)
    const svcPost = postService.getPost(props.post.id)
    if (svcPost) {
      props.post.likes = [...svcPost.likes]
    } else {
      props.post.likes = Array.from(new Set([...props.post.likes, selectedUser.value]))
    }
  }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- Dropdown pilih user -->
    <select v-model="selectedUser" class="px-3 py-2 rounded-lg border border-gray-300">
      <option v-for="u in users" :key="u" :value="u">{{ u }}</option>
    </select>

    <!-- Like button -->
    <button
      @click="toggleLike"
      class="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
      :class="isLiked ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'"
    >
      <span v-if="isLiked">💖</span>
      <span v-else>🤍</span>
      <span>{{ props.post.likes.length }}</span>
    </button>
  </div>
</template>
