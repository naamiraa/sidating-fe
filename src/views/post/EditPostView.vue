<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import VPostForm from '@/components/post/VPostForm.vue'
import type { PostRequest } from '@/interfaces/post.interface'
import { usePostStore } from '@/stores/post/post.store'
import { useUserProfileStore } from '@/stores/profile/profile.store'

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()
const userProfileStore = useUserProfileStore()

const id = route.params.id as string

const postModel = reactive<PostRequest>({
  userProfileId: '',
  imageUrl: '',
  caption: '',
})

onMounted(async () => {
  await userProfileStore.fetchProfiles()

  // ambil post berdasarkan ID
  const existing = await postStore.getPostById(id)
  if (!existing) {
    router.replace('/posts')
    return
  }

  // isi field form dengan data existing
  postModel.userProfileId = existing.userProfileId || ''
  postModel.imageUrl = existing.imageUrl || ''
  postModel.caption = existing.caption || ''
})

const updatePost = async (bodyRequest: PostRequest) => {
  const result = await postStore.updatePost({
    ...bodyRequest,
    id,
  })
  if (result) {
    await postStore.fetchPosts() 
    await userProfileStore.fetchProfiles()
    router.push('/posts')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Edit Post</h1>

      <!-- Ambil profiles dari store -->
      <VPostForm
        :postModel="postModel"
        :action="updatePost"
        :profiles="userProfileStore.profiles"
      />
    </div>
  </main>
</template>
