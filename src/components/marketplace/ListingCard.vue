<script setup>
const props = defineProps({
  listing: { type: Object, required: true }
});

const fmt = (price) =>
  price
    ? new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(price)
    : 'Price TBD';

const fmtKm = (km) => (km ? new Intl.NumberFormat('en-CA').format(km) + ' km' : '');
</script>

<template>
  <a :href="`/listings/${listing.id}`" class="listing-card">
    <div class="card-img-wrap">
      <img
        v-if="listing.images?.[0]"
        :src="listing.images[0]"
        :alt="listing.title"
        class="card-img"
      />
      <div v-else class="card-img-empty">
        <span>No Photo</span>
      </div>
      <span v-if="listing.condition" :class="['cond-badge', `cond-${listing.condition.toLowerCase()}`]">
        {{ listing.condition }}
      </span>
    </div>

    <div class="card-body">
      <p class="card-title">{{ listing.title }}</p>
      <p class="card-price">{{ fmt(listing.price) }}</p>
      <p v-if="listing.mileage" class="card-km">{{ fmtKm(listing.mileage) }}</p>
      <div class="card-badges">
        <span class="badge-verified">✓ Build Verified</span>
        <span v-if="listing.history_link" class="badge-history">History</span>
      </div>
    </div>
  </a>
</template>

<style scoped>
.listing-card {
  display: block;
  text-decoration: none;
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.listing-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

/* Image */
.card-img-wrap {
  position: relative;
  aspect-ratio: 4/3;
  background: #f1f5f9;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-img-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 0.875rem;
  font-weight: 600;
}

/* Condition badge overlay */
.cond-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.cond-excellent { background: #d1fae5; color: #065f46; }
.cond-good      { background: #dbeafe; color: #1e40af; }
.cond-fair      { background: #fef3c7; color: #92400e; }
.cond-poor      { background: #fee2e2; color: #991b1b; }

/* Body */
.card-body {
  padding: 1rem 1.25rem 1.25rem;
}

.card-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.35rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-price {
  font-size: 1.25rem;
  font-weight: 900;
  color: #2563eb;
  margin: 0 0 0.25rem;
}

.card-km {
  font-size: 0.8rem;
  color: #64748b;
  margin: 0 0 0.75rem;
}

.card-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.badge-verified,
.badge-history {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
}

.badge-verified {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.badge-history {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
</style>
