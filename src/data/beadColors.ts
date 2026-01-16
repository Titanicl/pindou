import type { BeadColor, BrandInfo, BeadBrand, MardColorSet } from '../types'
import { rgbToLab } from '../utils/colorConversion'

// 品牌信息
export const brands: BrandInfo[] = [
  { id: 'mard', name: 'Mard', nameCN: 'MARD 马德豆' },
  { id: 'perler', name: 'Perler', nameCN: 'Perler 拍拍豆' },
  { id: 'artkal', name: 'Artkal', nameCN: 'Artkal 艾特豆' },
  { id: 'hama', name: 'Hama', nameCN: 'Hama 丹麦豆' }
]

// MARD 293色完整配色表（来自官方色卡）
const mardColorMap: Record<string, string> = {
  "A1": "#FAF4C8", "A2": "#FFFFD5", "A3": "#FEFF8B", "A4": "#FBED56", "A5": "#F4D738",
  "A6": "#FEAC4C", "A7": "#FE8B4C", "A8": "#FFDA45", "A9": "#FF995B", "A10": "#F77C31",
  "A11": "#FFDD99", "A12": "#FE9F72", "A13": "#FFC365", "A14": "#FD543D", "A15": "#FFF365",
  "A16": "#FFFF9F", "A17": "#FFE36E", "A18": "#FEBE7D", "A19": "#FD7C72", "A20": "#FFD568",
  "A21": "#FFE395", "A22": "#F4F57D", "A23": "#E6C9B7", "A24": "#F7F8A2", "A25": "#FFD67D",
  "A26": "#FFC830",
  "B1": "#E6EE31", "B2": "#63F347", "B3": "#9EF780", "B4": "#5DE035", "B5": "#35E352",
  "B6": "#65E2A6", "B7": "#3DAF80", "B8": "#1C9C4F", "B9": "#27523A", "B10": "#95D3C2",
  "B11": "#5D722A", "B12": "#166F41", "B13": "#CAEB7B", "B14": "#ADE946", "B15": "#2E5132",
  "B16": "#C5ED9C", "B17": "#9BB13A", "B18": "#E6EE49", "B19": "#24B88C", "B20": "#C2F0CC",
  "B21": "#156A6B", "B22": "#0B3C43", "B23": "#303A21", "B24": "#EEFCA5", "B25": "#4E846D",
  "B26": "#8D7A35", "B27": "#CCE1AF", "B28": "#9EE5B9", "B29": "#C5E254", "B30": "#E2FCB1",
  "B31": "#B0E792", "B32": "#9CAB5A",
  "C1": "#E8FFE7", "C2": "#A9F9FC", "C3": "#A0E2FB", "C4": "#41CCFF", "C5": "#01ACEB",
  "C6": "#50AAF0", "C7": "#3677D2", "C8": "#0F54C0", "C9": "#324BCA", "C10": "#3EBCE2",
  "C11": "#28DDDE", "C12": "#1C334D", "C13": "#CDE8FF", "C14": "#D5FDFF", "C15": "#22C4C6",
  "C16": "#1557A8", "C17": "#04D1F6", "C18": "#1D3344", "C19": "#1887A2", "C20": "#176DAF",
  "C21": "#BEDDFF", "C22": "#67B4BE", "C23": "#C8E2FF", "C24": "#7CC4FF", "C25": "#A9E5E5",
  "C26": "#3CAED8", "C27": "#D3DFFA", "C28": "#BBCFED", "C29": "#34488E",
  "D1": "#AEB4F2", "D2": "#858EDD", "D3": "#2F54AF", "D4": "#182A84", "D5": "#B843C5",
  "D6": "#AC7BDE", "D7": "#8854B3", "D8": "#E2D3FF", "D9": "#D5B9F8", "D10": "#361B51",
  "D11": "#B9BAE1", "D12": "#DE9AD4", "D13": "#B90095", "D14": "#8B279B", "D15": "#2F1F90",
  "D16": "#E3E1EE", "D17": "#C4D4F6", "D18": "#A45EC7", "D19": "#D8C3D7", "D20": "#9C32B2",
  "D21": "#9A009B", "D22": "#333A95", "D23": "#EBDAFC", "D24": "#7786E5", "D25": "#494FC7",
  "D26": "#DFC2F8",
  "E1": "#FDD3CC", "E2": "#FEC0DF", "E3": "#FFB7E7", "E4": "#E8649E", "E5": "#F551A2",
  "E6": "#F13D74", "E7": "#C63478", "E8": "#FFDBE9", "E9": "#E970CC", "E10": "#D33793",
  "E11": "#FCDDD2", "E12": "#F78FC3", "E13": "#B5006D", "E14": "#FFD1BA", "E15": "#F8C7C9",
  "E16": "#FFF3EB", "E17": "#FFE2EA", "E18": "#FFC7DB", "E19": "#FEBAD5", "E20": "#D8C7D1",
  "E21": "#BD9DA1", "E22": "#B785A1", "E23": "#937A8D", "E24": "#FFFF00",
  "F1": "#FD957B", "F2": "#FC3D46", "F3": "#F74941", "F4": "#FC283C", "F5": "#E7002F",
  "F6": "#943630", "F7": "#971937", "F8": "#BC0028", "F9": "#E2677A", "F10": "#8A4526",
  "F11": "#5A2121", "F12": "#FD4E6A", "F13": "#F35744", "F14": "#FFA9AD", "F15": "#D30022",
  "F16": "#FEC2A6", "F17": "#E69C79", "F18": "#D37C46", "F19": "#C1444A", "F20": "#CD9391",
  "F21": "#F7B4C6", "F22": "#FDC0D0", "F23": "#F67E66", "F24": "#E698AA", "F25": "#E54B4F",
  "G1": "#FFE2CE", "G2": "#FFC4AA", "G3": "#F4C3A5", "G4": "#E1B383", "G5": "#EDB045",
  "G6": "#E99C17", "G7": "#9D5B3E", "G8": "#753B32", "G9": "#E6B483", "G10": "#D98C39",
  "G11": "#E0C593", "G12": "#FFC890", "G13": "#B7714A", "G14": "#8D614C", "G15": "#FCF9E0",
  "G16": "#F2D9BA", "G17": "#7B524B", "G18": "#FFE4CC", "G19": "#E07935", "G20": "#A94023",
  "G21": "#B88558",
  "H1": "#FDFBFF", "H2": "#FEFFFF", "H3": "#B6B1BA", "H4": "#89858C", "H5": "#48464E",
  "H6": "#2F2B2F", "H7": "#000000", "H8": "#E7D6DB", "H9": "#EDEDED", "H10": "#EEE9EA",
  "H11": "#CECDD5", "H12": "#FFF5ED", "H13": "#F5ECD2", "H14": "#CFD7D3", "H15": "#98A6A8",
  "H16": "#1D1414", "H17": "#F1EDED", "H18": "#FFFDF0", "H19": "#F6EFE2", "H20": "#949FA3",
  "H21": "#FFFBE1", "H22": "#CACAD4", "H23": "#9A9D94",
  "M1": "#BCC6B8", "M2": "#8AA386", "M3": "#697D80", "M4": "#E3D2BC", "M5": "#D0CCAA",
  "M6": "#B0A782", "M7": "#B4A497", "M8": "#B38281", "M9": "#A58767", "M10": "#C5B2BC",
  "M11": "#9F7594", "M12": "#644749", "M13": "#D19066", "M14": "#C77362", "M15": "#757D7B",
  "P1": "#FCF7F8", "P2": "#B0A9AC", "P3": "#AFDCAB", "P4": "#FEA49F", "P5": "#EE8C3E",
  "P6": "#5FD0A7", "P7": "#EB9270", "P8": "#F0D958", "P9": "#D9D9D9", "P10": "#D9C7EA",
  "P11": "#F3ECC9", "P12": "#E6EEF2", "P13": "#AACBEF", "P14": "#3376B0", "P15": "#668575",
  "P16": "#FEBF45", "P17": "#FEA324", "P18": "#FEB89F", "P19": "#FFE0E9", "P20": "#FEBECF",
  "P21": "#ECBEBF", "P22": "#E4A89F", "P23": "#A56268",
  "Q1": "#F2A5E8", "Q2": "#E9EC91", "Q3": "#FFFF00", "Q4": "#FFEBFA", "Q5": "#76CEDE",
  "R1": "#D50D21", "R2": "#F92F83", "R3": "#FD8324", "R4": "#F8EC31", "R5": "#35C75B",
  "R6": "#23B891", "R7": "#19779D", "R8": "#1A60C3", "R9": "#9A56B4", "R10": "#FFDB4C",
  "R11": "#FFEBFA", "R12": "#D8D5CE", "R13": "#55514C", "R14": "#9FE4DF", "R15": "#77CEE9",
  "R16": "#3ECFCA", "R17": "#4A867A", "R18": "#7FCD9D", "R19": "#CDE55D", "R20": "#E8C7B4",
  "R21": "#AD6F3C", "R22": "#6C372F", "R23": "#FEB872", "R24": "#F3C1C0", "R25": "#C9675E",
  "R26": "#D293BE", "R27": "#EA8CB1", "R28": "#9C87D6",
  "T1": "#FFFFFF",
  "Y1": "#FD6FB4", "Y2": "#FEB481", "Y3": "#D7FAA0", "Y4": "#8BDBFA", "Y5": "#E987EA",
  "ZG1": "#DAABB3", "ZG2": "#D6AA87", "ZG3": "#C1BD8D", "ZG4": "#96B69F", "ZG5": "#849DC6",
  "ZG6": "#94BFE2", "ZG7": "#E2A9D2", "ZG8": "#AB91C0"
}

// 颜色中文名称映射
const mardColorNames: Record<string, string> = {
  // A系列 - 黄橙色系
  "A1": "浅黄", "A2": "象牙白", "A3": "柠檬黄", "A4": "金黄", "A5": "橙黄",
  "A6": "橙色", "A7": "深橙", "A8": "向日葵黄", "A9": "杏橙", "A10": "胡萝卜橙",
  "A11": "奶油黄", "A12": "肉橙", "A13": "芒果黄", "A14": "珊瑚红", "A15": "鲜黄",
  "A16": "淡黄", "A17": "蛋黄", "A18": "杏色", "A19": "桃红", "A20": "蜜黄",
  "A21": "米黄", "A22": "柠绿", "A23": "肤色浅", "A24": "淡柠黄", "A25": "浅橙黄",
  "A26": "金橙",
  // B系列 - 绿色系
  "B1": "黄绿", "B2": "荧光绿", "B3": "浅绿", "B4": "草绿", "B5": "翠绿",
  "B6": "薄荷绿", "B7": "青绿", "B8": "深翠绿", "B9": "墨绿", "B10": "湖绿",
  "B11": "橄榄绿", "B12": "森林绿", "B13": "嫩绿", "B14": "青柠", "B15": "松绿",
  "B16": "浅草绿", "B17": "苔藓绿", "B18": "柠檬绿", "B19": "孔雀绿", "B20": "薄荷白",
  "B21": "深青", "B22": "墨青", "B23": "暗绿", "B24": "淡柠绿", "B25": "灰绿",
  "B26": "橄榄褐", "B27": "淡绿", "B28": "春绿", "B29": "荧黄绿", "B30": "嫩芽绿",
  "B31": "浅翠绿", "B32": "灰橄榄",
  // C系列 - 蓝青色系
  "C1": "薄荷白", "C2": "冰蓝", "C3": "天蓝", "C4": "晴空蓝", "C5": "湖蓝",
  "C6": "天际蓝", "C7": "钴蓝", "C8": "宝蓝", "C9": "深蓝", "C10": "青蓝",
  "C11": "青绿蓝", "C12": "藏青", "C13": "浅天蓝", "C14": "冰晶蓝", "C15": "孔雀蓝",
  "C16": "深宝蓝", "C17": "荧光蓝", "C18": "深藏青", "C19": "海洋蓝", "C20": "深海蓝",
  "C21": "淡蓝", "C22": "灰蓝", "C23": "雾蓝", "C24": "晴蓝", "C25": "淡青",
  "C26": "水蓝", "C27": "雾白蓝", "C28": "浅雾蓝", "C29": "靛蓝",
  // D系列 - 紫色系
  "D1": "淡紫", "D2": "紫罗兰", "D3": "皇家蓝", "D4": "深靛蓝", "D5": "洋红紫",
  "D6": "薰衣草紫", "D7": "深紫", "D8": "淡薰衣草", "D9": "浅紫", "D10": "深葡萄紫",
  "D11": "灰紫", "D12": "粉紫", "D13": "玫红", "D14": "深玫红", "D15": "深靛紫",
  "D16": "雾紫", "D17": "淡蓝紫", "D18": "兰紫", "D19": "藕粉紫", "D20": "紫红",
  "D21": "深紫红", "D22": "藏蓝紫", "D23": "淡粉紫", "D24": "蓝紫", "D25": "深蓝紫",
  "D26": "浅紫粉",
  // E系列 - 粉色系
  "E1": "浅粉", "E2": "粉红", "E3": "荧光粉", "E4": "玫粉", "E5": "亮粉",
  "E6": "桃红", "E7": "深桃红", "E8": "淡粉", "E9": "亮玫红", "E10": "玫瑰红",
  "E11": "肉粉", "E12": "粉玫", "E13": "深玫红", "E14": "杏粉", "E15": "浅玫粉",
  "E16": "奶白粉", "E17": "淡玫粉", "E18": "浅桃粉", "E19": "粉桃", "E20": "灰粉",
  "E21": "灰玫", "E22": "藕荷", "E23": "暗藕", "E24": "荧光黄",
  // F系列 - 红色系
  "F1": "浅珊瑚", "F2": "正红", "F3": "朱红", "F4": "鲜红", "F5": "深红",
  "F6": "暗红", "F7": "酒红", "F8": "深酒红", "F9": "浅玫红", "F10": "棕红",
  "F11": "深棕红", "F12": "粉红", "F13": "橙红", "F14": "浅粉红", "F15": "深正红",
  "F16": "肉粉", "F17": "肤棕", "F18": "橙棕", "F19": "砖红", "F20": "灰粉红",
  "F21": "淡粉红", "F22": "浅粉", "F23": "珊瑚橙", "F24": "灰玫红", "F25": "亮红",
  // G系列 - 棕色系
  "G1": "浅肤", "G2": "肤色", "G3": "浅棕肤", "G4": "沙棕", "G5": "金棕",
  "G6": "橙棕", "G7": "深棕", "G8": "咖啡棕", "G9": "浅沙棕", "G10": "焦糖棕",
  "G11": "奶棕", "G12": "杏棕", "G13": "红棕", "G14": "暗棕", "G15": "奶白",
  "G16": "米棕", "G17": "深咖", "G18": "浅杏", "G19": "橙褐", "G20": "深红棕",
  "G21": "驼棕",
  // H系列 - 黑白灰
  "H1": "纯白", "H2": "亮白", "H3": "浅灰", "H4": "中灰", "H5": "深灰",
  "H6": "炭灰", "H7": "纯黑", "H8": "灰粉", "H9": "银灰", "H10": "米白",
  "H11": "雾灰", "H12": "暖白", "H13": "象牙", "H14": "青灰", "H15": "灰蓝",
  "H16": "黑棕", "H17": "冷白", "H18": "奶白", "H19": "暖米", "H20": "冷灰",
  "H21": "米黄", "H22": "紫灰", "H23": "橄榄灰",
  // M系列 - 莫兰迪色
  "M1": "灰绿", "M2": "苔绿", "M3": "雾蓝灰", "M4": "米灰", "M5": "灰卡其",
  "M6": "橄榄灰", "M7": "灰棕", "M8": "灰玫红", "M9": "沙褐", "M10": "灰粉紫",
  "M11": "紫灰", "M12": "深灰棕", "M13": "肉橙", "M14": "珊瑚棕", "M15": "青灰",
  // P系列 - 珠光/马卡龙
  "P1": "珠光白", "P2": "珠光灰", "P3": "马卡龙绿", "P4": "马卡龙橙", "P5": "马卡龙橙黄",
  "P6": "马卡龙青", "P7": "马卡龙杏", "P8": "马卡龙黄", "P9": "马卡龙灰", "P10": "马卡龙紫",
  "P11": "马卡龙米", "P12": "马卡龙蓝白", "P13": "马卡龙蓝", "P14": "马卡龙深蓝", "P15": "马卡龙灰绿",
  "P16": "马卡龙金黄", "P17": "马卡龙橙", "P18": "马卡龙肤", "P19": "马卡龙粉", "P20": "马卡龙玫粉",
  "P21": "马卡龙灰粉", "P22": "马卡龙肉粉", "P23": "马卡龙酒红",
  // Q系列 - 荧光色
  "Q1": "荧光粉", "Q2": "荧光黄绿", "Q3": "荧光黄", "Q4": "荧光浅粉", "Q5": "荧光青",
  // R系列 - 亮色系
  "R1": "亮红", "R2": "亮粉红", "R3": "亮橙", "R4": "亮黄", "R5": "亮绿",
  "R6": "亮青绿", "R7": "亮青蓝", "R8": "亮蓝", "R9": "亮紫", "R10": "亮金黄",
  "R11": "亮粉白", "R12": "亮米灰", "R13": "亮深灰", "R14": "亮青", "R15": "亮天蓝",
  "R16": "亮孔雀蓝", "R17": "亮墨绿", "R18": "亮草绿", "R19": "亮柠绿", "R20": "亮肤",
  "R21": "亮棕", "R22": "亮咖啡", "R23": "亮杏橙", "R24": "亮粉肤", "R25": "亮砖红",
  "R26": "亮粉紫", "R27": "亮玫粉", "R28": "亮蓝紫",
  // T系列
  "T1": "透明白",
  // Y系列 - 夜光色
  "Y1": "夜光粉", "Y2": "夜光橙", "Y3": "夜光绿", "Y4": "夜光蓝", "Y5": "夜光紫",
  // ZG系列 - 珠光色
  "ZG1": "珠光粉", "ZG2": "珠光棕", "ZG3": "珠光黄绿", "ZG4": "珠光绿", "ZG5": "珠光蓝",
  "ZG6": "珠光天蓝", "ZG7": "珠光紫粉", "ZG8": "珠光紫"
}

// 预设色号列表
// 48色入门版 - 覆盖基本色系
const mard48Colors = [
  // 基础色
  "H1", "H7", "H3", "H4", "H5",
  // 红色系
  "F4", "F5", "F2", "F19",
  // 橙色系
  "A6", "A7", "A10",
  // 黄色系
  "A4", "A5", "A8", "A15",
  // 绿色系
  "B4", "B5", "B8", "B12", "B1",
  // 蓝色系
  "C4", "C5", "C8", "C9", "C12",
  // 紫色系
  "D2", "D5", "D7", "D13",
  // 粉色系
  "E1", "E4", "E5", "E6",
  // 棕色系
  "G2", "G7", "G8", "G10",
  // 肤色
  "G1", "G3", "A23",
  // 特殊色
  "P4", "P8", "R1", "R5"
]

// 72色标准版
const mard72Colors = [
  ...mard48Colors,
  // 额外颜色
  "A1", "A11", "A13", "A17", "A21",
  "B3", "B6", "B10", "B14", "B17",
  "C3", "C10", "C15", "C21",
  "D1", "D6", "D9", "D12",
  "E8", "E12", "E17",
  "F9", "F14", "F21"
]

// 144色进阶版
const mard144Colors = [
  ...mard72Colors,
  // 更多颜色
  "A2", "A3", "A9", "A12", "A14", "A16", "A18", "A19", "A20", "A22", "A24", "A25", "A26",
  "B2", "B7", "B9", "B11", "B13", "B15", "B16", "B18", "B19", "B20", "B21", "B24", "B27", "B28", "B29",
  "C1", "C2", "C6", "C7", "C11", "C13", "C14", "C16", "C17", "C19", "C20", "C22", "C24", "C25", "C26",
  "D3", "D4", "D8", "D11", "D14", "D15", "D16", "D17", "D18", "D20", "D21",
  "E2", "E3", "E7", "E9", "E10", "E11", "E14", "E15", "E16", "E18", "E19",
  "F1", "F3", "F6", "F7", "F8", "F10", "F12", "F13", "F15", "F16", "F17", "F18", "F20",
  "G4", "G5", "G6", "G9", "G11", "G12", "G13", "G14", "G16", "G18", "G19"
]

// 221色完整版（全部颜色）
const mard221Colors = Object.keys(mardColorMap)

// 解析 HEX 为 RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 }
}

// 根据色号列表生成 BeadColor 数组
function createMardColors(colorIds: string[]): BeadColor[] {
  const colors: BeadColor[] = []
  for (const id of colorIds) {
    const hex = mardColorMap[id]
    if (!hex) continue
    const rgb = hexToRgb(hex)
    colors.push({
      id,
      name: id,
      nameCN: mardColorNames[id] || id,
      rgb,
      lab: rgbToLab(rgb),
      brand: 'mard' as BeadBrand
    })
  }
  return colors
}

// Mard 色号集合
export const mardColors48 = createMardColors(mard48Colors)
export const mardColors72 = createMardColors(mard72Colors)
export const mardColors144 = createMardColors(mard144Colors)
export const mardColors221 = createMardColors(mard221Colors)

// Mard 色号集合信息
export const mardColorSets: { id: MardColorSet; name: string; count: number }[] = [
  { id: '48', name: '入门48色', count: 48 },
  { id: '72', name: '标准72色', count: 72 },
  { id: '144', name: '进阶144色', count: 144 },
  { id: '221', name: '完整293色', count: 293 }
]

// 获取 Mard 指定集合的色卡
export function getMardColorsBySet(colorSet: MardColorSet): BeadColor[] {
  switch (colorSet) {
    case '48': return mardColors48
    case '72': return mardColors72
    case '144': return mardColors144
    case '221': return mardColors221
    default: return mardColors48
  }
}

// Perler 品牌色卡（常用色）
const perlerColorsRaw: Array<{ id: string; name: string; nameCN: string; hex: string }> = [
  { id: 'P01', name: 'White', nameCN: '白色', hex: '#FFFFFF' },
  { id: 'P02', name: 'Cream', nameCN: '奶油色', hex: '#F5E6C8' },
  { id: 'P03', name: 'Yellow', nameCN: '黄色', hex: '#FFE135' },
  { id: 'P04', name: 'Orange', nameCN: '橙色', hex: '#FF6B35' },
  { id: 'P05', name: 'Red', nameCN: '红色', hex: '#E41B17' },
  { id: 'P06', name: 'Bubble Gum', nameCN: '泡泡糖粉', hex: '#FF88AA' },
  { id: 'P07', name: 'Purple', nameCN: '紫色', hex: '#6B3FA0' },
  { id: 'P08', name: 'Dark Blue', nameCN: '深蓝色', hex: '#00008B' },
  { id: 'P09', name: 'Light Blue', nameCN: '浅蓝色', hex: '#87CEEB' },
  { id: 'P10', name: 'Dark Green', nameCN: '深绿色', hex: '#006400' },
  { id: 'P11', name: 'Pearl Green', nameCN: '珠光绿', hex: '#4FFFB0' },
  { id: 'P12', name: 'Light Green', nameCN: '浅绿色', hex: '#90EE90' },
  { id: 'P13', name: 'Brown', nameCN: '棕色', hex: '#8B4513' },
  { id: 'P14', name: 'Light Brown', nameCN: '浅棕色', hex: '#D2691E' },
  { id: 'P15', name: 'Tan', nameCN: '褐色', hex: '#D2B48C' },
  { id: 'P16', name: 'Gray', nameCN: '灰色', hex: '#808080' },
  { id: 'P17', name: 'Charcoal', nameCN: '炭灰色', hex: '#36454F' },
  { id: 'P18', name: 'Black', nameCN: '黑色', hex: '#000000' },
  { id: 'P19', name: 'Rust', nameCN: '铁锈色', hex: '#B7410E' },
  { id: 'P20', name: 'Cranapple', nameCN: '蔓越莓红', hex: '#9F1D35' },
  { id: 'P21', name: 'Magenta', nameCN: '洋红色', hex: '#FF00FF' },
  { id: 'P22', name: 'Pastel Blue', nameCN: '粉蓝色', hex: '#AEC6CF' },
  { id: 'P23', name: 'Pastel Green', nameCN: '粉绿色', hex: '#B2E2B2' },
  { id: 'P24', name: 'Pastel Lavender', nameCN: '粉紫色', hex: '#E6E6FA' },
  { id: 'P25', name: 'Pastel Yellow', nameCN: '粉黄色', hex: '#FFFACD' },
  { id: 'P26', name: 'Peach', nameCN: '桃红色', hex: '#FFCBA4' },
  { id: 'P27', name: 'Toothpaste', nameCN: '牙膏色', hex: '#B0E0E6' },
  { id: 'P28', name: 'Hot Coral', nameCN: '珊瑚红', hex: '#FF6F61' },
  { id: 'P29', name: 'Plum', nameCN: '梅红色', hex: '#8E4585' },
  { id: 'P30', name: 'Kiwi Lime', nameCN: '奇异果绿', hex: '#BFFF00' },
  { id: 'P31', name: 'Turquoise', nameCN: '青绿色', hex: '#40E0D0' },
  { id: 'P32', name: 'Blush', nameCN: '腮红色', hex: '#DE5D83' },
  { id: 'P33', name: 'Periwinkle Blue', nameCN: '长春花蓝', hex: '#CCCCFF' },
  { id: 'P34', name: 'Light Gray', nameCN: '浅灰色', hex: '#D3D3D3' },
  { id: 'P35', name: 'Light Pink', nameCN: '浅粉色', hex: '#FFB6C1' },
  { id: 'P36', name: 'Bright Green', nameCN: '亮绿色', hex: '#66FF00' },
  { id: 'P37', name: 'Neon Yellow', nameCN: '荧光黄', hex: '#FFFF33' },
  { id: 'P38', name: 'Neon Orange', nameCN: '荧光橙', hex: '#FF6700' },
  { id: 'P39', name: 'Neon Green', nameCN: '荧光绿', hex: '#39FF14' },
  { id: 'P40', name: 'Neon Pink', nameCN: '荧光粉', hex: '#FF6EC7' },
  { id: 'P41', name: 'Robin Egg Blue', nameCN: '知更鸟蛋蓝', hex: '#00CCCC' },
  { id: 'P42', name: 'Butterscotch', nameCN: '奶油糖果色', hex: '#E49B0F' },
  { id: 'P43', name: 'Sand', nameCN: '沙色', hex: '#C2B280' },
  { id: 'P44', name: 'Fawn', nameCN: '小鹿色', hex: '#E5AA70' },
  { id: 'P45', name: 'Flamingo', nameCN: '火烈鸟粉', hex: '#FC8EAC' },
  { id: 'P46', name: 'Salmon', nameCN: '三文鱼色', hex: '#FA8072' },
  { id: 'P47', name: 'Gold', nameCN: '金色', hex: '#FFD700' },
  { id: 'P48', name: 'Silver', nameCN: '银色', hex: '#C0C0C0' }
]

// Artkal 品牌色卡
const artkalColorsRaw: Array<{ id: string; name: string; nameCN: string; hex: string }> = [
  { id: 'A01', name: 'White', nameCN: '白色', hex: '#FFFFFF' },
  { id: 'A02', name: 'Black', nameCN: '黑色', hex: '#1A1A1A' },
  { id: 'A03', name: 'Red', nameCN: '红色', hex: '#DC143C' },
  { id: 'A04', name: 'Yellow', nameCN: '黄色', hex: '#FFD700' },
  { id: 'A05', name: 'Blue', nameCN: '蓝色', hex: '#1E90FF' },
  { id: 'A06', name: 'Green', nameCN: '绿色', hex: '#228B22' },
  { id: 'A07', name: 'Orange', nameCN: '橙色', hex: '#FF8C00' },
  { id: 'A08', name: 'Purple', nameCN: '紫色', hex: '#9932CC' },
  { id: 'A09', name: 'Pink', nameCN: '粉色', hex: '#FF69B4' },
  { id: 'A10', name: 'Brown', nameCN: '棕色', hex: '#8B4513' },
  { id: 'A11', name: 'Gray', nameCN: '灰色', hex: '#696969' },
  { id: 'A12', name: 'Light Gray', nameCN: '浅灰色', hex: '#B0B0B0' },
  { id: 'A13', name: 'Cream', nameCN: '奶油色', hex: '#FFFDD0' },
  { id: 'A14', name: 'Beige', nameCN: '米色', hex: '#F5DEB3' },
  { id: 'A15', name: 'Light Blue', nameCN: '浅蓝色', hex: '#ADD8E6' },
  { id: 'A16', name: 'Sky Blue', nameCN: '天蓝色', hex: '#87CEEB' },
  { id: 'A17', name: 'Navy Blue', nameCN: '藏青色', hex: '#000080' },
  { id: 'A18', name: 'Cyan', nameCN: '青色', hex: '#00CED1' },
  { id: 'A19', name: 'Teal', nameCN: '青绿色', hex: '#008B8B' },
  { id: 'A20', name: 'Mint', nameCN: '薄荷绿', hex: '#98FF98' },
  { id: 'A21', name: 'Lime', nameCN: '青柠色', hex: '#32CD32' },
  { id: 'A22', name: 'Forest Green', nameCN: '森林绿', hex: '#228B22' },
  { id: 'A23', name: 'Olive', nameCN: '橄榄色', hex: '#808000' },
  { id: 'A24', name: 'Dark Red', nameCN: '深红色', hex: '#8B0000' },
  { id: 'A25', name: 'Coral', nameCN: '珊瑚色', hex: '#FF7F50' },
  { id: 'A26', name: 'Peach', nameCN: '蜜桃色', hex: '#FFDAB9' },
  { id: 'A27', name: 'Light Pink', nameCN: '浅粉色', hex: '#FFB6C1' },
  { id: 'A28', name: 'Rose', nameCN: '玫瑰色', hex: '#FF007F' },
  { id: 'A29', name: 'Magenta', nameCN: '洋红色', hex: '#FF00FF' },
  { id: 'A30', name: 'Lavender', nameCN: '薰衣草紫', hex: '#E6E6FA' },
  { id: 'A31', name: 'Violet', nameCN: '紫罗兰色', hex: '#EE82EE' },
  { id: 'A32', name: 'Plum', nameCN: '李子色', hex: '#DDA0DD' },
  { id: 'A33', name: 'Light Brown', nameCN: '浅棕色', hex: '#BC8F8F' },
  { id: 'A34', name: 'Coffee', nameCN: '咖啡色', hex: '#6F4E37' },
  { id: 'A35', name: 'Chocolate', nameCN: '巧克力色', hex: '#7B3F00' },
  { id: 'A36', name: 'Skin Light', nameCN: '肤色浅', hex: '#FFE4C4' },
  { id: 'A37', name: 'Skin Medium', nameCN: '肤色中', hex: '#D2B48C' },
  { id: 'A38', name: 'Skin Dark', nameCN: '肤色深', hex: '#A0522D' },
  { id: 'A39', name: 'Gold', nameCN: '金色', hex: '#FFD700' },
  { id: 'A40', name: 'Silver', nameCN: '银色', hex: '#C0C0C0' }
]

// Hama 品牌色卡
const hamaColorsRaw: Array<{ id: string; name: string; nameCN: string; hex: string }> = [
  { id: 'H01', name: 'White', nameCN: '白色', hex: '#FFFFFF' },
  { id: 'H02', name: 'Cream', nameCN: '奶油色', hex: '#FFFCE8' },
  { id: 'H03', name: 'Yellow', nameCN: '黄色', hex: '#FFE338' },
  { id: 'H04', name: 'Orange', nameCN: '橙色', hex: '#FF6D3A' },
  { id: 'H05', name: 'Red', nameCN: '红色', hex: '#E62020' },
  { id: 'H06', name: 'Pink', nameCN: '粉色', hex: '#FF80BF' },
  { id: 'H07', name: 'Purple', nameCN: '紫色', hex: '#800080' },
  { id: 'H08', name: 'Blue', nameCN: '蓝色', hex: '#0066CC' },
  { id: 'H09', name: 'Light Blue', nameCN: '浅蓝色', hex: '#66B2FF' },
  { id: 'H10', name: 'Green', nameCN: '绿色', hex: '#008000' },
  { id: 'H11', name: 'Light Green', nameCN: '浅绿色', hex: '#80FF80' },
  { id: 'H12', name: 'Brown', nameCN: '棕色', hex: '#8B4513' },
  { id: 'H13', name: 'Light Brown', nameCN: '浅棕色', hex: '#CD853F' },
  { id: 'H14', name: 'Gray', nameCN: '灰色', hex: '#808080' },
  { id: 'H15', name: 'Dark Gray', nameCN: '深灰色', hex: '#404040' },
  { id: 'H16', name: 'Black', nameCN: '黑色', hex: '#000000' },
  { id: 'H17', name: 'Flesh', nameCN: '肤色', hex: '#FFCC99' },
  { id: 'H18', name: 'Pastel Pink', nameCN: '粉彩粉', hex: '#FFCCCC' },
  { id: 'H19', name: 'Pastel Blue', nameCN: '粉彩蓝', hex: '#CCE5FF' },
  { id: 'H20', name: 'Pastel Green', nameCN: '粉彩绿', hex: '#CCFFCC' },
  { id: 'H21', name: 'Pastel Yellow', nameCN: '粉彩黄', hex: '#FFFFCC' },
  { id: 'H22', name: 'Pastel Lavender', nameCN: '粉彩紫', hex: '#E6CCFF' },
  { id: 'H23', name: 'Neon Yellow', nameCN: '荧光黄', hex: '#FFFF00' },
  { id: 'H24', name: 'Neon Orange', nameCN: '荧光橙', hex: '#FF6600' },
  { id: 'H25', name: 'Neon Pink', nameCN: '荧光粉', hex: '#FF0066' },
  { id: 'H26', name: 'Neon Green', nameCN: '荧光绿', hex: '#00FF00' },
  { id: 'H27', name: 'Turquoise', nameCN: '土耳其蓝', hex: '#00CED1' },
  { id: 'H28', name: 'Azure', nameCN: '天蓝色', hex: '#007FFF' },
  { id: 'H29', name: 'Claret', nameCN: '酒红色', hex: '#7F1734' },
  { id: 'H30', name: 'Burgundy', nameCN: '勃艮第红', hex: '#722F37' },
  { id: 'H31', name: 'Petrol', nameCN: '石油蓝', hex: '#005F6A' },
  { id: 'H32', name: 'Olive', nameCN: '橄榄绿', hex: '#6B8E23' }
]

// 转换原始数据为 BeadColor 格式
function convertToBeadColors(
  raw: Array<{ id: string; name: string; nameCN: string; hex: string }>,
  brand: BeadBrand
): BeadColor[] {
  return raw.map(item => {
    const rgb = hexToRgb(item.hex)
    return {
      id: item.id,
      name: item.name,
      nameCN: item.nameCN,
      rgb,
      lab: rgbToLab(rgb),
      brand
    }
  })
}

// 导出各品牌色卡
export const perlerColors = convertToBeadColors(perlerColorsRaw, 'perler')
export const artkalColors = convertToBeadColors(artkalColorsRaw, 'artkal')
export const hamaColors = convertToBeadColors(hamaColorsRaw, 'hama')

// 获取指定品牌的色卡
export function getColorsByBrand(brand: BeadBrand, mardSet?: MardColorSet): BeadColor[] {
  switch (brand) {
    case 'mard': return getMardColorsBySet(mardSet || '48')
    case 'perler': return perlerColors
    case 'artkal': return artkalColors
    case 'hama': return hamaColors
  }
}

// 获取所有品牌的色卡
export function getAllColors(): BeadColor[] {
  return [...mardColors221, ...perlerColors, ...artkalColors, ...hamaColors]
}
