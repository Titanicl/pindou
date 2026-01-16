<template>
  <div class="pixel-editor">
    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <div class="tool-group">
        <button
          v-for="tool in tools"
          :key="tool.id"
          class="tool-btn"
          :class="{ active: currentTool === tool.id }"
          :title="tool.name"
          @click="currentTool = tool.id"
        >
          <component :is="tool.icon" />
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="tool-group">
        <button class="tool-btn" title="撤销" :disabled="!canUndo" @click="undo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 7v6h6M21 17a9 9 0 00-9-9 9 9 0 00-6.16 2.41L3 13"/>
          </svg>
        </button>
        <button class="tool-btn" title="重做" :disabled="!canRedo" @click="redo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 7v6h-6M3 17a9 9 0 019-9 9 9 0 016.16 2.41L21 13"/>
          </svg>
        </button>
      </div>
      
      <div class="toolbar-divider"></div>
      
      <div class="zoom-controls">
        <button class="tool-btn" @click="zoomOut" :disabled="zoom <= 4">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M8 11h6"/>
          </svg>
        </button>
        <span class="zoom-value">{{ Math.round(zoom * 100) }}%</span>
        <button class="tool-btn" @click="zoomIn" :disabled="zoom >= 40">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>
          </svg>
        </button>
      </div>
      
      <div class="toolbar-spacer"></div>
      
      <div class="toggle-group">
        <button
          class="toggle-btn"
          :class="{ active: showGrid }"
          @click="showGrid = !showGrid"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18"/>
            <path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>
          </svg>
          网格
        </button>
      </div>
    </div>
    
    <!-- 画布区域 -->
    <div class="canvas-wrapper" ref="canvasWrapper">
      <div
        class="canvas-container"
        :style="canvasContainerStyle"
        @mousedown="startDrawing"
        @mousemove="draw"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"
        @contextmenu.prevent
      >
        <canvas ref="mainCanvas" class="main-canvas"></canvas>
        <canvas ref="gridCanvas" class="grid-canvas" v-show="showGrid"></canvas>
        <canvas ref="hoverCanvas" class="hover-canvas"></canvas>
      </div>
    </div>
    
    <!-- 当前颜色 -->
    <div class="current-color-bar" v-if="selectedColor">
      <div class="color-preview" :style="{ background: rgbToHex(selectedColor.rgb) }"></div>
      <div class="color-info">
        <span class="color-name">{{ selectedColor.nameCN }}</span>
        <span class="color-id">{{ selectedColor.id }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick, h, type Component } from 'vue'
import type { PatternData, PixelData, BeadColor, EditorTool } from '../types'
import { rgbToHex } from '../utils/colorConversion'
import { floodFill, calculateColorStats } from '../utils/imageProcessor'

const props = defineProps<{
  pattern: PatternData
  selectedColor: BeadColor | null
}>()

const emit = defineEmits<{
  (e: 'update:pattern', pattern: PatternData): void
  (e: 'pickColor', color: BeadColor): void
}>()

// 工具定义
const BrushIcon = {
  render: () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M9.06 11.9l8.07-8.06a2.85 2.85 0 114.03 4.03l-8.06 8.08' }),
    h('path', { d: 'M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 00-3-3.02z' })
  ])
}

const EraserIcon = {
  render: () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21' }),
    h('path', { d: 'M22 21H7M5 11l9 9' })
  ])
}

const PickerIcon = {
  render: () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'm2 22 1-1h3l9-9M3 21v-3l9-9' }),
    h('path', { d: 'm15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z' })
  ])
}

const FillIcon = {
  render: () => h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [
    h('path', { d: 'M19 11V9a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h6' }),
    h('path', { d: 'm3 9 9 9M15 21l5-5-3-3-5 5v3h3z' })
  ])
}

const tools: { id: EditorTool; name: string; icon: Component }[] = [
  { id: 'brush', name: '画笔', icon: BrushIcon },
  { id: 'eraser', name: '橡皮擦', icon: EraserIcon },
  { id: 'picker', name: '取色器', icon: PickerIcon },
  { id: 'fill', name: '填充', icon: FillIcon }
]

// 状态
const currentTool = ref<EditorTool>('brush')
const zoom = ref(12)
const showGrid = ref(true)
const isDrawing = ref(false)

// Canvas refs
const canvasWrapper = ref<HTMLDivElement>()
const mainCanvas = ref<HTMLCanvasElement>()
const gridCanvas = ref<HTMLCanvasElement>()
const hoverCanvas = ref<HTMLCanvasElement>()

// 历史记录
const history = ref<PixelData[][][]>([])
const historyIndex = ref(-1)

const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(() => historyIndex.value < history.value.length - 1)

// 本地像素数据（用于编辑）
const localPixels = ref<PixelData[][]>([])

// 初始化本地数据
watch(() => props.pattern, (newPattern) => {
  if (newPattern) {
    localPixels.value = newPattern.pixels.map(row => row.map(p => ({ ...p })))
    saveToHistory()
    // 使用 nextTick 确保 DOM 更新后再渲染
    nextTick(() => {
      renderPattern()
      setupHoverCanvas()
    })
  }
}, { immediate: true })

// 计算画布容器样式
const canvasContainerStyle = computed(() => ({
  width: `${props.pattern.width * zoom.value}px`,
  height: `${props.pattern.height * zoom.value}px`
}))

// 渲染图案
function renderPattern() {
  if (!mainCanvas.value || !localPixels.value.length) return
  
  const ctx = mainCanvas.value.getContext('2d')!
  const width = props.pattern.width
  const height = props.pattern.height
  
  mainCanvas.value.width = width * zoom.value
  mainCanvas.value.height = height * zoom.value
  
  // 绘制透明背景（棋盘格）
  const checkSize = Math.max(4, zoom.value / 2)
  for (let y = 0; y < height * zoom.value; y += checkSize) {
    for (let x = 0; x < width * zoom.value; x += checkSize) {
      const isLight = ((Math.floor(x / checkSize) + Math.floor(y / checkSize)) % 2) === 0
      ctx.fillStyle = isLight ? '#F5F5F5' : '#E0E0E0'
      ctx.fillRect(x, y, checkSize, checkSize)
    }
  }
  
  // 绘制有颜色的像素
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = localPixels.value[y]?.[x]
      if (pixel?.mappedColor) {
        ctx.fillStyle = rgbToHex(pixel.mappedColor.rgb)
        ctx.fillRect(x * zoom.value, y * zoom.value, zoom.value, zoom.value)
      }
      // 透明像素不绘制，显示棋盘格背景
    }
  }
  
  renderGrid()
}

// 渲染网格
function renderGrid() {
  if (!gridCanvas.value) return
  
  const ctx = gridCanvas.value.getContext('2d')!
  const width = props.pattern.width
  const height = props.pattern.height
  
  gridCanvas.value.width = width * zoom.value
  gridCanvas.value.height = height * zoom.value
  
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'
  ctx.lineWidth = 1
  
  // 垂直线
  for (let x = 0; x <= width; x++) {
    ctx.beginPath()
    ctx.moveTo(x * zoom.value + 0.5, 0)
    ctx.lineTo(x * zoom.value + 0.5, height * zoom.value)
    ctx.stroke()
  }
  
  // 水平线
  for (let y = 0; y <= height; y++) {
    ctx.beginPath()
    ctx.moveTo(0, y * zoom.value + 0.5)
    ctx.lineTo(width * zoom.value, y * zoom.value + 0.5)
    ctx.stroke()
  }
}

// 设置悬停画布
function setupHoverCanvas() {
  if (!hoverCanvas.value) return
  hoverCanvas.value.width = props.pattern.width * zoom.value
  hoverCanvas.value.height = props.pattern.height * zoom.value
}

// 获取像素坐标
function getPixelCoords(e: MouseEvent): { x: number; y: number } | null {
  const canvas = mainCanvas.value
  if (!canvas) return null
  
  const rect = canvas.getBoundingClientRect()
  const x = Math.floor((e.clientX - rect.left) / zoom.value)
  const y = Math.floor((e.clientY - rect.top) / zoom.value)
  
  if (x < 0 || x >= props.pattern.width || y < 0 || y >= props.pattern.height) {
    return null
  }
  
  return { x, y }
}

// 开始绘制
function startDrawing(e: MouseEvent) {
  isDrawing.value = true
  applyTool(e)
}

// 绘制
function draw(e: MouseEvent) {
  const coords = getPixelCoords(e)
  renderHover(coords)
  
  if (isDrawing.value && (currentTool.value === 'brush' || currentTool.value === 'eraser')) {
    applyTool(e)
  }
}

// 停止绘制
function stopDrawing() {
  if (isDrawing.value) {
    isDrawing.value = false
    saveToHistory()
    emitUpdate()
  }
}

// 应用工具
function applyTool(e: MouseEvent) {
  const coords = getPixelCoords(e)
  if (!coords) return
  
  switch (currentTool.value) {
    case 'brush':
      if (props.selectedColor) {
        setPixelColor(coords.x, coords.y, props.selectedColor)
      }
      break
    case 'eraser':
      // 将颜色设为白色（或透明）
      const whiteColor: BeadColor = {
        id: 'WHITE',
        name: 'White',
        nameCN: '白色',
        rgb: { r: 255, g: 255, b: 255 },
        brand: 'perler'
      }
      setPixelColor(coords.x, coords.y, whiteColor)
      break
    case 'picker':
      const pixel = localPixels.value[coords.y]?.[coords.x]
      if (pixel?.mappedColor) {
        emit('pickColor', pixel.mappedColor)
      }
      isDrawing.value = false
      break
    case 'fill':
      if (props.selectedColor) {
        localPixels.value = floodFill(localPixels.value, coords.x, coords.y, props.selectedColor)
        renderPattern()
        saveToHistory()
        emitUpdate()
      }
      isDrawing.value = false
      break
  }
}

// 设置像素颜色
function setPixelColor(x: number, y: number, color: BeadColor) {
  if (localPixels.value[y]?.[x]) {
    localPixels.value[y][x] = {
      ...localPixels.value[y][x],
      mappedColor: color
    }
    
    // 重新绘制该像素
    const ctx = mainCanvas.value?.getContext('2d')
    if (ctx) {
      ctx.fillStyle = rgbToHex(color.rgb)
      ctx.fillRect(x * zoom.value, y * zoom.value, zoom.value, zoom.value)
    }
  }
}

// 渲染悬停效果
function renderHover(coords: { x: number; y: number } | null) {
  const canvas = hoverCanvas.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  if (coords) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.lineWidth = 2
    ctx.strokeRect(
      coords.x * zoom.value + 1,
      coords.y * zoom.value + 1,
      zoom.value - 2,
      zoom.value - 2
    )
  }
}

// 保存历史
function saveToHistory() {
  // 移除当前位置之后的历史
  history.value = history.value.slice(0, historyIndex.value + 1)
  // 添加当前状态
  history.value.push(localPixels.value.map(row => row.map(p => ({ ...p }))))
  historyIndex.value = history.value.length - 1
  
  // 限制历史记录数量
  if (history.value.length > 50) {
    history.value.shift()
    historyIndex.value--
  }
}

// 撤销
function undo() {
  if (canUndo.value) {
    historyIndex.value--
    localPixels.value = history.value[historyIndex.value].map(row => row.map(p => ({ ...p })))
    renderPattern()
    emitUpdate()
  }
}

// 重做
function redo() {
  if (canRedo.value) {
    historyIndex.value++
    localPixels.value = history.value[historyIndex.value].map(row => row.map(p => ({ ...p })))
    renderPattern()
    emitUpdate()
  }
}

// 发送更新
function emitUpdate() {
  const colorStats = calculateColorStats(localPixels.value)
  emit('update:pattern', {
    ...props.pattern,
    pixels: localPixels.value,
    colorStats
  })
}

// 缩放
function zoomIn() {
  if (zoom.value < 40) {
    zoom.value += 4
    renderPattern()
    setupHoverCanvas()
  }
}

function zoomOut() {
  if (zoom.value > 4) {
    zoom.value -= 4
    renderPattern()
    setupHoverCanvas()
  }
}

// 监听缩放变化
watch(zoom, () => {
  renderPattern()
  setupHoverCanvas()
})

// 键盘快捷键
function handleKeydown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'z') {
      e.preventDefault()
      if (e.shiftKey) {
        redo()
      } else {
        undo()
      }
    }
  }
  
  // 工具切换
  switch (e.key) {
    case 'b': currentTool.value = 'brush'; break
    case 'e': currentTool.value = 'eraser'; break
    case 'i': currentTool.value = 'picker'; break
    case 'g': currentTool.value = 'fill'; break
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  // 确保初始渲染
  nextTick(() => {
    if (localPixels.value.length > 0) {
      renderPattern()
      setupHoverCanvas()
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.pixel-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--gray-50);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: white;
  border-bottom: 1px solid var(--gray-200);
}

.tool-group {
  display: flex;
  gap: var(--space-1);
}

.tool-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--gray-600);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tool-btn:hover:not(:disabled) {
  background: var(--gray-100);
  color: var(--gray-800);
}

.tool-btn.active {
  background: var(--primary-100);
  color: var(--primary-600);
}

.tool-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: var(--gray-200);
  margin: 0 var(--space-2);
}

.toolbar-spacer {
  flex: 1;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.zoom-value {
  width: 50px;
  text-align: center;
  font-size: 0.8125rem;
  color: var(--gray-600);
}

.toggle-group {
  display: flex;
  gap: var(--space-1);
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-md);
  background: white;
  font-size: 0.8125rem;
  color: var(--gray-600);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.toggle-btn:hover {
  border-color: var(--gray-300);
}

.toggle-btn.active {
  background: var(--primary-50);
  border-color: var(--primary-300);
  color: var(--primary-700);
}

.canvas-wrapper {
  flex: 1;
  overflow: auto;
  padding: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.canvas-container {
  position: relative;
  background: white;
  box-shadow: var(--shadow-lg);
  border-radius: var(--radius-sm);
  cursor: crosshair;
}

.main-canvas,
.grid-canvas,
.hover-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.grid-canvas {
  pointer-events: none;
}

.hover-canvas {
  pointer-events: none;
}

.current-color-bar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: white;
  border-top: 1px solid var(--gray-200);
}

.color-preview {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
}

.color-info {
  display: flex;
  flex-direction: column;
}

.color-name {
  font-weight: 500;
  color: var(--gray-800);
  font-size: 0.875rem;
}

.color-id {
  font-size: 0.75rem;
  color: var(--gray-500);
}
</style>

