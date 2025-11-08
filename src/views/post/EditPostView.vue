<script setup lang="ts">
import { reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import VPostForm from '@/components/post/VPostForm.vue';
import type { PostRequest } from '@/interfaces/post.interface';
import { usePostStore } from '@/stores/post/post.store';
import { useUserProfileStore } from '@/stores/profile/profile.store';
import { useAuthStore } from '@/stores/auth/auth.store';
import { toast } from 'vue-sonner';

const route = useRoute();
const router = useRouter();
const postStore = usePostStore();
const userProfileStore = useUserProfileStore();
const authStore = useAuthStore();

const id = route.params.id as string;

const isAdmin = computed(() => authStore.user?.roleName === 'Admin');
const currentUserId = computed(() => authStore.user?.id);

const postModel = reactive<PostRequest>({
  imageUrl: '',
  caption: '',
});

onMounted(async () => {
  if (isAdmin.value) {
    await userProfileStore.fetchProfiles();
  }

  const existing = await postStore.getPostById(id);
  if (!existing) {
    router.replace('/posts');
    return;
  }

  const isOwner = existing.userProfileId === currentUserId.value;
  if (!isAdmin.value && !isOwner) {
    toast.error("You are not authorized to edit this post.");
    router.replace('/posts');
    return;
  }

  postModel.imageUrl = existing.imageUrl || '';
  postModel.caption = existing.caption || '';
});

const updatePost = async (bodyRequest: PostRequest) => {
  const result = await postStore.updatePost({
    ...bodyRequest,
    id, 
  });

  if (result) {
    await postStore.fetchPosts(); 
    router.push('/posts');
  }
};
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Edit Post</h1>

      <VPostForm
        :postModel="postModel"
        :action="updatePost"
        :profiles="isAdmin ? userProfileStore.profiles : undefined"
      />
    </div>
  </main>
</template>
