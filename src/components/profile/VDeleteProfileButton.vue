<script setup lang="ts">
import VButton from '../common/VButton.vue'
import { profileService } from '@/services/profile.service'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import { toast } from 'vue-sonner'

const emit = defineEmits(['deleted'])
const userProfileStore = useUserProfileStore()


const { profileId } = defineProps({
  profileId: {
    type: String,
    required: true,
  },
})

const deleteProfile = async () => {
  try {
    await userProfileStore.deleteProfile(profileId)
    toast.success('Profil berhasil dihapus')
    emit('deleted', profileId)
  } catch (error) {
    toast.error('Gagal menghapus profil')
    console.error(error)
  }
}
</script>

<template>
  <VButton @click="deleteProfile" class="del-button">
    Hapus
  </VButton>
</template>

<style scoped>
@reference "@/assets/main.css";

.del-button {
  @apply bg-rose-600 hover:bg-rose-800 text-white font-semibold py-1 px-3 rounded-lg;
}
</style>
