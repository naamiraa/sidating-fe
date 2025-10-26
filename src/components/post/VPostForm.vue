<script setup lang="ts">
import { computed } from 'vue'
import type { PostRequest } from '@/interfaces/post.interface'
import type { UserProfile } from '@/interfaces/profile.interface'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VTextarea from '@/components/common/VTextArea.vue'
import VDropdown from '@/components/common/VDropdown.vue'

const props = defineProps<{
  postModel: PostRequest
  action: (bodyRequest: PostRequest) => void
  profiles: UserProfile[]
}>()


const selectedUserName = computed({
  get: () => {
    const user = props.profiles.find(p => p.id === props.postModel.userProfileId)
    return user?.name || ''
  },
  set: (newName: string) => {
    const user = props.profiles.find(p => p.name === newName)
    props.postModel.userProfileId = user ? user.id : ''
  }
})
</script>

<template>
  <form @submit.prevent="props.action(props.postModel)" class="flex flex-col gap-4">
    <label class="flex flex-col">
      User
      <VDropdown 
        :options="props.profiles.map(p => p.name)" 
        v-model="selectedUserName" 
      />
    </label>

    <VInput 
      id="imageUrl" 
      label="Image URL" 
      v-model="props.postModel.imageUrl" 
    />

    <VTextarea 
      id="caption" 
      label="Caption" 
      v-model="props.postModel.caption" 
    />

    <VButton type="submit" class="bg-pink-600 text-white">
      Submit
    </VButton>
  </form>
</template>