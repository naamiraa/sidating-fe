<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import VButton from '@/components/common/VButton.vue';
import VDeletePostButton from '@/components/post/VDeletePostButton.vue';
import VLikeButton from '@/components/post/VLikeButton.vue';
import { usePostStore } from '@/stores/post/post.store';
import { useUserProfileStore } from '@/stores/profile/profile.store';

import { useAuthStore } from '@/stores/auth/auth.store';

const route = useRoute();
const router = useRouter();

const postStore = usePostStore();
const profileStore = useUserProfileStore();
const authStore = useAuthStore(); 

const postId = route.params.id as string;
const userName = ref('Unknown User');

const isAdmin = computed(() => authStore.user?.roleName === 'Admin');

const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const post = computed(() => {
  return postStore.posts.find(p => p.id === postId) || null;
});

const likeNames = computed(() => {
  if (!post.value || !post.value.likes || post.value.likes.length === 0) {
    return [];
  }
  const firstLike = post.value.likes[0];
  if (firstLike && !firstLike.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
    return post.value.likes;
  }
  return post.value.likes.map(likeId => {
    const profile = profileStore.profiles.find(p => p.id === likeId);
    return profile?.nickname || profile?.name || 'Unknown';
  });
});

onMounted(async () => {
  if (isAdmin.value && profileStore.profiles.length === 0) {
    // cmn admin yang boleh fetch semua profile
    await profileStore.fetchProfiles();
  }

  const fetchedPost = await postStore.getPostById(postId);
  if (!fetchedPost) {
    router.replace('/posts');
    return;
  }

  const profile = await profileStore.getProfileById(fetchedPost.userProfileId);
  userName.value = profile?.name ?? 'Unknown User';
});
</script>

<template>
  <main
    class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto"
  >
    <div
      v-if="post"
      class="mx-auto w-full max-w-3xl flex flex-col gap-4 bg-white drop-shadow-xl p-6 md:p-8 rounded-2xl divide-y"
    >
      <div class="flex flex-col gap-4">
        <img
          :src="post.imageUrl"
          :alt="post.caption"
          class="rounded-lg w-full object-cover"
        />
        <h1 class="text-pink-600 font-bold text-xl">
          {{ userName }}
        </h1>
        <p class="text-gray-700">{{ post.caption }}</p>
        <p class="text-sm text-gray-500">
          {{ formatDate(post.createdAt) }}
        </p>
        
        <p class="text-sm font-medium text-gray-800">
          Likes: {{ post.likes?.length || 0 }}
          <span v-if="likeNames.length > 0">
            ({{ likeNames.join(', ') }})
          </span>
        </p>
      </div>

      <div class="flex gap-4 pt-6">
        <VButton
          @click="router.back()"
          class="bg-slate-600 hover:bg-slate-800 text-white"
        >
          Kembali
        </VButton>
        <RouterLink :to="`/posts/${post.id}/edit`" class="w-full">
          <VButton
            class="bg-yellow-500 hover:bg-yellow-700 text-white w-full"
          >
            Edit
          </VButton>
        </RouterLink>

        <VDeletePostButton :postId="post.id" redirectTo="/posts" />
        <VLikeButton :post="post" />
      </div>
    </div>
  </main>
</template>