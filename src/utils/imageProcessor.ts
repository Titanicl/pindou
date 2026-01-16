import type { RGB, BeadColor, PixelData, PatternData, GeneratorSettings, ColorStats } from '../types'
import { rgbToLab, deltaE2000 } from './colorConversion'

/**
 * 加载图片
 */
export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('图片加载失败'))
      img.src = e.target?.result as string
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsDataURL(file)
  })
}

/**
 * 使用最近邻插值法缩放图片
 */
export function resizeImageNearestNeighbor(
  imageData: ImageData,
  targetWidth: number,
  targetHeight: number
): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')!
  
  const newImageData = ctx.createImageData(targetWidth, targetHeight)
  const srcData = imageData.data
  const dstData = newImageData.data
  
  const xRatio = imageData.width / targetWidth
  const yRatio = imageData.height / targetHeight

  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const srcX = Math.floor(x * xRatio)
      const srcY = Math.floor(y * yRatio)
      
      const srcIdx = (srcY * imageData.width + srcX) * 4
      const dstIdx = (y * targetWidth + x) * 4
      
      dstData[dstIdx] = srcData[srcIdx]
      dstData[dstIdx + 1] = srcData[srcIdx + 1]
      dstData[dstIdx + 2] = srcData[srcIdx + 2]
      dstData[dstIdx + 3] = srcData[srcIdx + 3]
    }
  }
  
  return newImageData
}

/**
 * 获取图片的 ImageData
 */
export function getImageData(img: HTMLImageElement): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, img.width, img.height)
}

/**
 * 找到最接近的拼豆颜色
 */
export function findClosestBeadColor(rgb: RGB, palette: BeadColor[]): BeadColor {
  const lab = rgbToLab(rgb)
  let minDistance = Infinity
  let closestColor = palette[0]
  
  for (const beadColor of palette) {
    const beadLab = beadColor.lab || rgbToLab(beadColor.rgb)
    const distance = deltaE2000(lab, beadLab)
    
    if (distance < minDistance) {
      minDistance = distance
      closestColor = beadColor
    }
  }
  
  return closestColor
}

/**
 * 检测像素是否为透明或背景色
 */
function isTransparentOrBackground(
  imageData: ImageData,
  x: number,
  y: number,
  bgColor: RGB | null,
  threshold: number = 30
): boolean {
  const idx = (y * imageData.width + x) * 4
  const alpha = imageData.data[idx + 3]
  
  // Alpha 通道透明度检测（小于 128 视为透明）
  if (alpha < 128) {
    return true
  }
  
  // 背景色检测
  if (bgColor) {
    const r = imageData.data[idx]
    const g = imageData.data[idx + 1]
    const b = imageData.data[idx + 2]
    
    const distance = Math.sqrt(
      Math.pow(r - bgColor.r, 2) +
      Math.pow(g - bgColor.g, 2) +
      Math.pow(b - bgColor.b, 2)
    )
    
    return distance < threshold
  }
  
  return false
}

/**
 * 自动检测背景色（取四个角落的主要颜色）
 */
export function detectBackgroundColor(imageData: ImageData): RGB | null {
  const width = imageData.width
  const height = imageData.height
  const corners: RGB[] = []
  
  // 取四个角落的颜色
  const positions = [
    [0, 0], [width - 1, 0],
    [0, height - 1], [width - 1, height - 1]
  ]
  
  for (const [x, y] of positions) {
    const idx = (y * width + x) * 4
    const alpha = imageData.data[idx + 3]
    
    // 如果角落是透明的，说明图片本身有透明通道
    if (alpha < 128) {
      return null
    }
    
    corners.push({
      r: imageData.data[idx],
      g: imageData.data[idx + 1],
      b: imageData.data[idx + 2]
    })
  }
  
  // 检查四个角落颜色是否相近（判断是否有统一背景）
  const firstCorner = corners[0]
  let isSimilar = true
  
  for (let i = 1; i < corners.length; i++) {
    const distance = Math.sqrt(
      Math.pow(corners[i].r - firstCorner.r, 2) +
      Math.pow(corners[i].g - firstCorner.g, 2) +
      Math.pow(corners[i].b - firstCorner.b, 2)
    )
    if (distance > 50) {
      isSimilar = false
      break
    }
  }
  
  // 如果四角颜色相似，返回平均色作为背景色
  if (isSimilar) {
    return {
      r: Math.round(corners.reduce((s, c) => s + c.r, 0) / 4),
      g: Math.round(corners.reduce((s, c) => s + c.g, 0) / 4),
      b: Math.round(corners.reduce((s, c) => s + c.b, 0) / 4)
    }
  }
  
  return null
}

/**
 * Floyd-Steinberg 抖动算法
 */
export function applyFloydSteinbergDithering(
  imageData: ImageData,
  palette: BeadColor[],
  strength: number = 1,
  removeBackground: boolean = false,
  bgColor: RGB | null = null
): PixelData[][] {
  const width = imageData.width
  const height = imageData.height
  const data = new Float32Array(imageData.data.length)
  
  // 复制数据为浮点数以便于处理
  for (let i = 0; i < imageData.data.length; i++) {
    data[i] = imageData.data[i]
  }
  
  const pixels: PixelData[][] = []
  
  for (let y = 0; y < height; y++) {
    pixels[y] = []
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      
      // 检查是否为透明/背景像素
      if (removeBackground && isTransparentOrBackground(imageData, x, y, bgColor)) {
        pixels[y][x] = {
          x,
          y,
          originalColor: { r: 0, g: 0, b: 0 },
          mappedColor: null
        }
        continue
      }
      
      const oldR = Math.max(0, Math.min(255, data[idx]))
      const oldG = Math.max(0, Math.min(255, data[idx + 1]))
      const oldB = Math.max(0, Math.min(255, data[idx + 2]))
      
      const originalColor: RGB = { r: oldR, g: oldG, b: oldB }
      const mappedColor = findClosestBeadColor(originalColor, palette)
      
      const errR = (oldR - mappedColor.rgb.r) * strength
      const errG = (oldG - mappedColor.rgb.g) * strength
      const errB = (oldB - mappedColor.rgb.b) * strength
      
      // 扩散误差到相邻像素
      const diffuseError = (dx: number, dy: number, factor: number) => {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nidx = (ny * width + nx) * 4
          data[nidx] += errR * factor
          data[nidx + 1] += errG * factor
          data[nidx + 2] += errB * factor
        }
      }
      
      diffuseError(1, 0, 7 / 16)
      diffuseError(-1, 1, 3 / 16)
      diffuseError(0, 1, 5 / 16)
      diffuseError(1, 1, 1 / 16)
      
      pixels[y][x] = {
        x,
        y,
        originalColor: {
          r: imageData.data[idx],
          g: imageData.data[idx + 1],
          b: imageData.data[idx + 2]
        },
        mappedColor
      }
    }
  }
  
  return pixels
}

/**
 * 简单颜色映射（无抖动）
 */
export function simpleColorMapping(
  imageData: ImageData,
  palette: BeadColor[],
  removeBackground: boolean = false,
  bgColor: RGB | null = null
): PixelData[][] {
  const width = imageData.width
  const height = imageData.height
  const pixels: PixelData[][] = []
  
  for (let y = 0; y < height; y++) {
    pixels[y] = []
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      
      // 检查是否为透明/背景像素
      if (removeBackground) {
        const alpha = imageData.data[idx + 3]
        
        // Alpha 通道透明度检测
        if (alpha < 128) {
          pixels[y][x] = {
            x,
            y,
            originalColor: { r: 0, g: 0, b: 0 },
            mappedColor: null
          }
          continue
        }
        
        // 背景色检测
        if (bgColor) {
          const r = imageData.data[idx]
          const g = imageData.data[idx + 1]
          const b = imageData.data[idx + 2]
          
          const distance = Math.sqrt(
            Math.pow(r - bgColor.r, 2) +
            Math.pow(g - bgColor.g, 2) +
            Math.pow(b - bgColor.b, 2)
          )
          
          if (distance < 30) {
            pixels[y][x] = {
              x,
              y,
              originalColor: { r, g, b },
              mappedColor: null
            }
            continue
          }
        }
      }
      
      const originalColor: RGB = {
        r: imageData.data[idx],
        g: imageData.data[idx + 1],
        b: imageData.data[idx + 2]
      }
      
      const mappedColor = findClosestBeadColor(originalColor, palette)
      
      pixels[y][x] = {
        x,
        y,
        originalColor,
        mappedColor
      }
    }
  }
  
  return pixels
}

/**
 * 统计颜色使用情况
 */
export function calculateColorStats(pixels: PixelData[][]): ColorStats[] {
  const colorCount = new Map<string, { color: BeadColor; count: number }>()
  let totalPixels = 0
  
  for (const row of pixels) {
    for (const pixel of row) {
      if (pixel.mappedColor) {
        const key = pixel.mappedColor.id
        const existing = colorCount.get(key)
        if (existing) {
          existing.count++
        } else {
          colorCount.set(key, { color: pixel.mappedColor, count: 1 })
        }
        totalPixels++
      }
    }
  }
  
  const stats: ColorStats[] = []
  for (const { color, count } of colorCount.values()) {
    stats.push({
      color,
      count,
      percentage: (count / totalPixels) * 100
    })
  }
  
  // 按数量降序排序
  stats.sort((a, b) => b.count - a.count)
  
  return stats
}

/**
 * 生成拼豆图案
 */
export function generatePattern(
  imageData: ImageData,
  palette: BeadColor[],
  settings: GeneratorSettings
): PatternData {
  // 计算目标尺寸
  let targetWidth = settings.width
  let targetHeight = settings.height
  
  if (settings.preserveAspectRatio) {
    const aspectRatio = imageData.width / imageData.height
    if (aspectRatio > 1) {
      targetHeight = Math.round(targetWidth / aspectRatio)
    } else {
      targetWidth = Math.round(targetHeight * aspectRatio)
    }
  }
  
  // 缩放图片
  const resized = resizeImageNearestNeighbor(imageData, targetWidth, targetHeight)
  
  // 检测背景色（如果启用移除背景）
  let bgColor: RGB | null = null
  if (settings.removeBackground) {
    bgColor = detectBackgroundColor(resized)
  }
  
  // 颜色映射
  let pixels: PixelData[][]
  if (settings.enableDithering) {
    pixels = applyFloydSteinbergDithering(resized, palette, settings.ditheringStrength, settings.removeBackground, bgColor)
  } else {
    pixels = simpleColorMapping(resized, palette, settings.removeBackground, bgColor)
  }
  
  // 统计颜色
  const colorStats = calculateColorStats(pixels)
  
  return {
    width: targetWidth,
    height: targetHeight,
    pixels,
    colorStats
  }
}

/**
 * 裁剪图片
 */
export function cropImage(
  img: HTMLImageElement,
  cropX: number,
  cropY: number,
  cropWidth: number,
  cropHeight: number
): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = cropWidth
  canvas.height = cropHeight
  const ctx = canvas.getContext('2d')!
  
  ctx.drawImage(
    img,
    cropX, cropY, cropWidth, cropHeight,
    0, 0, cropWidth, cropHeight
  )
  
  return ctx.getImageData(0, 0, cropWidth, cropHeight)
}

/**
 * 填充相同颜色区域 (Flood Fill)
 */
export function floodFill(
  pixels: PixelData[][],
  startX: number,
  startY: number,
  newColor: BeadColor
): PixelData[][] {
  const height = pixels.length
  const width = pixels[0].length
  
  const targetColor = pixels[startY][startX].mappedColor
  if (!targetColor || targetColor.id === newColor.id) {
    return pixels
  }
  
  const newPixels = pixels.map(row => row.map(p => ({ ...p })))
  const stack: [number, number][] = [[startX, startY]]
  const visited = new Set<string>()
  
  while (stack.length > 0) {
    const [x, y] = stack.pop()!
    const key = `${x},${y}`
    
    if (visited.has(key)) continue
    if (x < 0 || x >= width || y < 0 || y >= height) continue
    
    const pixel = newPixels[y][x]
    if (!pixel.mappedColor || pixel.mappedColor.id !== targetColor.id) continue
    
    visited.add(key)
    newPixels[y][x] = { ...pixel, mappedColor: newColor }
    
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
  
  return newPixels
}

