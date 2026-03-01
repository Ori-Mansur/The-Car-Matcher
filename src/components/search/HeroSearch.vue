<template>
  <div class="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-2 flex items-center gap-2">
    <input 
      v-model="query"
      class="flex-1 px-6 py-4 rounded-xl text-lg outline-none"
      placeholder="Search 'SUV under $30k' or paste an AutoTrader link..."
      @keyup.enter="handleSearch"
    />
    
    <button 
      @click="handleSearch"
      class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all"
    >
      {{ isLink ? 'Analyze' : 'Find My Car' }}
    </button>
  </div>
  
  <p v-if="isLink" class="mt-3 text-sm text-blue-500 font-medium animate-pulse">
    ✨ Link detected! We'll find the hidden fees for you.
  </p>
</template>

<script setup>
import { ref, computed } from 'vue';

const query = ref('');

// Logic to detect if it's a link or a search query
const isLink = computed(() => {
  return query.value.includes('autotrader.ca') || query.value.includes('kijiji.ca');
});

const handleSearch = () => {
  if (isLink.value) {
    console.log("Analyzing link:", query.value);
    // Move to Analysis Page
  } else {
    console.log("Searching for:", query.value);
    // Move to Search Results
  }
};
</script>