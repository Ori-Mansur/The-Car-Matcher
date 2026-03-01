<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  images: { type: Array, default: () => [] },
  documents: { type: Object, default: () => ({ uvip: null, history: null }) }
});

const emit = defineEmits(['update:images', 'update:documents', 'next', 'back']);

const isDragging = ref(false);
const historyMode = ref('file'); // 'file' or 'link'

// UI Display: We map the props to local previews for the gallery
const previews = computed(() => props.images);

// FILE HANDLING
const handleFileSelect = (e) => addFiles(Array.from(e.target.files));
const handleDrop = (e) => {
  isDragging.value = false;
  addFiles(Array.from(e.dataTransfer.files));
};

const addFiles = (files) => {
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newImage = {
        id: Math.random().toString(36).substr(2, 9),
        url: e.target.result, // base64 for preview
        file: file           // actual file for upload
      };
      emit('update:images', [...props.images, newImage]);
    };
    reader.readAsDataURL(file);
  });
};

const removeImage = (index) => {
  const updated = [...props.images];
  updated.splice(index, 1);
  emit('update:images', updated);
};

// DOCUMENT HANDLING
const uploadDoc = (event, type) => {
  const file = event.target.files[0];
  if (file) {
    emit('update:documents', {
      ...props.documents,
      [type]: file
    });
  }
};

const updateHistoryLink = (val) => {
  emit('update:documents', {
    ...props.documents,
    history: val
  });
};

const handleNext = () => {
  // Navigation check
  if (previews.value.length < 1) {
    alert("Please upload at least one photo of your vehicle.");
    return;
  }
  emit('next');
};
</script>

<template>
  <div class="media-container">
    <header class="section-header">
      <div class="header-content">
        <h3 class="text-xl font-extrabold tracking-tight">Vehicle Gallery</h3>
        <p class="text-slate-500 text-sm">A transparent gallery invites serious buyers.</p>
      </div>
      <div class="photo-counter" :class="{ 'ready': previews.length >= 5 }">
        <span class="count">{{ previews.length }}</span> / 5 photos
      </div>
    </header>

    <div 
      class="upload-dropzone"
      :class="{ 'is-dragging': isDragging }"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
      @click="$refs.fileInput.click()"
    >
      <input 
        type="file" 
        ref="fileInput" 
        multiple 
        accept="image/*" 
        class="hidden" 
        @change="handleFileSelect"
      />
      
      <div class="upload-prompt">
        <div class="icon-circle">📸</div>
        <p class="upload-text">Drag vehicle photos here or <span class="browse-link">browse</span></p>
        <p class="upload-hint">Upload at least 5 photos for 40% more engagement</p>
      </div>
    </div>

    <TransitionGroup name="list" tag="div" class="preview-grid">
      <div v-for="(img, index) in previews" :key="img.id" class="preview-card">
        <img :src="img.url" class="preview-img" alt="Vehicle preview" />
        <div class="preview-overlay">
          <button @click.stop="removeImage(index)" class="btn-remove" aria-label="Remove image">✕</button>
          <span v-if="index === 0" class="badge-hero">Primary Hero</span>
        </div>
      </div>
    </TransitionGroup>

    <div class="document-section">
      <div class="section-title-group">
        <h4 class="text-xs font-black uppercase tracking-widest text-slate-400">Verification Documents</h4>
        <p class="text-xs text-slate-500">Voluntary disclosure follows our Invitation Policy.</p>
      </div>

      <div class="doc-grid">
        <div class="doc-card">
          <label class="doc-label">UVIP (Required in ON)</label>
          <div class="doc-upload-box" :class="{ 'has-file': documents.uvip }">
             <input type="file" accept=".pdf,image/*" @change="uploadDoc($event, 'uvip')" />
             <div class="doc-status">
               <span v-if="!documents.uvip" class="flex items-center gap-2">
                 <span class="doc-icon">📄</span> Upload Page 1
               </span>
               <span v-else class="success-text">✅ UVIP Attached</span>
             </div>
          </div>
        </div>

        <div class="doc-card">
          <div class="flex-between mb-3">
            <label class="doc-label mb-0">History Report (Carfax)</label>
            <button 
              type="button"
              @click="historyMode = historyMode === 'file' ? 'link' : 'file'" 
              class="toggle-mode-btn"
            >
              {{ historyMode === 'file' ? 'Use Link instead' : 'Upload File instead' }}
            </button>
          </div>

          <div v-if="historyMode === 'file'" class="doc-upload-box" :class="{ 'has-file': documents.history && typeof documents.history !== 'string' }">
             <input type="file" accept=".pdf,image/*" @change="uploadDoc($event, 'history')" />
             <div class="doc-status">
               <span v-if="!documents.history || typeof documents.history === 'string'" class="flex items-center gap-2">
                 <span class="doc-icon">📑</span> Upload PDF
               </span>
               <span v-else class="success-text">✅ Report Attached</span>
             </div>
          </div>

          <div v-else class="link-input-group" :class="{ 'has-link': typeof documents.history === 'string' && documents.history.length > 5 }">
            <span class="link-icon">🔗</span>
            <input 
              :value="typeof documents.history === 'string' ? documents.history : ''" 
              @input="updateHistoryLink($event.target.value)"
              type="url" 
              placeholder="Paste Carfax public URL..." 
              class="link-field"
            />
          </div>
        </div>
      </div>
    </div>

    <footer class="media-footer">
      <button @click="$emit('back')" class="btn-secondary">Back</button>
      <button 
        @click="handleNext" 
        class="btn-primary" 
        :disabled="previews.length < 1"
      >
        Review Listing
      </button>
    </footer>
  </div>
</template>

<style scoped>
/* CSS remains identical to your design - it's already perfect */
.media-container { background: white; padding: 3rem; border-radius: 2.5rem; border: 1px solid #f1f5f9; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.03); }
.section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2.5rem; }
.photo-counter { font-size: 0.75rem; font-weight: 800; color: #94a3b8; background: #f8fafc; padding: 0.5rem 1rem; border-radius: 2rem; border: 1px solid #e2e8f0; }
.photo-counter.ready { background: #f0fdf4; color: #16a34a; border-color: #bbf7d0; }
.upload-dropzone { border: 2px dashed #e2e8f0; border-radius: 2rem; padding: 4rem 2rem; text-align: center; cursor: pointer; background: #f8fafc; transition: all 0.3s ease; }
.upload-dropzone:hover { border-color: #2563eb; background: #f0f7ff; }
.icon-circle { width: 64px; height: 64px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); }
.preview-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 1.5rem; margin-top: 2.5rem; }
.preview-card { position: relative; aspect-ratio: 4/3; border-radius: 1.5rem; overflow: hidden; background: #f1f5f9; }
.preview-img { width: 100%; height: 100%; object-fit: cover; }
.btn-remove { position: absolute; top: 10px; right: 10px; background: white; color: #ef4444; border: none; width: 28px; height: 28px; border-radius: 50%; font-weight: 800; cursor: pointer; }
.document-section { margin-top: 4rem; padding-top: 3rem; border-top: 1px solid #f1f5f9; }
.doc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; }
.doc-upload-box { position: relative; border: 1px solid #e2e8f0; padding: 1.5rem; border-radius: 1.5rem; text-align: center; }
.doc-upload-box input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.link-input-group { display: flex; align-items: center; gap: 0.75rem; border: 1px solid #e2e8f0; padding: 1.25rem 1.5rem; border-radius: 1.5rem; }
.link-field { flex: 1; border: none; outline: none; font-weight: 600; }
.media-footer { display: flex; gap: 1.5rem; margin-top: 4rem; }
.btn-primary { flex: 2; padding: 1.25rem; border-radius: 1.25rem; font-weight: 800; background: #0f172a; color: white; border: none; cursor: pointer; }
.btn-secondary { flex: 1; padding: 1.25rem; border-radius: 1.25rem; font-weight: 700; background: #f1f5f9; border: none; cursor: pointer; }
.hidden { display: none; }
</style>