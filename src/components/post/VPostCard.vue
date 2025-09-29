<script setup lang="ts">
import type { Post } from '@/interfaces/post.interface'
import VDeletePostButton from './VDeletePostButton.vue'
import VLikeButton from './VLikeButton.vue'
import { profileService } from '@/services/profile.service'

const { post } = defineProps<{ post: Post }>()

const emit = defineEmits<{
  (e: 'deleted', id: string): void
}>()

const userProfile = profileService.getProfile(post.userId)
const userName = userProfile ? userProfile.name : 'Unknown User'
</script>

<template>
  <div class="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
    <img :src="post.imageUrl" alt="Post image" class="w-full h-48 object-cover" />

    <div class="p-4 flex flex-col gap-2">
      <!-- Tampilkan nama user -->
      <h3 class="font-bold text-lg">{{ userName }}</h3>
      <p class="text-gray-600">{{ post.caption }}</p>
      <p class="text-xs text-gray-400">{{ new Date(post.createdAt).toLocaleDateString() }}</p>

      <div class="flex gap-2 pt-2">
        <RouterLink :to="`/posts/${post.id}`" class="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-800">
          Detail
        </RouterLink>
        <VLikeButton :post="post" />
        <VDeletePostButton :post-id="post.id" @deleted="id => emit('deleted', id)" />
      </div>
    </div>
  </div>
</template>
