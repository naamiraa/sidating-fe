<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import VPostCard from '@/components/post/VPostCard.vue'
import VPostFilterDropdown from '@/components/post/VPostFilterDropdown.vue'
import { useRouter } from 'vue-router'
import type { Post } from '@/interfaces/post.interface'
import { postService } from '@/services/post.service'

const router = useRouter()
const posts = ref<Post[]>([])
const selectedUser = ref("Semua")
const sortOrder = ref("Descending")

const getPosts = async () => {
  posts.value = await postService.getAllPosts()
}

onMounted(() => {
  getPosts()
})

// handler delete
const handleDeleted = (id: string) => {
  posts.value = posts.value.filter((p: Post) => p.id !== id)
}

// ambil semua nama user buat dropdown filter
const users = computed(() => {
  const allUsers = posts.value.map(p => p.userId)
  return [...new Set(allUsers)]
})

const filteredPosts = computed(() => {
  let result = [...posts.value]

  // filter by user
  if (selectedUser.value !== "Semua") {
    result = result.filter(p => p.userId === selectedUser.value)
  }

  // sort by tanggal (createdAt)
  result.sort((a, b) => {
    const aDate = new Date(a.createdAt).getTime()
    const bDate = new Date(b.createdAt).getTime()
    if (sortOrder.value === "Ascending") {
      return aDate - bDate
    } else {
      return bDate - aDate
    }
  })

  return result
})
</script>

<template>
  <main class="w-full min-h-screen bg-pink-50 pt-24 py-10 px-4">
    <div class="max-w-5xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <VPostFilterDropdown
          v-model:selectedUser="selectedUser"
          v-model:sortOrder="sortOrder"
          :users="users"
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
