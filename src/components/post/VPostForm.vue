<script setup lang="ts">
import type { PostRequest } from '@/interfaces/post.interface';
import type { UserProfile } from '@/interfaces/profile.interface';
import { defineProps, reactive } from 'vue';

const props = defineProps<{
  postModel: PostRequest
  action: (bodyRequest: PostRequest) => void
  profiles: UserProfile[]
}>();

const submitForm = () => {
  if (!props.postModel.userId) {
    alert("Pilih user dulu!")
    return
  }
  props.action(props.postModel)
}
</script>

<template>
  <form @submit.prevent="submitForm" class="flex flex-col gap-4">
    <!-- Dropdown user -->
    <div>
      <label class="block font-semibold mb-1">Pilih User</label>
      <select v-model="props.postModel.userId" class="w-full border rounded p-2">
        <option value="">-- Pilih User --</option>
        <option 
          v-for="profile in props.profiles" 
          :key="profile.id" 
          :value="profile.id"
        >
          {{ profile.name }}
        </option>
      </select>
    </div>

    <!-- Input image URL -->
    <div>
      <label class="block font-semibold mb-1">Image URL</label>
      <input 
        v-model="props.postModel.imageUrl" 
        type="text" 
        placeholder="Masukkan URL gambar"
        class="w-full border rounded p-2"
      />
    </div>

    <!-- Input caption -->
    <div>
      <label class="block font-semibold mb-1">Caption</label>
      <textarea 
        v-model="props.postModel.caption" 
        placeholder="Tulis caption..."
        class="w-full border rounded p-2"
      ></textarea>
    </div>

    <button 
      type="submit" 
      class="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-800"
    >
      Tambah Post
    </button>
  </form>
</template>
