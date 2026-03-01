<script setup>
import { computed } from 'vue';

const props = defineProps({
  // The entire listing object from the Wizard
  modelValue: { type: Object, required: true } 
});

const emit = defineEmits(['back', 'next', 'update:modelValue']);

const conditions = ['Excellent', 'Good', 'Fair', 'Poor'];

// Helper to update specific fields in the parent listing object
const updateField = (field, value) => {
  emit('update:modelValue', {
    ...props.modelValue,
    [field]: value
  });
};

// UI Logic: Calculate "Depreciation" for the user's ego
const priceOffset = computed(() => {
  const msrp = props.modelValue.vehicle?.combined_msrp;
  const currentPrice = props.modelValue.price;
  if (!msrp || !currentPrice) return null;
  const savings = msrp - currentPrice;
  return Math.round((savings / msrp) * 100);
});
</script>

<template>
  <section class="step-wrapper">
    <header class="step-header-compact">
      <span class="badge">Step 3 of 5</span>
      <h2>Price & Condition</h2>
      <p>Tell us how much life is left in this {{ modelValue.vehicle?.model }}.</p>
    </header>

    <div class="value-grid">
      <div class="input-card">
        <label class="input-label">Current Mileage (KM)</label>
        <div class="input-with-unit">
          <input 
            type="number" 
            :value="modelValue.mileage" 
            @input="updateField('mileage', Number($event.target.value))"
            placeholder="e.g. 85000" 
            class="main-input" 
          />
          <span class="unit-tag">KM</span>
        </div>
      </div>

      <div class="input-card">
        <label class="input-label">Overall Condition</label>
        <div class="condition-chips">
          <button 
            v-for="c in conditions" :key="c"
            @click="updateField('condition', c)"
            :class="['chip', { active: modelValue.condition === c }]"
          >
            {{ c }}
          </button>
        </div>
      </div>

      <div class="input-card span-2 highlight-card">
        <div class="price-header">
          <label class="input-label">Your Listing Price</label>
          <div v-if="modelValue.vehicle?.combined_msrp" class="msrp-tag">
            Original MSRP: ${{ modelValue.vehicle.combined_msrp.toLocaleString() }}
          </div>
        </div>
        
        <div class="price-input-wrapper">
          <span class="currency-symbol">$</span>
          <input 
            type="number" 
            :value="modelValue.price" 
            @input="updateField('price', Number($event.target.value))"
            placeholder="0.00" 
            class="price-input" 
          />
        </div>

        <p v-if="priceOffset > 0" class="savings-note">
          ✨ You're listing this at <strong>{{ priceOffset }}% off</strong> the original sticker price.
        </p>
      </div>

      <div class="input-card span-2">
        <label class="input-label">The Story (Description)</label>
        <textarea 
          :value="modelValue.description" 
          @input="updateField('description', $event.target.value)"
          placeholder="Invite buyers to learn about your car. Mention maintenance, why you're selling, or any recent Newmarket service history..."
          class="description-area"
        ></textarea>
        <div class="helper-text">Be honest. Transparency builds trust.</div>
      </div>
    </div>

    <div class="action-footer">
      <button @click="$emit('back')" class="btn-secondary">← Back to Specs</button>
      <button 
        @click="$emit('next')" 
        class="btn-primary"
        :disabled="!modelValue.price || !modelValue.mileage"
      >
        Continue to Media →
      </button>
    </div>
  </section>
</template>

<style scoped>
/* Grid Logic */
.value-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
.span-2 { grid-column: span 2; }

.input-card {
  background: white;
  padding: 1.5rem;
  border-radius: 20px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

.highlight-card { border: 2px solid #e2e8f0; background: #fdfdfd; }

.input-with-unit { position: relative; display: flex; align-items: center; }
.main-input { 
  width: 100%; font-size: 1.5rem; font-weight: 700; border: none; outline: none; background: transparent;
}
.unit-tag { font-weight: 800; color: #94a3b8; }

/* Condition Chips */
.condition-chips { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
.chip {
  flex: 1; padding: 0.6rem; border-radius: 10px; border: 1px solid #e2e8f0;
  background: white; font-weight: 600; cursor: pointer; font-size: 0.8rem;
  transition: all 0.2s ease;
}
.chip.active { background: #000; color: white; border-color: #000; }

/* Pricing */
.price-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.msrp-tag { font-size: 0.7rem; color: #94a3b8; font-family: monospace; }
.price-input-wrapper { display: flex; align-items: center; gap: 0.5rem; }
.currency-symbol { font-size: 2rem; font-weight: 800; color: #1e293b; }
.price-input { width: 100%; font-size: 2.5rem; font-weight: 900; border: none; outline: none; background: transparent; }

.description-area {
  width: 100%; height: 120px; border: 1px solid #f1f5f9; border-radius: 12px;
  padding: 1rem; margin-top: 0.5rem; font-family: inherit; resize: none;
  outline-color: var(--color-brand);
}

.helper-text { font-size: 0.75rem; color: #94a3b8; margin-top: 0.5rem; }
.savings-note { margin-top: 1rem; font-size: 0.85rem; color: #059669; }

.action-footer {
  margin-top: 3rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-primary {
  background: #000;
  color: #fff;
  padding: 1rem 2rem;
  border-radius: 12px;
  font-weight: 700;
  border: none;
  cursor: pointer;
}
.btn-primary:disabled { opacity: 0.3; cursor: not-allowed; }
.btn-secondary { background: none; border: none; color: #64748b; font-weight: 600; cursor: pointer; }
</style>