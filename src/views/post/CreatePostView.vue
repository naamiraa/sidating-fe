<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import VPostForm from '@/components/post/VPostForm.vue'
import type { PostRequest } from '@/interfaces/post.interface'
import { usePostStore } from '@/stores/post/post.store'
import { useUserProfileStore } from '@/stores/profile/profile.store' // 🔥 pakai store

const router = useRouter()
const postStore = usePostStore()
const userProfileStore = useUserProfileStore()

// form model
const postModel = reactive<PostRequest>({
  userProfileId: '',
  imageUrl: '',
  caption: ''
})

// ambil data profile pas halaman dimuat
onMounted(async () => {
  await userProfileStore.fetchProfiles()
})

const addPost = async (bodyRequest: PostRequest) => {
  const createdPost = await postStore.createPost(bodyRequest)
  if (createdPost) {
    router.push('/posts')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <h1 class="text-pink-600 font-bold text-xl">Tambah Post</h1>

     <VPostForm
        :postModel="postModel"
        :action="addPost"
        :profiles="userProfileStore.profiles"
      />
    </div>
  </main>
</template>
