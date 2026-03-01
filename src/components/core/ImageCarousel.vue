<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  images: { type: Array, default: () => [] },
  aspectRatio: { type: String, default: '4/3' } // Flexible for different views
});

const currentIndex = ref(0);

// Navigation logic
const next = () => {
  if (props.images.length <= 1) return;
  currentIndex.value = (currentIndex.value + 1) % props.images.length;
};

const prev = () => {
  if (props.images.length <= 1) return;
  currentIndex.value = (currentIndex.value - 1 + props.images.length) % props.images.length;
};

// Keyboard Support (Dignity for Desktop users)
const handleKeydown = (e) => {
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') prev();
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <div class="core-carousel" :style="{ aspectRatio: aspectRatio }">
    <div v-if="images.length > 0" class="carousel-viewport">
      
      <Transition name="slide-fade" mode="out-in">
        <div :key="currentIndex" class="slide">
          <img :src="images[currentIndex]?.url" :alt="`Photo ${currentIndex + 1}`" />
        </div>
      </Transition>

      <template v-if="images.length > 1">
        <button @click.stop="prev" class="nav-arrow left" aria-label="Previous">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="3" fill="none"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        
        <button @click.stop="next" class="nav-arrow right" aria-label="Next">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="3" fill="none"><path d="M9 18l6-6-6-6"/></svg>
        </button>

        <div class="indicator-pill">
          {{ currentIndex + 1 }} / {{ images.length }}
        </div>
      </template>
    </div>

    <div v-else class="empty-state">
      <div class="icon">📸</div>
      <p>Gallery Preview</p>
    </div>
  </div>
</template>

<style scoped>
.core-carousel {
  width: 100%;
  background: #f1f5f9;
  border-radius: inherit; /* Follows parent card radius */
  position: relative;
  overflow: hidden;
  user-select: none;
}

.carousel-viewport {
  width: 100%;
  height: 100%;
}

.slide {
  width: 100%;
  height: 100%;
}

.slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Arrows - Modern Glassmorphism */
.nav-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;
}

.nav-arrow:hover {
  background: rgba(255, 255, 255, 0.9);
  color: #000;
}

.nav-arrow.left { left: 12px; }
.nav-arrow.right { right: 12px; }

/* Status Indicator */
.indicator-pill {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
}

.empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.icon { font-size: 2rem; margin-bottom: 8px; }

/* Transition: Smooth Slide & Fade */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>