<script setup lang="ts">
import { postService } from '@/services/post.service'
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

const handleDelete = () => {
  const success = postService.deletePost(props.postId)
  if (success) {
    toast.success('Post deleted successfully')
    if (props.redirectTo) {
      router.push(props.redirectTo)
    } else {
      emit('deleted', props.postId) 
    }
  } else {
    toast.error('Failed to delete post')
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

<style scoped></style>
