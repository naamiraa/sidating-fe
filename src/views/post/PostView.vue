<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import VPostCard from '@/components/post/VPostCard.vue';
import VPostFilterDropdown from '@/components/post/VPostFilterDropdown.vue';
import { usePostStore } from '@/stores/post/post.store';
import type { Post } from '@/interfaces/post.interface';
import { useAuthStore } from '@/stores/auth/auth.store';

const router = useRouter();
const postStore = usePostStore();
const authStore = useAuthStore();

const isAdmin = computed(() => authStore.user?.roleName === 'Admin');
const currentUserId = computed(() => authStore.user?.id);

const selectedUserId = ref('');
const sortOrder = ref('Descending');

onMounted(async () => {
  await postStore.fetchPosts();
});

const handleDeleted = (id: string) => {
  postStore.posts = postStore.posts.filter(p => p.id !== id);
};

const filteredPosts = computed(() => {
  let result = [...postStore.posts];

  if (isAdmin.value) {
    if (selectedUserId.value) {
      result = result.filter(p => p.userProfileId === selectedUserId.value);
    }
  } else {
    result = result.filter(p => p.userProfileId === currentUserId.value);
  }

  result.sort((a, b) => {
    const aDate = new Date(a.createdAt).getTime();
    const bDate = new Date(b.createdAt).getTime();
    return sortOrder.value === 'Ascending' ? aDate - bDate : bDate - aDate;
  });

  return result;
});
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="max-w-5xl mx-auto">
      <div class="flex justify-between items-center mb-6">
      <VPostFilterDropdown
        v-if="isAdmin"
        v-model:selectedUserId="selectedUserId"
        v-model:sortOrder="sortOrder"
      />

       <VPostFilterDropdown
        v-else
        v-model:sortOrder="sortOrder"
      />

      <button
        @click="router.push('/posts/add')"
        class="px-4 py-2 bg-pink-600 text-white rounded-lg"
      >
        Buat Post Baru
      </button>
    </div>


      <div v-if="filteredPosts.length === 0" class="text-center text-gray-500 py-20">
        Belum ada post
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <VPostCard
          v-for="post in filteredPosts"
          :key="post.id"
          :post="post"
          @deleted="handleDeleted"
        />
      </div>
    </div>
  </main>
</template>
