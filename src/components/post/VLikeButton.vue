<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePostStore } from '@/stores/post/post.store'
import { useAuthStore } from '@/stores/auth/auth.store'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import type { Post } from '@/interfaces/post.interface'

const props = defineProps<{ post: Post }>()
const postStore = usePostStore()
const authStore = useAuthStore()
const profileStore = useUserProfileStore()

const isLoading = ref(true)
const selectedUserId = ref('')

const isAdmin = computed(() => authStore.user?.roleName === 'Admin')
const currentUserId = computed(() => authStore.user?.id ?? '')

onMounted(async () => {
  try {
    if (isAdmin.value && profileStore.profiles.length === 0) {
      await profileStore.fetchProfiles()
    }
    selectedUserId.value = currentUserId.value
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
})

const isLiked = computed(() => {
  if (!props.post.likes || props.post.likes.length === 0) return false;

  const idToCheck = isAdmin.value ? selectedUserId.value : currentUserId.value;
  if (!idToCheck) return false;

  
  let nicknameToCheck: string | undefined;

  if (isAdmin.value) {
    const user = profileStore.profiles.find(p => p.id === idToCheck);
    nicknameToCheck = user?.nickname;
  } else {
    nicknameToCheck = authStore.user?.nickname;
  }

  if (!nicknameToCheck) return false;

  return props.post.likes.includes(nicknameToCheck);
});

const toggleLike = async () => {
  const userIdToLike = isAdmin.value ? selectedUserId.value : currentUserId.value;
  if (!userIdToLike) return;

  await postStore.likePost(props.post.id, userIdToLike);
};
</script>

<template>
  <div class="flex items-center gap-2">
    <!-- Dropdown cmn buat Admin -->
    <select 
      v-if="isAdmin"
      v-model="selectedUserId"
      class="px-3 py-2 rounded-lg border border-gray-300"
    >
      <option v-for="u in profileStore.profiles" :key="u.id" :value="u.id">
        {{ u.name }}
      </option>
    </select>

    <!-- Button Like -->
    <button 
      @click="toggleLike"
      :disabled="isLoading"
      class="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      :class="isLiked ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'"
    >
      <span v-if="isLiked">💗</span>
      <span v-else>🤍</span>
      <span>{{ props.post.likes?.length || 0 }}</span>
    </button>
  </div>
</template>
