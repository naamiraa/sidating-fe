<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { postService } from '@/services/post.service';
import { profileService } from '@/services/profile.service';
import VButton from '@/components/common/VButton.vue';
import VDeletePostButton from '@/components/post/VDeletePostButton.vue';
import VLikeButton from '@/components/post/VLikeButton.vue'
import type { Post } from '@/interfaces/post.interface';

const route = useRoute();
const router = useRouter();

const { id: postId } = route.params as { id: string };

const post = ref<Post | undefined>(undefined);

const getPost = () => {
  const fresh = postService.getPost(postId);
  if (fresh) {
    post.value = { ...fresh };
  }
};

onMounted(() => {
  getPost();
  if (!post.value) {
    router.replace('/posts');
  }
});

// Ambil nama user dari profileService
const userName = computed(() => {
  if (!post.value) return 'Unknown User';
  const profile = profileService.getProfile(post.value.userId);
  return profile ? profile.name : 'Unknown User';
});

const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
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
        Likes: {{ post.likes.length }}
        <span v-if="post.likes.length > 0">
            ({{ post.likes.join(', ') }})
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
        <RouterLink :to="`/posts/${postId}/edit`" class="w-full">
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
