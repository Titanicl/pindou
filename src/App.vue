<template>
  <div class="app">
    <!-- 头部 -->
    <header class="app-header">
      <div class="header-content">
        <div class="logo">
          <div class="logo-icon">
            <div class="bead bead-1"></div>
            <div class="bead bead-2"></div>
            <div class="bead bead-3"></div>
            <div class="bead bead-4"></div>
          </div>
          <h1 class="logo-text">拼豆图案生成器</h1>
        </div>
        <p class="tagline">将图片转换为拼豆图纸，开启手工创作之旅</p>
      </div>
    </header>
    
    <!-- 主内容区 -->
    <main class="app-main">
      <div class="container">
        <!-- 未生成图案时显示上传界面 -->
        <div v-if="!pattern" class="upload-section animate-slideUp">
          <div class="upload-layout">
            <div class="upload-area">
              <ImageUploader
                @imageLoaded="handleImageLoaded"
                @imageCleared="handleImageCleared"
              />
            </div>
            <div class="settings-area">
              <div class="card">
                <SettingsPanel
                  :settings="settings"
                  :hasImage="!!originalImage"
                  :isProcessing="isProcessing"
                  @update:settings="settings = $event"
                  @generate="generatePattern"
                />
              </div>
            </div>
          </div>
        </div>
        
        <!-- 生成图案后显示编辑界面 -->
        <div v-else class="editor-section animate-fadeIn">
          <!-- 顶部操作栏 -->
          <div class="editor-toolbar">
            <button class="btn btn-secondary" @click="resetPattern">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              返回重新上传
            </button>
            <div class="toolbar-spacer"></div>
            <button class="btn btn-secondary" @click="regeneratePattern">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 4v6h-6M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
              </svg>
              重新生成
            </button>
          </div>
          
          <!-- 三栏布局 -->
          <div class="editor-layout">
            <!-- 左侧色卡 -->
            <div class="panel panel-palette card">
              <ColorPalette
                :colors="currentPalette"
                :selectedColor="selectedColor"
                @select="selectedColor = $event"
              />
            </div>
            
            <!-- 中间编辑器 -->
            <div class="panel panel-editor card">
              <PixelEditor
                :pattern="pattern"
                :selectedColor="selectedColor"
                @update:pattern="pattern = $event"
                @pickColor="selectedColor = $event"
              />
            </div>
            
            <!-- 右侧统计 -->
            <div class="panel panel-stats card">
              <ColorStats
                :stats="pattern.colorStats"
                @selectColor="selectedColor = $event"
                @export="showExportModal = true"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
    
    <!-- 导出弹窗 -->
    <div v-if="showExportModal" class="modal-overlay" @click.self="showExportModal = false">
      <div class="modal animate-slideUp">
        <div class="modal-header">
          <h3>导出图案</h3>
          <button class="modal-close" @click="showExportModal = false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="export-options">
            <button class="export-option" @click="handleExport('png')">
              <div class="option-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <path d="M21 15l-5-5L5 21"/>
                </svg>
              </div>
              <div class="option-info">
                <span class="option-title">PNG 图片</span>
                <span class="option-desc">高清像素图，适合预览分享</span>
              </div>
            </button>
            
            <button class="export-option" @click="handleExport('print')">
              <div class="option-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M6 9V2h12v7"/>
                  <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
                  <rect x="6" y="14" width="12" height="8"/>
                </svg>
              </div>
              <div class="option-info">
                <span class="option-title">打印图纸</span>
                <span class="option-desc">带网格和标注，方便对照制作</span>
              </div>
            </button>
            
            <button class="export-option" @click="handleExport('json')">
              <div class="option-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <path d="M14 2v6h6M10 9l-3 3 3 3M14 9l3 3-3 3"/>
                </svg>
              </div>
              <div class="option-info">
                <span class="option-title">JSON 数据</span>
                <span class="option-desc">项目数据，可导入继续编辑</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 页脚 -->
    <footer class="app-footer">
      <p>拼豆图案生成器 &copy; 2025 | 让创意触手可及</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { PatternData, GeneratorSettings, BeadColor } from './types'
import { getColorsByBrand } from './data/beadColors'
import { getImageData, generatePattern as generatePatternFromImage } from './utils/imageProcessor'
import { exportToPNG, exportToPrintSheet, exportToJSON } from './utils/exporter'
import ImageUploader from './components/ImageUploader.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import PixelEditor from './components/PixelEditor.vue'
import ColorPalette from './components/ColorPalette.vue'
import ColorStats from './components/ColorStats.vue'

// 状态
const originalImage = ref<HTMLImageElement | null>(null)
const pattern = ref<PatternData | null>(null)
const selectedColor = ref<BeadColor | null>(null)
const isProcessing = ref(false)
const showExportModal = ref(false)

// 设置
const settings = ref<GeneratorSettings>({
  width: 29,
  height: 29,
  brand: 'mard',
  mardColorSet: '48',
  enableDithering: false,
  ditheringStrength: 0.7,
  colorLimit: 0,
  preserveAspectRatio: true,
  removeBackground: true  // 默认开启移除背景
})

// 当前色卡
const currentPalette = computed(() => {
  if (settings.value.brand === 'mard') {
    return getColorsByBrand(settings.value.brand, settings.value.mardColorSet)
  }
  return getColorsByBrand(settings.value.brand)
})

// 处理图片加载
function handleImageLoaded(img: HTMLImageElement) {
  originalImage.value = img
}

// 处理图片清除
function handleImageCleared() {
  originalImage.value = null
}

// 生成图案
function generatePattern() {
  if (!originalImage.value) return
  
  isProcessing.value = true
  
  // 使用 setTimeout 让 UI 有机会更新
  setTimeout(() => {
    try {
      const imageData = getImageData(originalImage.value!)
      const palette = settings.value.brand === 'mard' 
        ? getColorsByBrand(settings.value.brand, settings.value.mardColorSet)
        : getColorsByBrand(settings.value.brand)
      
      pattern.value = generatePatternFromImage(imageData, palette, settings.value)
      
      // 默认选中第一个颜色
      if (pattern.value.colorStats.length > 0) {
        selectedColor.value = pattern.value.colorStats[0].color
      }
    } catch (error) {
      console.error('生成失败:', error)
      alert('生成图案失败，请重试')
    } finally {
      isProcessing.value = false
    }
  }, 100)
}

// 重新生成
function regeneratePattern() {
  generatePattern()
}

// 重置
function resetPattern() {
  pattern.value = null
  selectedColor.value = null
}

// 导出
async function handleExport(format: 'png' | 'print' | 'json') {
  if (!pattern.value) return
  
  try {
    let blob: Blob
    let filename: string
    
    switch (format) {
      case 'png':
        blob = await exportToPNG(pattern.value, 20)
        filename = 'pindou-pattern.png'
        break
      case 'print':
        blob = await exportToPrintSheet(pattern.value)
        filename = 'pindou-print.png'
        break
      case 'json':
        const json = exportToJSON(pattern.value)
        blob = new Blob([json], { type: 'application/json' })
        filename = 'pindou-data.json'
        break
    }
    
    // 下载文件
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    showExportModal.value = false
  } catch (error) {
    console.error('导出失败:', error)
    alert('导出失败，请重试')
  }
}
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 头部 */
.app-header {
  padding: var(--space-8) var(--space-4);
  text-align: center;
  background: linear-gradient(135deg, 
    rgba(255, 107, 107, 0.1) 0%, 
    rgba(78, 205, 196, 0.1) 50%, 
    rgba(69, 183, 209, 0.1) 100%
  );
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.header-content {
  max-width: 600px;
  margin: 0 auto;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  margin-bottom: var(--space-3);
}

.logo-icon {
  display: grid;
  grid-template-columns: repeat(2, 16px);
  gap: 4px;
}

.bead {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  animation: beadPop 2s ease-in-out infinite;
}

.bead-1 { background: #FF6B6B; animation-delay: 0s; }
.bead-2 { background: #4ECDC4; animation-delay: 0.1s; }
.bead-3 { background: #45B7D1; animation-delay: 0.2s; }
.bead-4 { background: #96CEB4; animation-delay: 0.3s; }

@keyframes beadPop {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.logo-text {
  font-size: 2rem;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.tagline {
  color: var(--gray-600);
  font-size: 1rem;
}

/* 主内容 */
.app-main {
  flex: 1;
  padding: var(--space-8) 0;
}

/* 上传区域布局 */
.upload-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: var(--space-6);
  align-items: start;
}

@media (max-width: 900px) {
  .upload-layout {
    grid-template-columns: 1fr;
  }
}

.upload-area {
  background: white;
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-md);
}

/* 编辑器区域 */
.editor-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.toolbar-spacer {
  flex: 1;
}

.editor-layout {
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: var(--space-4);
  min-height: 600px;
}

@media (max-width: 1200px) {
  .editor-layout {
    grid-template-columns: 1fr;
  }
  
  .panel-palette,
  .panel-stats {
    max-height: 300px;
  }
}

.panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-editor {
  min-height: 500px;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
}

.modal {
  background: white;
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 480px;
  box-shadow: var(--shadow-xl);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--gray-100);
}

.modal-header h3 {
  font-size: 1.25rem;
  color: var(--gray-800);
  margin: 0;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--gray-500);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.modal-close:hover {
  background: var(--gray-100);
  color: var(--gray-700);
}

.modal-body {
  padding: var(--space-6);
}

.export-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.export-option {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-lg);
  background: white;
  cursor: pointer;
  transition: all var(--transition-fast);
  text-align: left;
}

.export-option:hover {
  border-color: var(--primary-300);
  background: var(--primary-50);
}

.option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: var(--gray-100);
  border-radius: var(--radius-lg);
  color: var(--gray-600);
  flex-shrink: 0;
}

.export-option:hover .option-icon {
  background: var(--primary-100);
  color: var(--primary-600);
}

.option-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-title {
  font-weight: 600;
  color: var(--gray-800);
}

.option-desc {
  font-size: 0.8125rem;
  color: var(--gray-500);
}

/* 页脚 */
.app-footer {
  padding: var(--space-6);
  text-align: center;
  color: var(--gray-500);
  font-size: 0.875rem;
  border-top: 1px solid var(--gray-100);
}
</style>

