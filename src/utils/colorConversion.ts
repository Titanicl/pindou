import type { RGB, Lab } from '../types'

/**
 * RGB 转 XYZ 色彩空间
 */
export function rgbToXyz(rgb: RGB): { x: number; y: number; z: number } {
  let r = rgb.r / 255
  let g = rgb.g / 255
  let b = rgb.b / 255

  // sRGB 伽马校正
  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92

  r *= 100
  g *= 100
  b *= 100

  // 使用 D65 标准光源
  return {
    x: r * 0.4124564 + g * 0.3575761 + b * 0.1804375,
    y: r * 0.2126729 + g * 0.7151522 + b * 0.0721750,
    z: r * 0.0193339 + g * 0.1191920 + b * 0.9503041
  }
}

/**
 * XYZ 转 Lab 色彩空间
 */
export function xyzToLab(xyz: { x: number; y: number; z: number }): Lab {
  // D65 标准光源参考白点
  const refX = 95.047
  const refY = 100.000
  const refZ = 108.883

  let x = xyz.x / refX
  let y = xyz.y / refY
  let z = xyz.z / refZ

  const epsilon = 0.008856
  const kappa = 903.3

  x = x > epsilon ? Math.pow(x, 1 / 3) : (kappa * x + 16) / 116
  y = y > epsilon ? Math.pow(y, 1 / 3) : (kappa * y + 16) / 116
  z = z > epsilon ? Math.pow(z, 1 / 3) : (kappa * z + 16) / 116

  return {
    l: 116 * y - 16,
    a: 500 * (x - y),
    b: 200 * (y - z)
  }
}

/**
 * RGB 直接转 Lab
 */
export function rgbToLab(rgb: RGB): Lab {
  return xyzToLab(rgbToXyz(rgb))
}

/**
 * 计算 Delta E (CIE76) - 两个 Lab 颜色之间的差异
 */
export function deltaE76(lab1: Lab, lab2: Lab): number {
  return Math.sqrt(
    Math.pow(lab1.l - lab2.l, 2) +
    Math.pow(lab1.a - lab2.a, 2) +
    Math.pow(lab1.b - lab2.b, 2)
  )
}

/**
 * 计算 Delta E (CIE2000) - 更精确的颜色差异算法
 */
export function deltaE2000(lab1: Lab, lab2: Lab): number {
  const L1 = lab1.l, a1 = lab1.a, b1 = lab1.b
  const L2 = lab2.l, a2 = lab2.a, b2 = lab2.b

  const kL = 1, kC = 1, kH = 1

  const C1 = Math.sqrt(a1 * a1 + b1 * b1)
  const C2 = Math.sqrt(a2 * a2 + b2 * b2)
  const Cab = (C1 + C2) / 2

  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cab, 7) / (Math.pow(Cab, 7) + Math.pow(25, 7))))
  
  const a1p = a1 * (1 + G)
  const a2p = a2 * (1 + G)
  
  const C1p = Math.sqrt(a1p * a1p + b1 * b1)
  const C2p = Math.sqrt(a2p * a2p + b2 * b2)
  
  const h1p = Math.atan2(b1, a1p) * 180 / Math.PI + (b1 < 0 ? 360 : 0)
  const h2p = Math.atan2(b2, a2p) * 180 / Math.PI + (b2 < 0 ? 360 : 0)

  const dLp = L2 - L1
  const dCp = C2p - C1p
  
  let dhp: number
  if (C1p * C2p === 0) {
    dhp = 0
  } else if (Math.abs(h2p - h1p) <= 180) {
    dhp = h2p - h1p
  } else if (h2p - h1p > 180) {
    dhp = h2p - h1p - 360
  } else {
    dhp = h2p - h1p + 360
  }
  
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp * Math.PI / 360)

  const Lp = (L1 + L2) / 2
  const Cp = (C1p + C2p) / 2
  
  let Hp: number
  if (C1p * C2p === 0) {
    Hp = h1p + h2p
  } else if (Math.abs(h1p - h2p) <= 180) {
    Hp = (h1p + h2p) / 2
  } else if (h1p + h2p < 360) {
    Hp = (h1p + h2p + 360) / 2
  } else {
    Hp = (h1p + h2p - 360) / 2
  }

  const T = 1 - 0.17 * Math.cos((Hp - 30) * Math.PI / 180)
        + 0.24 * Math.cos(2 * Hp * Math.PI / 180)
        + 0.32 * Math.cos((3 * Hp + 6) * Math.PI / 180)
        - 0.20 * Math.cos((4 * Hp - 63) * Math.PI / 180)

  const SL = 1 + (0.015 * Math.pow(Lp - 50, 2)) / Math.sqrt(20 + Math.pow(Lp - 50, 2))
  const SC = 1 + 0.045 * Cp
  const SH = 1 + 0.015 * Cp * T

  const RT = -2 * Math.sqrt(Math.pow(Cp, 7) / (Math.pow(Cp, 7) + Math.pow(25, 7)))
        * Math.sin(60 * Math.exp(-Math.pow((Hp - 275) / 25, 2)) * Math.PI / 180)

  const dE = Math.sqrt(
    Math.pow(dLp / (kL * SL), 2) +
    Math.pow(dCp / (kC * SC), 2) +
    Math.pow(dHp / (kH * SH), 2) +
    RT * (dCp / (kC * SC)) * (dHp / (kH * SH))
  )

  return dE
}

/**
 * RGB 转 HEX
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
}

/**
 * HEX 转 RGB
 */
export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) {
    return { r: 0, g: 0, b: 0 }
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  }
}

