<template>
  <div class="color-stats">
    <div class="stats-header">
      <h4 class="stats-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 3v18h18"/>
          <path d="M18 17V9M13 17V5M8 17v-3"/>
        </svg>
        颜色统计
      </h4>
      <span class="total-beads">共 {{ totalBeads }} 颗</span>
    </div>
    
    <div class="stats-list">
      <div
        v-for="stat in stats"
        :key="stat.color.id"
        class="stat-item"
        @click="$emit('selectColor', stat.color)"
      >
        <div class="stat-color" :style="{ background: rgbToHex(stat.color.rgb) }"></div>
        <div class="stat-info">
          <div class="stat-name">{{ stat.color.nameCN }}</div>
          <div class="stat-id">{{ stat.color.id }}</div>
        </div>
        <div class="stat-count">
          <span class="count-number">{{ stat.count }}</span>
          <span class="count-percent">{{ stat.percentage.toFixed(1) }}%</span>
        </div>
        <div class="stat-bar">
          <div class="stat-bar-fill" :style="{ width: stat.percentage + '%', background: rgbToHex(stat.color.rgb) }"></div>
        </div>
      </div>
    </div>
    
    <div class="stats-actions">
      <button class="btn btn-secondary" @click="copyToClipboard">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
        </svg>
        复制清单
      </button>
      <button class="btn btn-accent" @click="$emit('export')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
        </svg>
        导出
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ColorStats, BeadColor } from '../types'
import { rgbToHex } from '../utils/colorConversion'

const props = defineProps<{
  stats: ColorStats[]
}>()

defineEmits<{
  (e: 'selectColor', color: BeadColor): void
  (e: 'export'): void
}>()

const totalBeads = computed(() => {
  return props.stats.reduce((sum, stat) => sum + stat.count, 0)
})

async function copyToClipboard() {
  const text = props.stats.map(stat => 
    `${stat.color.nameCN} (${stat.color.id}): ${stat.count}颗`
  ).join('\n')
  
  const header = `拼豆材料清单\n总计: ${totalBeads.value}颗\n${'='.repeat(30)}\n`
  
  try {
    await navigator.clipboard.writeText(header + text)
    alert('清单已复制到剪贴板！')
  } catch (err) {
    console.error('复制失败:', err)
  }
}
</script>

<style scoped>
.color-stats {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.stats-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--gray-100);
}

.stats-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1rem;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
}

.total-beads {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--primary-600);
  padding: var(--space-1) var(--space-3);
  background: var(--primary-50);
  border-radius: var(--radius-full);
}

.stats-list {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-2);
}

.stat-item {
  display: grid;
  grid-template-columns: 32px 1fr auto;
  grid-template-rows: auto auto;
  gap: var(--space-2) var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.stat-item:hover {
  background: var(--gray-50);
}

.stat-color {
  grid-row: span 2;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  align-self: center;
}

.stat-info {
  min-width: 0;
}

.stat-name {
  font-weight: 500;
  color: var(--gray-800);
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-id {
  font-size: 0.75rem;
  color: var(--gray-500);
}

.stat-count {
  text-align: right;
}

.count-number {
  font-weight: 600;
  color: var(--gray-800);
  font-size: 0.9375rem;
}

.count-percent {
  font-size: 0.75rem;
  color: var(--gray-500);
  margin-left: var(--space-1);
}

.stat-bar {
  grid-column: 2 / -1;
  height: 4px;
  background: var(--gray-100);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--transition-normal);
}

.stats-actions {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-4);
  border-top: 1px solid var(--gray-100);
}

.stats-actions .btn {
  flex: 1;
}
</style>

