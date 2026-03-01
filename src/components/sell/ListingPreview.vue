<template>
  <section class="preview-sidebar">
    <header class="preview-header">
      <div class="toggle-container">
        <button @click="view = 'buyer'" :class="{ active: view === 'buyer' }">Public View</button>
        <button @click="view = 'data'" :class="{ active: view === 'data' }">Data Summary</button>
      </div>
    </header>

    <div v-if="view === 'buyer'" class="buyer-card">
      <div class="image-gallery">
        <div v-if="listing.images?.length" class="image-container">
            <ImageCarousel :images="listing.images" />
        </div>
        <div v-else class="image-placeholder">
          <div class="placeholder-icon">📸</div>
          <p>Photos appear here</p>
        </div>
      </div>
      <div class="content">
        <div class="meta-top">
          <span class="condition-badge">{{ listing.condition || 'Condition' }}</span>
          <span class="mileage-text">{{ listing.mileage ? listing.mileage.toLocaleString() + ' km' : '--- km' }}</span>
        </div>
        
        <h2 class="title">{{ listing.title || 'Untitled Listing' }}</h2>
        <p class="price">{{ listing.price ? '$' + listing.price.toLocaleString() : '---' }}</p>
        
        <div class="description-preview">
          {{ listing.description || 'No description provided yet...' }}
        </div>

        <div class="badge-row">
          <span class="badge" title="VIN verified via Service Ontario">
            <span class="check">✓</span> Build Verified
          </span>
          <span v-if="listing.documents.history" class="badge green">
            <span class="check">✓</span> History Report
          </span>
        </div>
      </div>
    </div>

    <div v-else class="data-summary">
      <div class="summary-card">
        <h4>Build Specifications</h4>
        <div v-for="(val, key) in listingSummary" :key="key" class="summary-row">
          <span class="label">{{ key }}</span>
          <span class="value">{{ val || '---' }}</span>
        </div>
      </div>
      <div class="privacy-note">
        🔒 Private data (VIN, full documents) is hidden from the public view.
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import ImageCarousel from '../core/ImageCarousel.vue'
const props = defineProps(['listing']);
const view = ref('buyer');

const listingSummary = computed(() => ({
  "Year": props.listing.vehicle?.year,
  "Make": props.listing.vehicle?.make,
  "Model": props.listing.vehicle?.model,
  "Trim": props.listing.vehicle?.trim,
  "Engine": props.listing.vehicle?.engine_type,
  "Mileage": props.listing.mileage ? `${props.listing.mileage} km` : null,
  "UVIP": props.listing.documents.uvip ? "Attached (Encrypted)" : "Missing",
  "History": props.listing.documents.history ? "Verified" : "Pending"
}));
</script>

<style scoped>
.preview-sidebar {
  position: sticky;
  top: 2rem;
}

.toggle-container {
  display: flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 12px;
  margin-bottom: 1.5rem;
}
.toggle-container button {
  flex: 1;
  padding: 6px;
  border-radius: 9px;
  border: none;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}
.toggle-container button.active {
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  color: #2563eb;
}

.buyer-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
}

.image-container { position: relative; }
.main-shot { width: 100%; aspect-ratio: 4/3; object-fit: cover; }
.photo-count {
  position: absolute; bottom: 12px; right: 12px;
  background: rgba(0,0,0,0.6); color: white; padding: 4px 8px;
  border-radius: 6px; font-size: 10px; font-weight: 700;
}

.image-placeholder {
  aspect-ratio: 4/3; background: #f8fafc;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  color: #94a3b8; border-bottom: 1px solid #f1f5f9;
}
.placeholder-icon { font-size: 2rem; margin-bottom: 0.5rem; }

.content { padding: 1.25rem; }
.meta-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.condition-badge { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748b; }
.mileage-text { font-size: 0.85rem; font-weight: 600; color: #475569; }

.title { font-size: 1.25rem; font-weight: 800; margin-bottom: 0.25rem; color: #1e293b; }
.price { font-size: 1.5rem; font-weight: 900; color: #2563eb; margin-bottom: 1rem; }

.description-preview {
  font-size: 0.85rem; color: #64748b; margin-bottom: 1.5rem;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}

.badge-row { display: flex; gap: 0.5rem; }
.badge { 
  font-size: 10px; font-weight: 800; background: #f1f5f9; 
  padding: 6px 10px; border-radius: 6px; display: flex; align-items: center; gap: 4px;
}
.badge.green { background: #f0fdf4; color: #15803d; }
.check { font-weight: 900; }

/* Summary View */
.summary-card { background: #f8fafc; padding: 1rem; border-radius: 12px; }
.summary-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #edf2f7; }
.summary-row:last-child { border: none; }
.label { font-size: 0.75rem; color: #94a3b8; font-weight: 600; }
.value { font-size: 0.75rem; color: #1e293b; font-weight: 700; }
.privacy-note { font-size: 0.875rem; color: #94a3b8; text-align: center; margin-top: 1rem; }
</style>