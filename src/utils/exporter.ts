import type { PatternData, ColorStats } from '../types'
import { rgbToHex } from './colorConversion'

/**
 * 导出为 PNG 图片
 */
export function exportToPNG(pattern: PatternData, scale: number = 20): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    const width = pattern.width * scale
    const height = pattern.height * scale
    
    canvas.width = width
    canvas.height = height
    
    // 绘制透明背景（棋盘格）
    const checkSize = Math.max(4, scale / 2)
    for (let cy = 0; cy < height; cy += checkSize) {
      for (let cx = 0; cx < width; cx += checkSize) {
        const isLight = ((Math.floor(cx / checkSize) + Math.floor(cy / checkSize)) % 2) === 0
        ctx.fillStyle = isLight ? '#F8F8F8' : '#E8E8E8'
        ctx.fillRect(cx, cy, checkSize, checkSize)
      }
    }
    
    // 绘制像素（只绘制有颜色的像素）
    for (let y = 0; y < pattern.height; y++) {
      for (let x = 0; x < pattern.width; x++) {
        const pixel = pattern.pixels[y]?.[x]
        if (pixel?.mappedColor) {
          ctx.fillStyle = rgbToHex(pixel.mappedColor.rgb)
          ctx.fillRect(x * scale, y * scale, scale, scale)
        }
      }
    }
    
    // 只在有颜色的像素周围绘制网格线
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'
    ctx.lineWidth = 1
    
    for (let y = 0; y < pattern.height; y++) {
      for (let x = 0; x < pattern.width; x++) {
        const pixel = pattern.pixels[y]?.[x]
        if (pixel?.mappedColor) {
          ctx.strokeRect(x * scale + 0.5, y * scale + 0.5, scale - 1, scale - 1)
        }
      }
    }
    
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('导出失败'))
      }
    }, 'image/png')
  })
}

/**
 * 导出为带标注的打印图纸
 */
export function exportToPrintSheet(
  pattern: PatternData,
  options: {
    cellSize?: number
    showLabels?: boolean
    showLegend?: boolean
  } = {}
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const {
      cellSize = 30,
      showLabels = true,
      showLegend = true
    } = options
    
    const margin = 40
    const legendWidth = showLegend ? 200 : 0
    
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    const patternWidth = pattern.width * cellSize
    const patternHeight = pattern.height * cellSize
    
    // 计算图例高度
    const legendItemHeight = 24
    const legendRows = Math.ceil(pattern.colorStats.length * legendItemHeight / patternHeight)
    const actualLegendWidth = legendWidth * legendRows
    
    canvas.width = patternWidth + margin * 2 + actualLegendWidth + (showLegend ? margin : 0)
    canvas.height = patternHeight + margin * 2 + 60 // 60 for title
    
    // 白色背景
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // 标题
    ctx.fillStyle = '#1C1917'
    ctx.font = 'bold 20px "Noto Sans SC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('拼豆图纸', canvas.width / 2, 35)
    ctx.font = '12px "Noto Sans SC", sans-serif'
    ctx.fillStyle = '#78716C'
    ctx.fillText(`${pattern.width} × ${pattern.height} | ${pattern.colorStats.reduce((s, c) => s + c.count, 0)} 颗`, canvas.width / 2, 52)
    
    const offsetX = margin
    const offsetY = margin + 60
    
    // 创建颜色到标签的映射（直接使用色号 ID，如 E1、H1、A23 等）
    const colorLabels = new Map<string, string>()
    pattern.colorStats.forEach((stat) => {
      colorLabels.set(stat.color.id, stat.color.id)
    })
    
    // 绘制透明区域的背景（浅灰色棋盘格）
    const checkSize = Math.max(4, cellSize / 4)
    for (let y = 0; y < pattern.height; y++) {
      for (let x = 0; x < pattern.width; x++) {
        const pixel = pattern.pixels[y]?.[x]
        if (!pixel?.mappedColor) {
          // 透明像素绘制棋盘格
          const px = offsetX + x * cellSize
          const py = offsetY + y * cellSize
          for (let cy = 0; cy < cellSize; cy += checkSize) {
            for (let cx = 0; cx < cellSize; cx += checkSize) {
              const isLight = ((Math.floor(cx / checkSize) + Math.floor(cy / checkSize)) % 2) === 0
              ctx.fillStyle = isLight ? '#F5F5F5' : '#E8E8E8'
              ctx.fillRect(px + cx, py + cy, checkSize, checkSize)
            }
          }
        }
      }
    }
    
    // 绘制有颜色的像素
    for (let y = 0; y < pattern.height; y++) {
      for (let x = 0; x < pattern.width; x++) {
        const pixel = pattern.pixels[y]?.[x]
        if (pixel?.mappedColor) {
          const px = offsetX + x * cellSize
          const py = offsetY + y * cellSize
          
          // 填充颜色
          ctx.fillStyle = rgbToHex(pixel.mappedColor.rgb)
          ctx.fillRect(px, py, cellSize, cellSize)
          
          // 绘制标签（使用真实色号，如 E1、H1）
          if (showLabels) {
            const label = colorLabels.get(pixel.mappedColor.id) || ''
            const rgb = pixel.mappedColor.rgb
            const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000
            
            ctx.fillStyle = brightness > 128 ? '#1C1917' : '#FFFFFF'
            // 根据标签长度动态调整字体大小
            const fontSize = label.length > 2 ? Math.max(7, cellSize * 0.3) : Math.max(8, cellSize * 0.35)
            ctx.font = `bold ${fontSize}px "Noto Sans SC", sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(label, px + cellSize / 2, py + cellSize / 2)
          }
        }
      }
    }
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.lineWidth = 0.5
    
    for (let x = 0; x <= pattern.width; x++) {
      const isThick = x % 5 === 0
      ctx.strokeStyle = isThick ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.2)'
      ctx.lineWidth = isThick ? 1 : 0.5
      
      ctx.beginPath()
      ctx.moveTo(offsetX + x * cellSize + 0.5, offsetY)
      ctx.lineTo(offsetX + x * cellSize + 0.5, offsetY + patternHeight)
      ctx.stroke()
    }
    
    for (let y = 0; y <= pattern.height; y++) {
      const isThick = y % 5 === 0
      ctx.strokeStyle = isThick ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.2)'
      ctx.lineWidth = isThick ? 1 : 0.5
      
      ctx.beginPath()
      ctx.moveTo(offsetX, offsetY + y * cellSize + 0.5)
      ctx.lineTo(offsetX + patternWidth, offsetY + y * cellSize + 0.5)
      ctx.stroke()
    }
    
    // 绘制边框
    ctx.strokeStyle = '#1C1917'
    ctx.lineWidth = 2
    ctx.strokeRect(offsetX, offsetY, patternWidth, patternHeight)
    
    // 绘制图例
    if (showLegend) {
      const legendX = offsetX + patternWidth + margin
      let legendY = offsetY
      
      ctx.fillStyle = '#1C1917'
      ctx.font = 'bold 14px "Noto Sans SC", sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('颜色图例', legendX, legendY - 10)
      
      pattern.colorStats.forEach((stat, index) => {
        const label = stat.color.id // 直接使用色号 ID
        const itemY = legendY + index * legendItemHeight
        
        // 颜色方块（加大一点以容纳色号）
        ctx.fillStyle = rgbToHex(stat.color.rgb)
        ctx.fillRect(legendX, itemY, 28, 18)
        ctx.strokeStyle = '#D6D3D1'
        ctx.lineWidth = 1
        ctx.strokeRect(legendX, itemY, 28, 18)
        
        // 标签（显示真实色号如 E1、H1、ZG1）
        const brightness = (stat.color.rgb.r * 299 + stat.color.rgb.g * 587 + stat.color.rgb.b * 114) / 1000
        ctx.fillStyle = brightness > 128 ? '#1C1917' : '#FFFFFF'
        ctx.font = 'bold 9px "Noto Sans SC", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(label, legendX + 14, itemY + 9)
        
        // 颜色名称和数量
        ctx.fillStyle = '#44403C'
        ctx.font = '11px "Noto Sans SC", sans-serif'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${stat.color.nameCN}`, legendX + 34, itemY + 6)
        
        ctx.fillStyle = '#78716C'
        ctx.font = '10px "Noto Sans SC", sans-serif'
        ctx.fillText(`${stat.count}颗`, legendX + 34, itemY + 16)
      })
    }
    
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('导出失败'))
      }
    }, 'image/png')
  })
}

/**
 * 导出为 JSON 数据
 */
export function exportToJSON(pattern: PatternData): string {
  const data = {
    version: '1.0',
    width: pattern.width,
    height: pattern.height,
    pixels: pattern.pixels.map(row => 
      row.map(pixel => ({
        colorId: pixel.mappedColor?.id || null,
        colorName: pixel.mappedColor?.nameCN || null,
        rgb: pixel.mappedColor?.rgb || null
      }))
    ),
    colorStats: pattern.colorStats.map(stat => ({
      colorId: stat.color.id,
      colorName: stat.color.nameCN,
      count: stat.count,
      percentage: stat.percentage
    })),
    totalBeads: pattern.colorStats.reduce((sum, stat) => sum + stat.count, 0)
  }
  
  return JSON.stringify(data, null, 2)
}

/**
 * 生成材料清单文本
 */
export function generateMaterialList(stats: ColorStats[]): string {
  const total = stats.reduce((sum, stat) => sum + stat.count, 0)
  
  let text = '═══════════════════════════════════════\n'
  text += '            拼豆材料清单\n'
  text += '═══════════════════════════════════════\n\n'
  text += `总计: ${total} 颗拼豆\n\n`
  text += '-------------------------------------------\n'
  text += '颜色                    色号        数量\n'
  text += '-------------------------------------------\n'
  
  stats.forEach(stat => {
    const name = stat.color.nameCN.padEnd(16, '　')
    const id = stat.color.id.padEnd(10, ' ')
    const count = `${stat.count}颗 (${stat.percentage.toFixed(1)}%)`
    text += `${name} ${id} ${count}\n`
  })
  
  text += '-------------------------------------------\n'
  text += '\n生成时间: ' + new Date().toLocaleString('zh-CN')
  
  return text
}

