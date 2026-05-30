<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ListingService } from '../../services/ListingService';
import ListingCard from './ListingCard.vue';

const props = defineProps({
  regionData: { type: Object, default: () => ({}) }
});

const listings = ref([]);
const loading = ref(true);
const showFilters = ref(false);

// ── Filter maps ────────────────────────────────────────────────
const BODY_STYLE_MAP = {
  'SUV':         ['suv', 'sport utility', 'crossover'],
  'Sedan':       ['sedan'],
  'Truck':       ['truck', 'pickup'],
  'Coupe':       ['coupe'],
  'Hatchback':   ['hatchback', 'hatch'],
  'Convertible': ['convertible', 'cabriolet'],
  'Van':         ['van', 'minivan'],
  'Wagon':       ['wagon', 'estate'],
};

const FUEL_TYPE_MAP = {
  'Gas':      ['gasoline', 'gas', 'petrol'],
  'Hybrid':   ['hybrid', 'phev', 'plug-in'],
  'Electric': ['electric', 'bev', 'battery'],
  'Diesel':   ['diesel'],
};

const DRIVE_TYPE_MAP = {
  'AWD / 4WD': ['all-wheel', 'awd', '4wd', '4x4', 'four-wheel'],
  'FWD':       ['front-wheel', 'fwd'],
  'RWD':       ['rear-wheel', 'rwd'],
};

const FEATURES = [
  { key: 'has_heated_seats',     label: 'Heated Seats' },
  { key: 'has_heated_steering',  label: 'Heated Steering' },
  { key: 'has_leather_seats',    label: 'Leather Seats' },
  { key: 'has_ventilated_seats', label: 'Ventilated Seats' },
  { key: 'has_sunroof',          label: 'Sunroof / Moonroof' },
  { key: 'has_apple_carplay',    label: 'Apple CarPlay' },
  { key: 'has_android_auto',     label: 'Android Auto' },
  { key: 'has_navigation',       label: 'Navigation' },
  { key: 'has_backup_camera',    label: 'Backup Camera' },
  { key: 'has_360_camera',       label: '360° Camera' },
  { key: 'has_remote_start',     label: 'Remote Start' },
  { key: 'has_adaptive_cruise',  label: 'Adaptive Cruise' },
  { key: 'has_blind_spot_monitor', label: 'Blind Spot Monitor' },
  { key: 'has_lane_keep_assist', label: 'Lane Keep Assist' },
  { key: 'has_third_row',        label: 'Third Row Seating' },
];

const CONDITIONS  = ['Excellent', 'Good', 'Fair', 'Poor'];
const SEAT_OPTIONS = [2, 4, 5, 6, 7, 8];

// ── Filter state ───────────────────────────────────────────────
const filters = reactive({
  query:      '',
  make:       '',
  model:      '',
  yearMin:    null,
  yearMax:    null,
  priceMin:   null,
  priceMax:   null,
  mileageMax: null,
  minSeats:   null,
  conditions:  [],
  bodyStyles:  [],
  fuelTypes:   [],
  driveTypes:  [],
  features:    [],
  sort: 'newest',
});

// ── Derived data ───────────────────────────────────────────────
const uniqueMakes = computed(() => {
  const set = new Set(listings.value.map(l => l.vehicle?.make).filter(Boolean));
  return [...set].sort();
});

const uniqueModels = computed(() => {
  if (!filters.make) return [];
  const set = new Set(
    listings.value
      .filter(l => l.vehicle?.make === filters.make)
      .map(l => l.vehicle?.model)
      .filter(Boolean)
  );
  return [...set].sort();
});

const activeFilterCount = computed(() => {
  let n = 0;
  if (filters.query)      n++;
  if (filters.make)       n++;
  if (filters.model)      n++;
  if (filters.yearMin || filters.yearMax)   n++;
  if (filters.priceMin || filters.priceMax) n++;
  if (filters.mileageMax) n++;
  if (filters.minSeats)   n++;
  n += filters.conditions.length + filters.bodyStyles.length +
       filters.fuelTypes.length  + filters.driveTypes.length +
       filters.features.length;
  return n;
});

const filteredListings = computed(() => {
  let result = [...listings.value];

  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(l =>
      l.title?.toLowerCase().includes(q) ||
      l.vehicle?.make?.toLowerCase().includes(q) ||
      l.vehicle?.model?.toLowerCase().includes(q)
    );
  }

  if (filters.make)  result = result.filter(l => l.vehicle?.make  === filters.make);
  if (filters.model) result = result.filter(l => l.vehicle?.model === filters.model);

  if (filters.yearMin) result = result.filter(l => (l.vehicle?.year  ?? 0)        >= filters.yearMin);
  if (filters.yearMax) result = result.filter(l => (l.vehicle?.year  ?? 9999)     <= filters.yearMax);
  if (filters.priceMin) result = result.filter(l => (l.price          ?? 0)        >= filters.priceMin);
  if (filters.priceMax) result = result.filter(l => (l.price          ?? Infinity) <= filters.priceMax);
  if (filters.mileageMax) result = result.filter(l => (l.mileage      ?? 0)        <= filters.mileageMax);
  if (filters.minSeats)   result = result.filter(l => (l.vehicle?.seats ?? 0)      >= filters.minSeats);

  if (filters.conditions.length)
    result = result.filter(l => filters.conditions.includes(l.condition));

  if (filters.bodyStyles.length) {
    result = result.filter(l => {
      const body = l.vehicle?.body_style?.toLowerCase() ?? '';
      return filters.bodyStyles.some(bs => {
        const terms = BODY_STYLE_MAP[bs] ?? [bs.toLowerCase()];
        return terms.some(t => body.includes(t));
      });
    });
  }

  if (filters.fuelTypes.length) {
    result = result.filter(l => {
      const fuel = l.vehicle?.fuel_type?.toLowerCase() ?? '';
      return filters.fuelTypes.some(ft => {
        const terms = FUEL_TYPE_MAP[ft] ?? [ft.toLowerCase()];
        return terms.some(t => fuel.includes(t));
      });
    });
  }

  if (filters.driveTypes.length) {
    result = result.filter(l => {
      const drive = l.vehicle?.drive_type?.toLowerCase() ?? '';
      return filters.driveTypes.some(dt => {
        const terms = DRIVE_TYPE_MAP[dt] ?? [dt.toLowerCase()];
        return terms.some(t => drive.includes(t));
      });
    });
  }

  if (filters.features.length)
    result = result.filter(l => filters.features.every(k => l.vehicle?.[k] === true));

  // Sort
  if      (filters.sort === 'price_asc')   result = [...result].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  else if (filters.sort === 'price_desc')  result = [...result].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  else if (filters.sort === 'mileage_asc') result = [...result].sort((a, b) => (a.mileage ?? 0) - (b.mileage ?? 0));
  else if (filters.sort === 'year_desc')   result = [...result].sort((a, b) => (b.vehicle?.year ?? 0) - (a.vehicle?.year ?? 0));

  return result;
});

// ── Helpers ────────────────────────────────────────────────────
const toggle = (arr, val) => {
  const i = arr.indexOf(val);
  if (i >= 0) arr.splice(i, 1);
  else arr.push(val);
};

const clearFilters = () => {
  Object.assign(filters, {
    query: '', make: '', model: '',
    yearMin: null, yearMax: null,
    priceMin: null, priceMax: null,
    mileageMax: null, minSeats: null, sort: 'newest',
  });
  filters.conditions.splice(0);
  filters.bodyStyles.splice(0);
  filters.fuelTypes.splice(0);
  filters.driveTypes.splice(0);
  filters.features.splice(0);
};

onMounted(async () => {
  const q = new URL(window.location.href).searchParams.get('q');
  if (q) filters.query = q;

  try {
    listings.value = await ListingService.getAll('on-ca');
  } catch (e) {
    console.error('Failed to load listings:', e);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="browse-root">

    <!-- Page Header -->
    <div class="browse-header">
      <div class="browse-header-inner">
        <h1 class="browse-title">Buy a Car in {{ regionData.name ?? 'Ontario' }}</h1>
        <p class="browse-sub">Vouched local vehicles. Transparent pricing. No hidden fees.</p>
      </div>
    </div>

    <!-- Mobile filter toggle bar -->
    <div class="mobile-bar">
      <button class="filter-toggle-btn" @click="showFilters = !showFilters">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>
        Filters
        <span v-if="activeFilterCount > 0" class="filter-badge">{{ activeFilterCount }}</span>
      </button>
      <span class="result-count-mobile">
        <template v-if="loading">Loading...</template>
        <template v-else>{{ filteredListings.length }} cars</template>
      </span>
      <select v-model="filters.sort" class="sort-select-mobile">
        <option value="newest">Newest First</option>
        <option value="price_asc">Price: Low → High</option>
        <option value="price_desc">Price: High → Low</option>
        <option value="mileage_asc">Mileage: Low → High</option>
        <option value="year_desc">Newest Year</option>
      </select>
    </div>

    <!-- Main layout -->
    <div class="browse-layout">

      <!-- Filter Sidebar -->
      <aside class="filter-sidebar" :class="{ 'sidebar-open': showFilters }">
        <div class="sidebar-head">
          <span class="sidebar-title">
            Filters
            <span v-if="activeFilterCount > 0" class="active-count">{{ activeFilterCount }}</span>
          </span>
          <button v-if="activeFilterCount > 0" class="clear-btn" @click="clearFilters">Clear all</button>
          <button class="close-sidebar-btn" @click="showFilters = false">✕</button>
        </div>

        <!-- Search -->
        <div class="filter-group">
          <label class="filter-label">Search</label>
          <input v-model="filters.query" class="filter-input" placeholder="Make, model, keyword..." />
        </div>

        <!-- Make -->
        <div class="filter-group">
          <label class="filter-label">Make</label>
          <select v-model="filters.make" class="filter-select" @change="filters.model = ''">
            <option value="">All Makes</option>
            <option v-for="m in uniqueMakes" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>

        <!-- Model (only when make is selected) -->
        <div v-if="filters.make" class="filter-group">
          <label class="filter-label">Model</label>
          <select v-model="filters.model" class="filter-select">
            <option value="">All Models</option>
            <option v-for="m in uniqueModels" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>

        <!-- Year Range -->
        <div class="filter-group">
          <label class="filter-label">Year</label>
          <div class="range-row">
            <input v-model.number="filters.yearMin" type="number" class="filter-input range-input" placeholder="From" min="1990" max="2030" />
            <span class="range-sep">–</span>
            <input v-model.number="filters.yearMax" type="number" class="filter-input range-input" placeholder="To" min="1990" max="2030" />
          </div>
        </div>

        <!-- Price Range -->
        <div class="filter-group">
          <label class="filter-label">Price (CAD)</label>
          <div class="range-row">
            <input v-model.number="filters.priceMin" type="number" class="filter-input range-input" placeholder="Min" min="0" />
            <span class="range-sep">–</span>
            <input v-model.number="filters.priceMax" type="number" class="filter-input range-input" placeholder="Max" min="0" />
          </div>
        </div>

        <!-- Mileage -->
        <div class="filter-group">
          <label class="filter-label">Max Mileage (km)</label>
          <input v-model.number="filters.mileageMax" type="number" class="filter-input" placeholder="e.g. 100000" min="0" />
        </div>

        <!-- Condition -->
        <div class="filter-group">
          <label class="filter-label">Condition</label>
          <div class="chip-row">
            <button
              v-for="c in CONDITIONS" :key="c"
              :class="['chip', { 'chip-active': filters.conditions.includes(c) }]"
              @click="toggle(filters.conditions, c)"
            >{{ c }}</button>
          </div>
        </div>

        <!-- Body Style -->
        <div class="filter-group">
          <label class="filter-label">Body Style</label>
          <div class="chip-row chip-wrap">
            <button
              v-for="bs in Object.keys(BODY_STYLE_MAP)" :key="bs"
              :class="['chip', { 'chip-active': filters.bodyStyles.includes(bs) }]"
              @click="toggle(filters.bodyStyles, bs)"
            >{{ bs }}</button>
          </div>
        </div>

        <!-- Fuel Type -->
        <div class="filter-group">
          <label class="filter-label">Fuel Type</label>
          <div class="chip-row chip-wrap">
            <button
              v-for="ft in Object.keys(FUEL_TYPE_MAP)" :key="ft"
              :class="['chip', { 'chip-active': filters.fuelTypes.includes(ft) }]"
              @click="toggle(filters.fuelTypes, ft)"
            >{{ ft }}</button>
          </div>
        </div>

        <!-- Drive Type -->
        <div class="filter-group">
          <label class="filter-label">Drive Type</label>
          <div class="chip-row chip-wrap">
            <button
              v-for="dt in Object.keys(DRIVE_TYPE_MAP)" :key="dt"
              :class="['chip', { 'chip-active': filters.driveTypes.includes(dt) }]"
              @click="toggle(filters.driveTypes, dt)"
            >{{ dt }}</button>
          </div>
        </div>

        <!-- Min Seats -->
        <div class="filter-group">
          <label class="filter-label">Min Seats</label>
          <div class="chip-row">
            <button
              v-for="n in SEAT_OPTIONS" :key="n"
              :class="['chip chip-sm', { 'chip-active': filters.minSeats === n }]"
              @click="filters.minSeats = filters.minSeats === n ? null : n"
            >{{ n }}+</button>
          </div>
        </div>

        <!-- Features -->
        <div class="filter-group">
          <label class="filter-label">Features & Equipment</label>
          <div class="features-grid">
            <label v-for="feat in FEATURES" :key="feat.key" class="feat-label">
              <input
                type="checkbox"
                :value="feat.key"
                v-model="filters.features"
                class="feat-check"
              />
              <span>{{ feat.label }}</span>
            </label>
          </div>
        </div>

      </aside>

      <!-- Results Area -->
      <main class="results-area">
        <div class="results-header">
          <span class="result-count">
            <template v-if="loading">Loading listings...</template>
            <template v-else>
              <strong>{{ filteredListings.length }}</strong> car{{ filteredListings.length !== 1 ? 's' : '' }} found
            </template>
          </span>
          <select v-model="filters.sort" class="sort-select">
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="mileage_asc">Mileage: Low → High</option>
            <option value="year_desc">Newest Year</option>
          </select>
        </div>

        <!-- Loading skeletons -->
        <div v-if="loading" class="listings-grid">
          <div v-for="i in 6" :key="i" class="skeleton-card"></div>
        </div>

        <!-- Results grid -->
        <div v-else-if="filteredListings.length > 0" class="listings-grid">
          <ListingCard v-for="l in filteredListings" :key="l.id" :listing="l" />
        </div>

        <!-- Empty state -->
        <div v-else class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3>No listings match your filters</h3>
          <p>Try adjusting your search or clearing some filters.</p>
          <button v-if="activeFilterCount > 0" class="clear-btn-lg" @click="clearFilters">
            Clear all filters
          </button>
        </div>
      </main>

    </div>
  </div>
</template>

<style scoped>
/* Root */
.browse-root {
  min-height: 100vh;
  background: #f8fafc;
}

/* Header */
.browse-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 2.5rem 1.5rem 2rem;
}
.browse-header-inner {
  max-width: 1400px;
  margin: 0 auto;
}
.browse-title {
  font-size: 1.875rem;
  font-weight: 900;
  color: #1e293b;
  margin: 0 0 0.375rem;
}
.browse-sub {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}

/* Mobile filter bar */
.mobile-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 64px;
  z-index: 30;
}
@media (min-width: 1024px) {
  .mobile-bar { display: none; }
}

.filter-toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e293b;
  cursor: pointer;
}
.filter-badge {
  background: #2563eb;
  color: white;
  border-radius: 999px;
  padding: 1px 6px;
  font-size: 0.7rem;
}
.result-count-mobile {
  font-size: 0.8rem;
  color: #64748b;
  flex: 1;
}
.sort-select-mobile {
  font-size: 0.8rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.4rem 0.75rem;
  background: white;
  color: #1e293b;
  font-weight: 600;
  cursor: pointer;
  outline: none;
}

/* Main layout */
.browse-layout {
  display: grid;
  grid-template-columns: 1fr;
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
  gap: 1.5rem;
}
@media (min-width: 1024px) {
  .browse-layout {
    grid-template-columns: 296px 1fr;
    padding: 2rem 1.5rem;
    align-items: start;
  }
}

/* Filter Sidebar */
.filter-sidebar {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  padding: 1.25rem;
  display: none;
  overflow-y: auto;
  max-height: calc(100vh - 140px);
  position: sticky;
  top: 80px;
}
@media (min-width: 1024px) {
  .filter-sidebar { display: block; }
}
.filter-sidebar.sidebar-open {
  display: block;
  position: fixed;
  inset: 0;
  z-index: 100;
  border-radius: 0;
  max-height: 100vh;
  overflow-y: auto;
}

.sidebar-head {
  display: flex;
  align-items: center;
  margin-bottom: 1.25rem;
  gap: 0.5rem;
}
.sidebar-title {
  font-size: 1rem;
  font-weight: 800;
  color: #1e293b;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.active-count {
  background: #2563eb;
  color: white;
  border-radius: 999px;
  padding: 1px 7px;
  font-size: 0.7rem;
}
.clear-btn {
  font-size: 0.75rem;
  color: #ef4444;
  font-weight: 700;
  background: none;
  border: none;
  cursor: pointer;
  white-space: nowrap;
}
.close-sidebar-btn {
  background: none;
  border: none;
  font-size: 1rem;
  color: #94a3b8;
  cursor: pointer;
  padding: 4px;
}
@media (min-width: 1024px) {
  .close-sidebar-btn { display: none; }
}

/* Filter groups */
.filter-group {
  margin-bottom: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #f1f5f9;
}
.filter-group:last-child {
  border-bottom: none;
  margin-bottom: 0;
}
.filter-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 800;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 0.6rem;
}
.filter-input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #1e293b;
  outline: none;
  background: white;
  box-sizing: border-box;
}
.filter-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}
.filter-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #1e293b;
  background: white;
  outline: none;
  cursor: pointer;
}
.filter-select:focus {
  border-color: #2563eb;
}

/* Range inputs */
.range-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.range-input { flex: 1; }
.range-sep { color: #94a3b8; font-weight: 600; flex-shrink: 0; }

/* Chips */
.chip-row {
  display: flex;
  gap: 0.4rem;
  flex-wrap: nowrap;
}
.chip-wrap { flex-wrap: wrap; }

.chip {
  padding: 0.35rem 0.75rem;
  border-radius: 8px;
  border: 1.5px solid #e2e8f0;
  background: white;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.chip:hover {
  border-color: #2563eb;
  color: #2563eb;
}
.chip-active {
  background: #2563eb;
  border-color: #2563eb;
  color: white;
}
.chip-sm { padding: 0.3rem 0.6rem; font-size: 0.73rem; }

/* Features grid */
.features-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.4rem 0.75rem;
}
.feat-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: #475569;
  font-weight: 500;
  cursor: pointer;
}
.feat-check {
  accent-color: #2563eb;
  width: 14px;
  height: 14px;
  cursor: pointer;
  flex-shrink: 0;
}

/* Results area */
.results-area { min-width: 0; }

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}
.result-count {
  font-size: 0.9rem;
  color: #475569;
}
.result-count strong {
  color: #1e293b;
  font-weight: 800;
}
.sort-select {
  padding: 0.45rem 0.9rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #1e293b;
  background: white;
  outline: none;
  cursor: pointer;
}

/* Grid */
.listings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

/* Skeleton loading */
.skeleton-card {
  aspect-ratio: 4/3;
  background: linear-gradient(90deg, #f1f5f9 25%, #e8eef4 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 5rem 2rem;
  color: #64748b;
}
.empty-icon { font-size: 3rem; margin-bottom: 1rem; }
.empty-state h3 {
  font-size: 1.1rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.5rem;
}
.empty-state p { font-size: 0.9rem; margin: 0 0 1.5rem; }
.clear-btn-lg {
  padding: 0.75rem 2rem;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}
</style>
