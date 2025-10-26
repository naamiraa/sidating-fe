<script setup lang="ts">
import { usePostStore } from '@/stores/post/post.store'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

const emit = defineEmits<{
  (e: 'deleted', id: string): void
}>()

const props = defineProps<{
  postId: string
  redirectTo?: string
}>()

const router = useRouter()
const postStore = usePostStore() 

const handleDelete = async () => {
  try {
    await postStore.deletePost(props.postId)
    
    // Fetch ulang posts setelah delete
    await postStore.fetchPosts()
    
    toast.success('Post deleted successfully')
    
    if (props.redirectTo) {
      router.push(props.redirectTo)
    } else {
      emit('deleted', props.postId)
    }
  } catch (error) {
    toast.error('Failed to delete post')
    console.error('Delete error:', error)
  }
}
</script>

<template>
  <button
    @click="handleDelete"
    class="px-4 py-2 bg-red-600 hover:bg-red-800 text-white rounded-lg"
  >
    Hapus
  </button>
</template>