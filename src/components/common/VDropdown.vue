<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  options: string[],
  modelValue: string
}>()

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)

const selectOption = (option: string) => {
  emit('update:modelValue', option)
  isOpen.value = false
}
</script>

<template>
  <div class="relative inline-block text-left">
    <button 
      type="button"
      @click="isOpen = !isOpen" 
      class="flex items-center justify-between gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg w-40 hover:bg-gray-300"
    >
      <span>{{ modelValue }}</span>
      <span>
        <span v-if="isOpen">▲</span>
        <span v-else>▼</span>
      </span>
    </button>

    <div 
      v-if="isOpen" 
      class="absolute mt-2 w-40 bg-white shadow-lg rounded-lg z-10"
    >
      <ul>
        <li v-for="option in options" :key="option">
          <button
            type="button"
            class="w-full text-left px-4 py-2 hover:bg-gray-100"
            @click="selectOption(option)"
          >
            {{ option }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
