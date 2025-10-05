<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { postService } from '@/services/post.service'
import VPostForm from '@/components/post/VPostForm.vue'
import { profileService } from '@/services/profile.service'
import type { PostRequest } from '@/interfaces/post.interface'
import type { UserProfile } from '@/interfaces/profile.interface'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()

const id = route.params.id as string
const existing = postService.getPost(id)

if (!existing) router.replace('/posts')

const profiles: UserProfile[] = profileService.getAllProfiles()

const postModel = reactive<PostRequest>({
  userId: existing?.userId || '',
  imageUrl: existing?.imageUrl || '',
  caption: existing?.caption || ''
})

const updatePost = async (bodyRequest: PostRequest) => {
  if (postService.updatePost(id, bodyRequest)) {
    toast.success('Post updated successfully')
  } else {
    toast.error('Failed to update post')
  }
  router.push('/posts')
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Edit Post</h1>
      <VPostForm :postModel="postModel" :action="updatePost" :profiles="profiles" />
    </div>
  </main>
</template>
