<template>
  <div class="search-container">
    <div class="search-outer-ring">
      <div class="search-inner-card">
        
        <div class="input-group">
          <label class="input-micro-label">
            {{ regionData.isPlateMode ? 'Plate Number' : 'Vehicle VIN' }}
          </label>
          <input 
            v-model="query"
            :placeholder="regionData.isPlateMode ? 'e.g. BXXX 123' : 'Enter 17-digit VIN...'"
            class="vin-input"
            @keyup.enter="handleSearch"
          />
        </div>

        <button 
          @click="handleSearch"
          :disabled="isLoading || !query"
          class="analyze-btn"
        >
          <span v-if="!isLoading">Analyze</span>
          <span v-else class="loading-dots">
            <span class="dot">.</span><span class="dot">.</span><span class="dot">.</span>
          </span>
        </button>
      </div>
    </div>

    <div v-if="regionData.id === 'on-ca'" class="mode-toggle-area">
      <button 
        @click="$emit('toggleMode')"
        class="toggle-btn"
      >
        {{ regionData.isPlateMode ? 'Switch to VIN Search' : 'Switch to Plate Search' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { lookupVehicle } from '../../services/VehicleService';

const props = defineProps({
  regionData: { type: Object, required: true },
  modelValue: { type: Object, default: null } // The vehicle object in the Wizard
});

// update:modelValue is what makes v-model work
const emit = defineEmits(['update:modelValue', 'toggleMode', 'next']);

const query = ref('');
const isLoading = ref(false);

const handleSearch = async () => {
  if (!query.value) return;
  isLoading.value = true;
  
  try {
    const result = await lookupVehicle(props.regionData.id, query.value);
    
    // 1. Update the parent's listing.vehicle
    emit('update:modelValue', result.vehicle);
    
    // 2. We can also emit the title separately if needed, 
    // but usually, Step 2 handles title refinement.
    
    // 3. Move the Wizard to Step 2
    emit('next'); 
    
  } catch (e) {
    console.error(e);
    alert("Verification failed. Please check your connection or VIN.");
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* CSS remains exactly as you provided - it's already beautiful */
.search-container {
  width: 100%;
  max-width: 48rem;
  margin: 0 auto;
}

.search-outer-ring {
  position: relative;
  padding: 6px;
  background: linear-gradient(to top right, #e2e8f0, #ffffff, #e2e8f0);
  border-radius: 2.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
  transition: all 0.5s ease;
}

.search-outer-ring:hover {
  box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.1);
}

.search-inner-card {
  background: white;
  padding: 1.5rem;
  border-radius: 2.2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

@media (min-width: 768px) {
  .search-inner-card {
    flex-direction: row;
    padding: 1.5rem 2rem;
  }
}

.input-group {
  flex: 1;
  width: 100%;
}

.input-micro-label {
  padding: 0 1rem;
  font-size: 10px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: #94a3b8;
  margin-bottom: 0.5rem;
  display: block;
}

.vin-input {
  width: 100%;
  padding: 0.5rem 1rem;
  font-size: 1.5rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 700;
  color: #1e293b;
  background: transparent;
  border: none;
  text-transform: uppercase;
  outline: none;
}

.vin-input::placeholder {
  color: #e2e8f0;
}

.analyze-btn {
  width: 100%;
  padding: 1.25rem 2.5rem;
  background: #0f172a;
  color: white;
  border-radius: 1.8rem;
  font-weight: 900;
  font-size: 1.125rem;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

@media (min-width: 768px) {
  .analyze-btn {
    width: auto;
  }
}

.analyze-btn:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.analyze-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-dots {
  display: flex;
  gap: 0.25rem;
}

.dot {
  animation: bounce 1s infinite;
}
.dot:nth-child(2) { animation-delay: 0.1s; }
.dot:nth-child(3) { animation-delay: 0.2s; }

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

.mode-toggle-area {
  margin-top: 1rem;
  display: flex;
  justify-content: center;
}

.toggle-btn {
  font-size: 0.75rem;
  font-weight: 700;
  color: #94a3b8;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.toggle-btn:hover {
  color: #2563eb;
}
</style>