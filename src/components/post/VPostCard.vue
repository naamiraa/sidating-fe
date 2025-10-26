<script setup lang="ts">
import { computed, onMounted } from 'vue'
import type { Post } from '@/interfaces/post.interface'
import VDeletePostButton from './VDeletePostButton.vue'
import VLikeButton from './VLikeButton.vue'
import { useUserProfileStore } from '@/stores/profile/profile.store'

const { post } = defineProps<{ post: Post }>()
const emit = defineEmits<{ (e: 'deleted', id: string): void }>()

const profileStore = useUserProfileStore()

onMounted(async () => {
  if (!profileStore.profiles.length) {
    await profileStore.fetchProfiles()
  }
})

const userProfile = computed(() =>
  profileStore.profiles.find(p => p.id === post.userProfileId)
)

const userName = computed(() => userProfile.value?.name || 'Unknown User')
</script>

<template>
  <div class="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
    <img :src="post.imageUrl" alt="Post image" class="w-full h-48 object-cover" />

    <div class="p-4 flex flex-col gap-2">
      <div class="flex justify-between items-center">
        <h3 class="font-bold text-lg">{{ userName }}</h3>
        <p class="text-xs text-gray-400">
          {{ new Date(post.createdAt).toLocaleDateString() }}
        </p>
      </div>

      <p class="text-gray-600 mt-1">{{ post.caption }}</p>

      <div class="flex gap-2 mt-2">
        <RouterLink
          :to="`/posts/${post.id}`"
          class="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-800"
        >
          Detail
        </RouterLink>

        <VDeletePostButton
          :post-id="post.id"
          @deleted="id => emit('deleted', id)"
          class="flex-1"
        />
      </div>

      <div class="mt-2">
        <VLikeButton :post="post" />
      </div>
    </div>
  </div>
</template>
