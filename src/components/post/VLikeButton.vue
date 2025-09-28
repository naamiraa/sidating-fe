<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { postService } from '@/services/post.service'
import type { Post } from '@/interfaces/post.interface'

const props = defineProps<{ post: Post }>()
const currentUserId = "namira" 

const isLiked = ref(props.post.likes.includes(currentUserId))

watchEffect(() => {
  isLiked.value = props.post.likes.includes(currentUserId)
})

const toggleLike = () => {
  if (isLiked.value) {
    props.post.likes = props.post.likes.filter(u => u !== currentUserId)
  } else {
    postService.likePost(props.post.id, currentUserId)
    const svcPost = postService.getPost(props.post.id)
    if (svcPost) {
      props.post.likes = [...svcPost.likes]
    } else {
      props.post.likes = Array.from(new Set([...props.post.likes, currentUserId]))
    }
  }
}
</script>

<template>
  <button
    @click="toggleLike"
    class="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
    :class="isLiked ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'"
  >
    <span v-if="isLiked">💖</span>
    <span v-else>🤍</span>
    <span>{{ props.post.likes.length }}</span>
  </button>
</template>
