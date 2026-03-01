<script setup>
import { computed,onMounted } from 'vue';

const props = defineProps({
  vehicle: { type: Object, required: true },
  title: { type: String, default: '' }
});
onMounted(() => {

 if (!props.title) {
    const generatedTitle = `${props.vehicle.year} ${props.vehicle.make} ${props.vehicle.model} ${props.vehicle.trim} ${props.vehicle.drive_type}`;
    
    // This tells the parent: "Please update the 'title' variable to this value"
    emit('update:title', generatedTitle);
  }
});

// Added 'next' to emits to match your Wizard's navigation flow
const emit = defineEmits(['back', 'next', 'update:title']);

// Local logic for display items
const displaySpecs = computed(() => [
  { label: 'Year', value: props.vehicle.year },
  { label: 'Make', value: props.vehicle.make },
  { label: 'Model', value: props.vehicle.model },
  { label: 'Trim', value: props.vehicle.trim },
  { label: 'Engine', value: props.vehicle.engine_type },
  { label: 'Drive', value: props.vehicle.drive_type },
  { label: 'City MPG', value: props.vehicle.city_mpg ? `${props.vehicle.city_mpg} MPG` : 'N/A' },
  { label: 'Orig. MSRP', value: props.vehicle.combined_msrp ? `$${props.vehicle.combined_msrp.toLocaleString()}` : 'N/A' },
]);

const features = computed(() => {
  const v = props.vehicle;
  const list = [];
  if (v.has_apple_carplay) list.push({ icon: '📱', label: 'CarPlay' });
  if (v.has_360_camera) list.push({ icon: '🎥', label: '360° Cam' });
  if (v.has_adaptive_cruise) list.push({ icon: '🛣️', label: 'Adaptive Cruise' });
  if (v.has_leather_seats) list.push({ icon: '🛋️', label: 'Leather' });
  if (v.has_sunroof) list.push({ icon: '☀️', label: 'Sunroof' });
  if (v.has_blind_spot_monitor) list.push({ icon: '👁️', label: 'Blind Spot' });
  return list;
});
</script>

<template>
  <div class="step-wrapper">
    <header class="step-header-compact">
      <span class="badge">Build Verified</span>
      <h2>Review Specifications</h2>
    </header>

    <div class="feature-ribbon">
      <div v-for="f in features" :key="f.label" class="feature-tag">
        <span class="feature-icon">{{ f.icon }}</span>
        <span class="feature-text">{{ f.label }}</span>
      </div>
    </div>

    <div class="listing-grid">
      <div class="input-card span-2">
        <label class="input-label">Generated Listing Title</label>
        <input 
          :value="title" 
          @input="$emit('update:title', $event.target.value)" 
          class="title-input" 
          placeholder="e.g. 2022 Tesla Model 3 Long Range"
        />
      </div>

      <div v-for="spec in displaySpecs" :key="spec.label" class="spec-card">
        <label class="spec-label">{{ spec.label }}</label>
        <div class="spec-value">{{ spec.value || 'N/A' }}</div>
      </div>

      <div class="input-card span-2">
        <label class="input-label">Technical Summary</label>
        <div class="summary-box">
          <p>
            This <strong>{{ vehicle.year }} {{ vehicle.make }}</strong> features a 
            <strong>{{ vehicle.engine_type }}</strong> engine with a 
            <strong>{{ vehicle.drive_type }}</strong> drivetrain.
          </p>
          <div class="raw-data-indicator">RAW DATA: {{ vehicle.vin }} VERIFIED</div>
        </div>
      </div>
    </div>

    <div class="action-footer">
      <button @click="$emit('back')" class="btn-secondary">← Change Vehicle</button>
      <button @click="$emit('next')" class="btn-primary">Continue to Pricing →</button>
    </div>
  </div>
</template>

<style scoped>
/* Scoped styles remain unchanged as they were already excellent */
.step-header-compact { margin-bottom: 2rem; }
.badge { background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 99px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }

.feature-ribbon {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 2rem;
}
.feature-tag {
  background: white;
  border: 1px solid #e2e8f0;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.02);
}
.feature-icon { font-size: 1.2rem; }
.feature-text { font-size: 0.8rem; font-weight: 600; color: #475569; }

.listing-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.span-2 { grid-column: span 2; }

.input-card, .spec-card {
  background: white;
  padding: 1.25rem;
  border-radius: 16px;
  border: 1px solid #f1f5f9;
}

.spec-card { background: #f8fafc; }

.input-label, .spec-label {
  font-size: 0.65rem;
  font-weight: 800;
  color: #94a3b8;
  text-transform: uppercase;
  display: block;
  margin-bottom: 4px;
}

.title-input {
  width: 100%;
  font-size: 1.4rem;
  font-weight: 800;
  border: none;
  outline: none;
  color: #1e293b;
  background: transparent;
}

.spec-value { font-weight: 700; font-size: 1rem; color: #334155; }

.summary-box {
  background: #f1f5f9;
  padding: 1rem;
  border-radius: 12px;
  color: #475569;
  font-size: 0.9rem;
  line-height: 1.5;
}

.raw-data-indicator {
  margin-top: 10px;
  font-family: monospace;
  font-size: 0.7rem;
  color: #94a3b8;
}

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
  transition: transform 0.2s;
}
.btn-primary:hover { transform: translateY(-2px); }
.btn-secondary { background: none; border: none; color: #64748b; font-weight: 600; cursor: pointer; }
</style>