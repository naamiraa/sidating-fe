<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { postService } from '@/services/post.service'
import VPostForm from '@/components/post/VPostForm.vue'
import { profileService } from '@/services/profile.service'
import type { PostRequest } from '@/interfaces/post.interface'
import type { UserProfile } from '@/interfaces/profile.interface'
import { toast } from 'vue-sonner'

const router = useRouter()
const profiles: UserProfile[] = profileService.getAllProfiles()

const postModel = reactive<PostRequest>({
  userId: "",
  imageUrl: "",
  caption: ""
})

const addPost = async (bodyRequest: PostRequest) => {
  try {
    postService.createPost(bodyRequest)
    toast.success('Post created successfully')
    router.push('/posts')
  } catch (err) {
    toast.error('Failed to create post')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Tambah Post</h1>

      <VPostForm :postModel="postModel" :action="addPost" :profiles="profiles" />
    </div>
  </main>
</template>
