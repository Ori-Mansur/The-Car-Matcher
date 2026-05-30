<script setup>
import { computed } from 'vue';
import ImageCarousel from '../core/ImageCarousel.vue';

const props = defineProps({
  listing: { type: Object, required: true },
  regionData: { type: Object, required: true },
  isSubmitting: { type: Boolean, default: false },
  publishedId: { type: String, default: null },
});

const emit = defineEmits(['publish', 'back', 'cancel']);

const vehicle = computed(() => props.listing.vehicle || {});

const formattedPrice = computed(() =>
  props.listing.price
    ? new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(props.listing.price)
    : null
);

const specs = computed(() => [
  { label: 'Year',  value: vehicle.value.year },
  { label: 'Make',  value: vehicle.value.make },
  { label: 'Model', value: vehicle.value.model },
  { label: 'Trim',  value: vehicle.value.trim },
  { label: 'Engine', value: vehicle.value.engine_type },
  { label: 'Drive', value: vehicle.value.drive_type },
  { label: 'Fuel',  value: vehicle.value.fuel_type },
  { label: 'Doors', value: vehicle.value.doors },
  { label: 'Seats', value: vehicle.value.seats },
].filter(s => s.value));

const features = computed(() => {
  const v = vehicle.value;
  const list = [];
  if (v.has_apple_carplay)      list.push({ icon: '📱', label: 'CarPlay' });
  if (v.has_360_camera)         list.push({ icon: '🎥', label: '360° Cam' });
  if (v.has_adaptive_cruise)    list.push({ icon: '🛣️', label: 'Adaptive Cruise' });
  if (v.has_leather_seats)      list.push({ icon: '🛋️', label: 'Leather' });
  if (v.has_sunroof)            list.push({ icon: '☀️', label: 'Sunroof' });
  if (v.has_blind_spot_monitor) list.push({ icon: '👁️', label: 'Blind Spot' });
  return list;
});

const checklist = computed(() => {
  const v = vehicle.value;
  const vehicleLabel = (v.year && v.make && v.model) ? `${v.year} ${v.make} ${v.model}` : null;
  const photoCount = props.listing.images?.length ?? 0;
  const hasUvip = !!props.listing.documents?.uvip;
  const hasHistory = !!props.listing.documents?.history;

  return [
    {
      label: 'Vehicle Identified',
      detail: vehicleLabel || 'Not set',
      status: vehicleLabel ? 'ok' : 'error',
    },
    {
      label: 'Price Set',
      detail: formattedPrice.value || 'Not set',
      status: props.listing.price ? 'ok' : 'error',
    },
    {
      label: 'Photos Added',
      detail: `${photoCount} photo${photoCount !== 1 ? 's' : ''}`,
      status: photoCount > 0 ? 'ok' : 'error',
    },
    {
      label: 'UVIP Document',
      detail: hasUvip ? 'Attached' : 'Missing (recommended in ON)',
      status: hasUvip ? 'ok' : 'warn',
    },
    {
      label: 'History Report',
      detail: hasHistory ? 'Verified' : 'Optional',
      status: hasHistory ? 'ok' : 'optional',
    },
  ];
});

const canPublish = computed(() =>
  !!props.listing.price && (props.listing.images?.length ?? 0) > 0
);

const listingTitle = computed(() => props.listing.title || `${vehicle.value.year ?? ''} ${vehicle.value.make ?? ''} ${vehicle.value.model ?? ''}`.trim());
</script>

<template>
  <!-- ── STATE C: SUCCESS ─────────────────────────────────────────────── -->
  <div v-if="publishedId" class="success-wrapper">
    <div class="success-card">
      <div class="checkmark-circle">
        <svg viewBox="0 0 52 52" class="checkmark-svg" fill="none">
          <circle cx="26" cy="26" r="25" fill="#22c55e"/>
          <path d="M14 27l8 8 16-16" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h1 class="success-heading">Your listing is live!</h1>
      <p class="success-sub">Your <strong>{{ listingTitle }}</strong> is now visible to buyers in {{ regionData.name }}.</p>
      <div class="success-actions">
        <a :href="`/listings/${publishedId}`" class="btn-primary">View My Listing →</a>
        <button class="btn-ghost" @click="() => (window.location.href = '/sell')">List Another Car</button>
      </div>
    </div>
  </div>

  <!-- ── STATES A & B: REVIEW / PUBLISHING ───────────────────────────── -->
  <div v-else class="review-layout">

    <!-- LEFT: Buyer Preview -->
    <div class="preview-col">
      <p class="col-label">Buyer Preview</p>
      <div class="buyer-card">
        <div class="carousel-wrap">
          <ImageCarousel :images="listing.images" aspect-ratio="16/9" />
        </div>
        <div class="buyer-content">
          <div class="meta-row">
            <span class="price-tag">{{ formattedPrice ?? '---' }}</span>
            <span class="condition-pill">{{ listing.condition || 'Good' }}</span>
          </div>
          <h2 class="listing-title">{{ listingTitle || 'Untitled Listing' }}</h2>
          <p class="mileage-line">{{ listing.mileage ? listing.mileage.toLocaleString() + ' km' : '--- km' }}</p>

          <div v-if="specs.length" class="specs-grid">
            <div v-for="s in specs" :key="s.label" class="spec-cell">
              <span class="spec-label">{{ s.label }}</span>
              <span class="spec-val">{{ s.value }}</span>
            </div>
          </div>

          <div v-if="features.length" class="features-row">
            <span v-for="f in features" :key="f.label" class="feature-tag">
              {{ f.icon }} {{ f.label }}
            </span>
          </div>

          <p v-if="listing.description" class="description-text">{{ listing.description }}</p>
        </div>
      </div>
    </div>

    <!-- RIGHT: Publish Panel -->
    <div class="panel-col">
      <div class="publish-panel">
        <header class="panel-header">
          <h3 class="panel-title">Ready to go live</h3>
          <p class="panel-region">{{ regionData.name }}</p>
        </header>

        <ul class="checklist">
          <li v-for="item in checklist" :key="item.label" class="check-item">
            <span class="check-icon" :class="item.status">
              <template v-if="item.status === 'ok'">✓</template>
              <template v-else-if="item.status === 'warn'">⚠</template>
              <template v-else-if="item.status === 'error'">✗</template>
              <template v-else>○</template>
            </span>
            <span class="check-body">
              <span class="check-label">{{ item.label }}</span>
              <span class="check-detail" :class="item.status">{{ item.detail }}</span>
            </span>
          </li>
        </ul>

        <p class="trust-note">Price includes 13% HST · Invitation Policy</p>

        <button
          class="btn-publish"
          :disabled="!canPublish || isSubmitting"
          @click="emit('publish')"
        >
          <template v-if="isSubmitting">
            <span class="spinner"></span>
            Uploading photos and publishing...
          </template>
          <template v-else>
            Publish Listing →
          </template>
        </button>

        <div v-if="!isSubmitting" class="panel-links">
          <button class="link-btn" @click="emit('back')">← Back to Media</button>
          <button class="link-btn danger" @click="emit('cancel')">Cancel</button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
/* ── LAYOUT ─────────────────────────────────── */
.review-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

@media (min-width: 1024px) {
  .review-layout {
    grid-template-columns: 3fr 2fr;
    padding: 3rem 2rem;
    align-items: start;
  }
}

/* ── COLUMN LABELS ──────────────────────────── */
.col-label {
  font-size: 0.65rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94a3b8;
  margin-bottom: 0.75rem;
}

/* ── BUYER CARD ─────────────────────────────── */
.buyer-card {
  background: white;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.06);
  overflow: hidden;
}

.carousel-wrap {
  border-radius: 20px 20px 0 0;
  overflow: hidden;
}

.buyer-content { padding: 1.5rem; }

.meta-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.price-tag {
  font-size: 1.75rem;
  font-weight: 900;
  color: #2563eb;
}

.condition-pill {
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  background: #f1f5f9;
  color: #64748b;
  padding: 4px 10px;
  border-radius: 99px;
}

.listing-title {
  font-size: 1.3rem;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.mileage-line {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 1.25rem;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.spec-cell {
  background: #f8fafc;
  border-radius: 10px;
  padding: 0.6rem 0.75rem;
}

.spec-label {
  display: block;
  font-size: 0.6rem;
  font-weight: 800;
  text-transform: uppercase;
  color: #94a3b8;
  margin-bottom: 2px;
}

.spec-val {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1e293b;
}

.features-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.feature-tag {
  font-size: 0.75rem;
  font-weight: 600;
  background: white;
  border: 1px solid #e2e8f0;
  padding: 4px 10px;
  border-radius: 10px;
  color: #475569;
}

.description-text {
  font-size: 0.875rem;
  color: #64748b;
  line-height: 1.6;
}

/* ── PUBLISH PANEL ──────────────────────────── */
.panel-col {
  position: sticky;
  top: 2rem;
}

.publish-panel {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.06);
}

.panel-header { margin-bottom: 1.5rem; }
.panel-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 0.2rem;
}
.panel-region { font-size: 0.8rem; color: #94a3b8; font-weight: 600; }

/* ── CHECKLIST ──────────────────────────────── */
.checklist {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.check-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.check-icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 900;
  flex-shrink: 0;
  margin-top: 1px;
}
.check-icon.ok       { background: #dcfce7; color: #22c55e; }
.check-icon.warn     { background: #fef3c7; color: #f59e0b; }
.check-icon.error    { background: #fee2e2; color: #ef4444; }
.check-icon.optional { background: #f1f5f9; color: #94a3b8; }

.check-body { display: flex; flex-direction: column; }
.check-label { font-size: 0.8rem; font-weight: 700; color: #1e293b; }
.check-detail {
  font-size: 0.7rem;
  font-weight: 600;
  margin-top: 1px;
}
.check-detail.ok       { color: #22c55e; }
.check-detail.warn     { color: #f59e0b; }
.check-detail.error    { color: #ef4444; }
.check-detail.optional { color: #94a3b8; }

/* ── TRUST NOTE ─────────────────────────────── */
.trust-note {
  font-size: 0.7rem;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 1.25rem;
}

/* ── PUBLISH BUTTON ─────────────────────────── */
.btn-publish {
  width: 100%;
  padding: 1rem;
  border-radius: 14px;
  background: #2563eb;
  color: white;
  font-size: 0.95rem;
  font-weight: 800;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.2s, transform 0.2s;
  margin-bottom: 1rem;
}
.btn-publish:hover:not(:disabled) {
  background: #1d4ed8;
  transform: translateY(-1px);
}
.btn-publish:disabled {
  background: #93c5fd;
  cursor: not-allowed;
  transform: none;
}

/* ── SPINNER ────────────────────────────────── */
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── PANEL LINKS ────────────────────────────── */
.panel-links {
  display: flex;
  justify-content: space-between;
}

.link-btn {
  background: none;
  border: none;
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s;
}
.link-btn:hover { color: #1e293b; }
.link-btn.danger:hover { color: #ef4444; }

/* ── SUCCESS STATE ──────────────────────────── */
.success-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 2rem;
}

.success-card {
  text-align: center;
  max-width: 480px;
  width: 100%;
}

.checkmark-circle {
  width: 88px;
  height: 88px;
  margin: 0 auto 1.5rem;
  animation: pop-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.checkmark-svg { width: 100%; height: 100%; }

@keyframes pop-in {
  0%   { transform: scale(0);    opacity: 0; }
  70%  { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1);    opacity: 1; }
}

.success-heading {
  font-size: 2rem;
  font-weight: 900;
  color: #16a34a;
  margin-bottom: 0.5rem;
}

.success-sub {
  font-size: 1rem;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.success-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.btn-primary {
  display: block;
  padding: 1rem 2rem;
  background: #2563eb;
  color: white;
  font-weight: 800;
  font-size: 0.95rem;
  border-radius: 14px;
  text-decoration: none;
  border: none;
  cursor: pointer;
  text-align: center;
  transition: background 0.2s, transform 0.2s;
}
.btn-primary:hover { background: #1d4ed8; transform: translateY(-1px); }

.btn-ghost {
  display: block;
  padding: 1rem 2rem;
  background: transparent;
  color: #475569;
  font-weight: 700;
  font-size: 0.9rem;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  text-align: center;
  transition: background 0.2s;
  width: 100%;
}
.btn-ghost:hover { background: #f8fafc; }
</style>
