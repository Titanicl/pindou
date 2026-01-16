<template>
  <div class="uploader-container">
    <div
      class="upload-zone"
      :class="{ 'is-dragging': isDragging, 'has-image': imageUrl }"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="handleDrop"
      @click="openFileDialog"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        @change="handleFileSelect"
        hidden
      />
      
      <template v-if="!imageUrl">
        <div class="upload-icon">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 40V8h32v32H8zm4-4h24V12H12v24zm8-4h8v-8h4l-8-10-8 10h4v8z" fill="currentColor"/>
          </svg>
        </div>
        <h3 class="upload-title">拖放图片到这里</h3>
        <p class="upload-hint">或点击选择图片文件</p>
        <div class="upload-formats">
          支持 JPG、PNG、GIF、WebP 格式
        </div>
      </template>
      
      <template v-else>
        <div class="preview-container">
          <img :src="imageUrl" :alt="fileName" class="preview-image" />
          <div class="preview-overlay">
            <button class="btn btn-secondary" @click.stop="clearImage">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
              移除图片
            </button>
          </div>
        </div>
        <div class="file-info">
          <span class="file-name">{{ fileName }}</span>
          <span class="file-size">{{ formatSize(fileSize) }}</span>
        </div>
      </template>
    </div>
    
    <div v-if="error" class="upload-error">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 8v4m0 4h.01"/>
      </svg>
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const emit = defineEmits<{
  (e: 'imageLoaded', image: HTMLImageElement): void
  (e: 'imageCleared'): void
}>()

const fileInput = ref<HTMLInputElement>()
const isDragging = ref(false)
const imageUrl = ref<string>('')
const fileName = ref('')
const fileSize = ref(0)
const error = ref('')

function openFileDialog() {
  if (!imageUrl.value) {
    fileInput.value?.click()
  }
}

function handleDrop(e: DragEvent) {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

function handleFileSelect(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    processFile(target.files[0])
  }
}

function processFile(file: File) {
  error.value = ''
  
  // 验证文件类型
  if (!file.type.startsWith('image/')) {
    error.value = '请选择图片文件'
    return
  }
  
  // 验证文件大小（最大 20MB）
  if (file.size > 20 * 1024 * 1024) {
    error.value = '图片大小不能超过 20MB'
    return
  }
  
  fileName.value = file.name
  fileSize.value = file.size
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      imageUrl.value = e.target?.result as string
      emit('imageLoaded', img)
    }
    img.onerror = () => {
      error.value = '图片加载失败，请重试'
    }
    img.src = e.target?.result as string
  }
  reader.onerror = () => {
    error.value = '文件读取失败'
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  imageUrl.value = ''
  fileName.value = ''
  fileSize.value = 0
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  emit('imageCleared')
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}
</script>

<style scoped>
.uploader-container {
  width: 100%;
}

.upload-zone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  padding: var(--space-8);
  border: 2px dashed var(--gray-300);
  border-radius: var(--radius-xl);
  background: linear-gradient(135deg, var(--gray-50) 0%, white 100%);
  cursor: pointer;
  transition: all var(--transition-normal);
}

.upload-zone:hover {
  border-color: var(--primary-400);
  background: linear-gradient(135deg, var(--primary-50) 0%, white 100%);
}

.upload-zone.is-dragging {
  border-color: var(--primary-500);
  background: var(--primary-50);
  transform: scale(1.01);
}

.upload-zone.has-image {
  cursor: default;
  border-style: solid;
  border-color: var(--gray-200);
}

.upload-icon {
  width: 64px;
  height: 64px;
  margin-bottom: var(--space-4);
  color: var(--gray-400);
  transition: all var(--transition-normal);
}

.upload-zone:hover .upload-icon {
  color: var(--primary-500);
  transform: translateY(-4px);
}

.upload-title {
  font-size: 1.25rem;
  color: var(--gray-700);
  margin-bottom: var(--space-2);
}

.upload-hint {
  color: var(--gray-500);
  font-size: 0.9375rem;
  margin-bottom: var(--space-4);
}

.upload-formats {
  font-size: 0.8125rem;
  color: var(--gray-400);
  padding: var(--space-2) var(--space-4);
  background: var(--gray-100);
  border-radius: var(--radius-full);
}

.preview-container {
  position: relative;
  max-width: 100%;
  max-height: 400px;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
  display: block;
}

.preview-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.preview-container:hover .preview-overlay {
  opacity: 1;
}

.file-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-4);
  padding: var(--space-2) var(--space-4);
  background: var(--gray-100);
  border-radius: var(--radius-full);
}

.file-name {
  font-weight: 500;
  color: var(--gray-700);
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: var(--gray-500);
  font-size: 0.875rem;
}

.upload-error {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: #FEF2F2;
  color: var(--error);
  border-radius: var(--radius-lg);
  font-size: 0.875rem;
}
</style>

