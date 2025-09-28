<script setup lang="ts">
import VDropdown from '../common/VDropdown.vue';
import VInput from '../common/VInput.vue';
import VTextArea from '../common/VTextArea.vue';
import VButton from '../common/VButton.vue';
import { type PropType, toRefs, watch, computed } from 'vue';
import type { PostRequest } from '@/interfaces/post.interface';
import { postService } from '@/services/post.service';

const props = defineProps({
  action: {
    type: Function as PropType<(data: PostRequest) => Promise<void>>,
    required: true
  },
  postModel: {
    type: Object as PropType<PostRequest>,
    required: true
  }
});

const model = toRefs(props).postModel;
const emit = defineEmits(['update:modelValue']);

watch(
  () => model,
  (newValue) => {
    emit('update:modelValue', newValue);
  },
  { deep: true }
);

const users = computed(() => {
  const allUsers = postService.getAllPosts().map(p => p.userId);
  return [...new Set(allUsers)];
});

const handleSubmit = async () => await props.action(model.value);
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">
    <div class="flex flex-col">
      <label class="block text-sm font-medium text-gray-700 mb-1">User ID</label>
      <VDropdown 
        :options="users" 
        v-model="model.userId" 
      />
    </div>

    <VInput v-model="model.imageUrl" id="imageUrl" name="imageUrl" label="Image URL" />
    <VTextArea v-model="model.caption" id="caption" name="caption" label="Caption" />

    <div class="flex justify-end gap-2 pt-4">
      <VButton type="submit" class="bg-pink-600 hover:bg-pink-800 text-white">
        Simpan
      </VButton>
    </div>
  </form>
</template>
