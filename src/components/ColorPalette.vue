<template>
  <div class="color-palette">
    <div class="palette-header">
      <h4 class="palette-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="13.5" cy="6.5" r="2.5"/>
          <circle cx="17.5" cy="10.5" r="2.5"/>
          <circle cx="8.5" cy="7.5" r="2.5"/>
          <circle cx="6.5" cy="12.5" r="2.5"/>
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 011.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/>
        </svg>
        色卡
      </h4>
      <span class="color-count">{{ colors.length }} 色</span>
    </div>
    
    <!-- 搜索框 -->
    <div class="search-box">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/>
        <path d="M21 21l-4.35-4.35"/>
      </svg>
      <input
        type="text"
        v-model="searchQuery"
        placeholder="搜索颜色..."
        class="search-input"
      />
    </div>
    
    <!-- 颜色网格 -->
    <div class="color-grid">
      <button
        v-for="color in filteredColors"
        :key="color.id"
        class="color-item"
        :class="{ selected: selectedColor?.id === color.id }"
        :style="{ '--color': rgbToHex(color.rgb) }"
        :title="`${color.nameCN} (${color.id})`"
        @click="$emit('select', color)"
      >
        <div class="color-swatch"></div>
        <div class="color-check" v-if="selectedColor?.id === color.id">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </button>
    </div>
    
    <!-- 选中颜色信息 -->
    <div class="selected-info" v-if="selectedColor">
      <div class="info-swatch" :style="{ background: rgbToHex(selectedColor.rgb) }"></div>
      <div class="info-details">
        <div class="info-name">{{ selectedColor.nameCN }}</div>
        <div class="info-meta">
          <span class="info-id">{{ selectedColor.id }}</span>
          <span class="info-hex">{{ rgbToHex(selectedColor.rgb) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { BeadColor } from '../types'
import { rgbToHex } from '../utils/colorConversion'

const props = defineProps<{
  colors: BeadColor[]
  selectedColor: BeadColor | null
}>()

defineEmits<{
  (e: 'select', color: BeadColor): void
}>()

const searchQuery = ref('')

const filteredColors = computed(() => {
  if (!searchQuery.value.trim()) {
    return props.colors
  }
  
  const query = searchQuery.value.toLowerCase()
  return props.colors.filter(color => 
    color.nameCN.toLowerCase().includes(query) ||
    color.name.toLowerCase().includes(query) ||
    color.id.toLowerCase().includes(query)
  )
})
</script>

<style scoped>
.color-palette {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.palette-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--gray-100);
}

.palette-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1rem;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
}

.color-count {
  font-size: 0.8125rem;
  color: var(--gray-500);
  padding: var(--space-1) var(--space-2);
  background: var(--gray-100);
  border-radius: var(--radius-full);
}

.search-box {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--gray-100);
}

.search-box svg {
  color: var(--gray-400);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  background: none;
  font-size: 0.875rem;
  color: var(--gray-700);
  outline: none;
}

.search-input::placeholder {
  color: var(--gray-400);
}

.color-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--space-2);
  padding: var(--space-4);
  overflow-y: auto;
  align-content: start;
}

.color-item {
  position: relative;
  aspect-ratio: 1;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  padding: 0;
  transition: all var(--transition-fast);
}

.color-swatch {
  width: 100%;
  height: 100%;
  background: var(--color);
  border-radius: var(--radius-md);
  border: 2px solid transparent;
  transition: all var(--transition-fast);
}

.color-item:hover .color-swatch {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.color-item.selected .color-swatch {
  border-color: var(--gray-800);
  box-shadow: 0 0 0 2px white, 0 0 0 4px var(--gray-800);
}

.color-check {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.color-check svg {
  color: var(--gray-800);
}

.selected-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid var(--gray-100);
  background: var(--gray-50);
}

.info-swatch {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  flex-shrink: 0;
}

.info-details {
  flex: 1;
  min-width: 0;
}

.info-name {
  font-weight: 500;
  color: var(--gray-800);
  margin-bottom: 2px;
}

.info-meta {
  display: flex;
  gap: var(--space-2);
  font-size: 0.75rem;
  color: var(--gray-500);
}

.info-id {
  padding: 2px 6px;
  background: var(--gray-200);
  border-radius: var(--radius-sm);
}

.info-hex {
  font-family: monospace;
}
</style>

