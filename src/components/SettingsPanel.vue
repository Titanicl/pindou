<template>
  <div class="settings-panel">
    <h3 class="panel-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
      </svg>
      生成设置
    </h3>
    
    <!-- 底板尺寸 -->
    <div class="setting-group">
      <label class="setting-label">底板尺寸</label>
      <div class="size-presets">
        <button
          v-for="preset in sizePresets"
          :key="preset.name"
          class="preset-btn"
          :class="{ active: isPresetActive(preset) }"
          @click="applyPreset(preset)"
        >
          <span class="preset-name">{{ preset.name }}</span>
          <span class="preset-size">{{ preset.width }}×{{ preset.height }}</span>
        </button>
      </div>
      
      <div class="size-inputs">
        <div class="input-with-label">
          <label>宽度</label>
          <input
            type="number"
            class="input"
            :value="settings.width"
            min="10"
            max="200"
            @input="updateWidth"
          />
        </div>
        <span class="size-separator">×</span>
        <div class="input-with-label">
          <label>高度</label>
          <input
            type="number"
            class="input"
            :value="settings.height"
            min="10"
            max="200"
            @input="updateHeight"
          />
        </div>
      </div>
      
      <div class="setting-option">
        <label class="option-label">保持宽高比</label>
        <div
          class="toggle"
          :class="{ active: settings.preserveAspectRatio }"
          @click="toggleAspectRatio"
        ></div>
      </div>
    </div>
    
    <!-- 品牌选择 -->
    <div class="setting-group">
      <label class="setting-label">拼豆品牌</label>
      <div class="brand-selector">
        <button
          v-for="brand in brands"
          :key="brand.id"
          class="brand-btn"
          :class="{ active: settings.brand === brand.id }"
          @click="selectBrand(brand.id)"
        >
          <span class="brand-name">{{ brand.nameCN }}</span>
          <span class="brand-colors">{{ getColorCount(brand.id) }} 色</span>
        </button>
      </div>
      
      <!-- Mard 色号集合选择 -->
      <div v-if="settings.brand === 'mard'" class="mard-sets">
        <label class="sub-label">色号集合</label>
        <div class="set-selector">
          <button
            v-for="colorSet in mardColorSets"
            :key="colorSet.id"
            class="set-btn"
            :class="{ active: settings.mardColorSet === colorSet.id }"
            @click="selectMardSet(colorSet.id)"
          >
            <span class="set-count">{{ colorSet.count }}</span>
            <span class="set-name">色</span>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 高级设置 -->
    <div class="setting-group">
      <div class="setting-option">
        <label class="option-label">
          移除背景
          <span class="option-hint">自动移除透明区域和纯色背景</span>
        </label>
        <div
          class="toggle"
          :class="{ active: settings.removeBackground }"
          @click="toggleRemoveBackground"
        ></div>
      </div>
      
      <div class="setting-option">
        <label class="option-label">
          启用抖动
          <span class="option-hint">使用 Floyd-Steinberg 算法模拟渐变</span>
        </label>
        <div
          class="toggle"
          :class="{ active: settings.enableDithering }"
          @click="toggleDithering"
        ></div>
      </div>
      
      <div v-if="settings.enableDithering" class="slider-container">
        <label class="slider-label">
          抖动强度
          <span class="slider-value">{{ Math.round(settings.ditheringStrength * 100) }}%</span>
        </label>
        <input
          type="range"
          class="slider"
          min="0"
          max="1"
          step="0.05"
          :value="settings.ditheringStrength"
          @input="updateDitheringStrength"
        />
      </div>
    </div>
    
    <!-- 生成按钮 -->
    <button
      class="btn btn-primary btn-lg generate-btn"
      :disabled="!canGenerate || isProcessing"
      @click="$emit('generate')"
    >
      <template v-if="isProcessing">
        <div class="loading-spinner"></div>
        生成中...
      </template>
      <template v-else>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        生成拼豆图案
      </template>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GeneratorSettings, BeadBrand, MardColorSet } from '../types'
import { brands, getColorsByBrand, mardColorSets } from '../data/beadColors'

const props = defineProps<{
  settings: GeneratorSettings
  hasImage: boolean
  isProcessing: boolean
}>()

const emit = defineEmits<{
  (e: 'update:settings', settings: GeneratorSettings): void
  (e: 'generate'): void
}>()

const sizePresets = [
  { name: '小号', width: 29, height: 29 },
  { name: '中号', width: 50, height: 50 },
  { name: '大号', width: 87, height: 87 },
  { name: '2×2 拼板', width: 58, height: 58 }
]

const canGenerate = computed(() => props.hasImage)

function isPresetActive(preset: { width: number; height: number }) {
  return props.settings.width === preset.width && props.settings.height === preset.height
}

function applyPreset(preset: { width: number; height: number }) {
  emit('update:settings', {
    ...props.settings,
    width: preset.width,
    height: preset.height
  })
}

function updateWidth(e: Event) {
  const value = parseInt((e.target as HTMLInputElement).value) || 29
  emit('update:settings', {
    ...props.settings,
    width: Math.max(10, Math.min(200, value))
  })
}

function updateHeight(e: Event) {
  const value = parseInt((e.target as HTMLInputElement).value) || 29
  emit('update:settings', {
    ...props.settings,
    height: Math.max(10, Math.min(200, value))
  })
}

function toggleAspectRatio() {
  emit('update:settings', {
    ...props.settings,
    preserveAspectRatio: !props.settings.preserveAspectRatio
  })
}

function selectBrand(brand: BeadBrand) {
  emit('update:settings', {
    ...props.settings,
    brand
  })
}

function selectMardSet(colorSet: MardColorSet) {
  emit('update:settings', {
    ...props.settings,
    mardColorSet: colorSet
  })
}

function getColorCount(brand: BeadBrand): number {
  if (brand === 'mard') {
    return getColorsByBrand(brand, props.settings.mardColorSet).length
  }
  return getColorsByBrand(brand).length
}

function toggleRemoveBackground() {
  emit('update:settings', {
    ...props.settings,
    removeBackground: !props.settings.removeBackground
  })
}

function toggleDithering() {
  emit('update:settings', {
    ...props.settings,
    enableDithering: !props.settings.enableDithering
  })
}

function updateDitheringStrength(e: Event) {
  emit('update:settings', {
    ...props.settings,
    ditheringStrength: parseFloat((e.target as HTMLInputElement).value)
  })
}
</script>

<style scoped>
.settings-panel {
  padding: var(--space-6);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1.125rem;
  color: var(--gray-800);
  margin-bottom: var(--space-6);
}

.setting-group {
  margin-bottom: var(--space-6);
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--gray-100);
}

.setting-group:last-of-type {
  border-bottom: none;
  margin-bottom: var(--space-4);
}

.setting-label {
  display: block;
  font-weight: 500;
  color: var(--gray-700);
  margin-bottom: var(--space-3);
}

.sub-label {
  display: block;
  font-size: 0.8125rem;
  color: var(--gray-600);
  margin-top: var(--space-3);
  margin-bottom: var(--space-2);
}

.size-presets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-3);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-lg);
  background: white;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.preset-btn:hover {
  border-color: var(--primary-300);
  background: var(--primary-50);
}

.preset-btn.active {
  border-color: var(--primary-500);
  background: var(--primary-50);
}

.preset-name {
  font-weight: 500;
  color: var(--gray-700);
  font-size: 0.875rem;
}

.preset-size {
  font-size: 0.75rem;
  color: var(--gray-500);
  margin-top: 2px;
}

.size-inputs {
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
}

.input-with-label {
  flex: 1;
}

.input-with-label label {
  display: block;
  font-size: 0.75rem;
  color: var(--gray-500);
  margin-bottom: var(--space-1);
}

.input-with-label .input {
  text-align: center;
}

.size-separator {
  color: var(--gray-400);
  font-size: 1.25rem;
  margin-bottom: var(--space-3);
}

.setting-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: var(--space-4);
}

.option-label {
  display: flex;
  flex-direction: column;
  font-size: 0.9375rem;
  color: var(--gray-700);
}

.option-hint {
  font-size: 0.75rem;
  color: var(--gray-500);
  margin-top: 2px;
}

.brand-selector {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.brand-btn {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-lg);
  background: white;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.brand-btn:hover {
  border-color: var(--primary-300);
  background: var(--primary-50);
}

.brand-btn.active {
  border-color: var(--primary-500);
  background: var(--primary-50);
}

.brand-name {
  font-weight: 500;
  color: var(--gray-700);
}

.brand-colors {
  font-size: 0.8125rem;
  color: var(--gray-500);
  padding: var(--space-1) var(--space-2);
  background: var(--gray-100);
  border-radius: var(--radius-full);
}

.brand-btn.active .brand-colors {
  background: var(--primary-100);
  color: var(--primary-700);
}

/* Mard 色号集合选择器 */
.mard-sets {
  margin-top: var(--space-3);
  padding: var(--space-3);
  background: var(--primary-50);
  border-radius: var(--radius-lg);
}

.set-selector {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-2);
}

.set-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-2);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  background: white;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.set-btn:hover {
  border-color: var(--primary-300);
}

.set-btn.active {
  border-color: var(--primary-500);
  background: white;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.2);
}

.set-count {
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--primary-600);
}

.set-name {
  font-size: 0.6875rem;
  color: var(--gray-500);
}

.slider-container {
  margin-top: var(--space-4);
}

.slider-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: var(--gray-600);
  margin-bottom: var(--space-2);
}

.slider-value {
  font-weight: 500;
  color: var(--primary-600);
}

.generate-btn {
  width: 100%;
  margin-top: var(--space-4);
}
</style>
