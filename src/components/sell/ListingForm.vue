<script setup>
import { ref, computed } from 'vue';
import { ListingService } from '../../services/ListingService';

// Child Components
import VehicleSearch from '../search/VehicleSearch.vue';
import VehicleSpecsDisplay from './VehicleSpecsDisplay.vue';
import PricingDetails from './PricingDetails.vue';
import MediaUpload from './MediaUpload.vue';
import ListingPreview from './ListingPreview.vue';

const props = defineProps({
  regionData: { type: Object, required: true }
});

// Wizard State
const step = ref(1);
const isSubmitting = ref(false);

// CENTRAL SOURCE OF TRUTH
const listing = ref({
  title: '',
  price: null,
  currency: props.regionData.currency || 'CAD',
  regionId: props.regionData.id,
  vehicle: null,
  mileage: null,
  description: '',
  condition: 'Good',
  images: [],     
  documents: {
    uvip: null,
    history: null
  }
});

/**
 * Final Submission
 */
const handlePublish = async () => {
  if (!listing.value.price || listing.value.images.length === 0) {
    alert("Please ensure price and photos are added before publishing.");
    return;
  }

  isSubmitting.value = true;
  try {
    await ListingService.publish(listing.value);
    alert(`Success! Your ${listing.value.vehicle.make} is now live in ${props.regionData.name}.`);
    // Redirect logic: router.push('/dashboard')
  } catch (err) {
    console.error("Publishing Error:", err);
    alert(`Upload failed: ${err.message}`);
  } finally {
    isSubmitting.value = false;
  }
};

const handleCancel = () => {
  if (confirm("Are you sure? All progress will be lost.")) {
    // Reset or Redirect logic
    window.location.reload();
  }
};
</script>

<template>
  <div class="wizard-layout">
    <div class="form-side" :class="{ 'hidden-on-mobile': step === 5 }">
      <nav class="step-indicator">
        <div 
          v-for="i in 4" 
          :key="i" 
          class="dot" 
          :class="{ active: step === i, completed: step > i }"
        ></div>
      </nav>

      <Transition name="glide" mode="out-in">
        <section v-if="step === 1" key="step1">
          <header class="step-header">
            <h1>Identify your vehicle</h1>
            <p>Local insights for {{ regionData.name }} start with your VIN.</p>
          </header>
          <VehicleSearch 
            v-model="listing.vehicle" 
            :regionData="props.regionData" 
            @next="step = 2"
          />
        </section>

        <VehicleSpecsDisplay 
          v-else-if="step === 2"
          key="step2"
          v-model:title="listing.title"
          :vehicle="listing.vehicle"
          @back="step = 1"
          @next="step = 3"
        />

        <PricingDetails 
          v-else-if="step === 3"
          key="step3"
          v-model="listing"
          @back="step = 2"
          @next="step = 4"
        />

        <MediaUpload 
          v-else-if="step === 4"
          key="step4"
          v-model:images="listing.images"
          v-model:documents="listing.documents"
          @back="step = 3"
          @next="step = 5"
        />
      </Transition>
    </div>

    <aside class="preview-side" :class="{ 'show-mobile': step === 5 }">
      <ListingPreview 
        :listing="listing" 
        :isSubmitting="isSubmitting"
        @publish="handlePublish"
        @cancel="handleCancel"
        @back="step = 4" 
      />
    </aside>
  </div>
</template>

<style scoped>
.wizard-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 3rem;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Desktop Grid Logic */
@media (min-width: 1024px) {
  .wizard-layout {
    grid-template-columns: 1.4fr 1fr;
    padding: 4rem 2rem;
  }
  
  .preview-side {
    display: block !important; /* Always show on desktop */
  }
}

/* Mobile Responsiveness */
@media (max-width: 1023px) {
  .preview-side {
    display: none; /* Hidden by default on mobile */
  }
  
  .preview-side.show-mobile {
    display: block; /* Show only on step 5 */
  }

  .hidden-on-mobile {
    display: none; /* Hide form steps on mobile when preview is shown */
  }
}

/* Form Styling */
.step-indicator {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 3rem;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #e2e8f0;
  transition: all 0.4s ease;
}

.dot.active {
  background: #000;
  transform: scale(1.2);
}

.dot.completed {
  background: #10b981;
}

.step-header {
  text-align: center;
  margin-bottom: 3rem;
}

.step-header h1 {
  font-size: 2.25rem;
  font-weight: 900;
  margin-bottom: 0.5rem;
}

/* Animations */
.glide-enter-active, .glide-leave-active {
  transition: all 0.4s ease;
}
.glide-enter-from { opacity: 0; transform: translateX(20px); }
.glide-leave-to { opacity: 0; transform: translateX(-20px); }
</style>