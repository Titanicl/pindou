// 颜色相关类型
export interface RGB {
  r: number
  g: number
  b: number
}

export interface Lab {
  l: number
  a: number
  b: number
}

// 拼豆颜色定义
export interface BeadColor {
  id: string
  name: string
  nameCN: string
  rgb: RGB
  lab?: Lab
  brand: BeadBrand
}

// 支持的品牌
export type BeadBrand = 'mard' | 'perler' | 'artkal' | 'hama'

// Mard 色号集合
export type MardColorSet = '48' | '72' | '144' | '221'

// 品牌信息
export interface BrandInfo {
  id: BeadBrand
  name: string
  nameCN: string
  logo?: string
}

// 像素点数据
export interface PixelData {
  x: number
  y: number
  originalColor: RGB
  mappedColor: BeadColor | null
}

// 图案数据
export interface PatternData {
  width: number
  height: number
  pixels: PixelData[][]
  colorStats: ColorStats[]
}

// 颜色统计
export interface ColorStats {
  color: BeadColor
  count: number
  percentage: number
}

// 设置选项
export interface GeneratorSettings {
  width: number
  height: number
  brand: BeadBrand
  mardColorSet: MardColorSet
  enableDithering: boolean
  ditheringStrength: number
  colorLimit: number
  preserveAspectRatio: boolean
  removeBackground: boolean  // 移除背景/透明区域
}

// 画板工具类型
export type EditorTool = 'brush' | 'eraser' | 'picker' | 'fill'

// 历史记录
export interface HistoryState {
  pixels: PixelData[][]
  timestamp: number
}

// 导出格式
export type ExportFormat = 'png' | 'pdf' | 'json'

// 应用状态
export interface AppState {
  originalImage: HTMLImageElement | null
  croppedImageData: ImageData | null
  pattern: PatternData | null
  settings: GeneratorSettings
  selectedColor: BeadColor | null
  currentTool: EditorTool
  history: HistoryState[]
  historyIndex: number
  isProcessing: boolean
}

