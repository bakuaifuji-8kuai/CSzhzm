/**
 * billParser.js —— 供电局账单解析（Excel + 文本 PDF）
 *
 * 纯前端，浏览器端能跑，适合 COS 静态部署
 * 依赖：xlsx (SheetJS)、pdfjs-dist
 */

// ======== 工具函数 ========
function match(text, regex) {
  const m = text.match(regex)
  return m ? m[1].trim() : ''
}
function num(s) {
  if (!s) return 0
  return Number(String(s).replace(/[,，\s]/g, '')) || 0
}
function safeNum(s) {
  const v = num(s)
  return isNaN(v) ? 0 : v
}

// ======== 字段别名词典 ========
// 不同供电局 PDF/Excel 表头用词不一样，做自动归一化
const FIELD_ALIASES = {
  // 峰段
  peak: ['高峰', '尖峰', '峰段', '峰时', '高峰时段', '峰值', 'peak', '尖峰时段'],
  // 平段
  flat: ['平时', '平段', '平时', '普通', '平段', 'flat', '平时段'],
  // 谷段
  valley: ['低谷', '谷段', '谷时', '夜间', 'valley', '谷时段', '低谷时段'],
  // 电表/仪表
  meter: ['电表', '仪表', '表号', '电能表', '计量表', 'meter', '户号', '客户编号'],
  // 金额
  amount: ['合计', '金额', '总额', '应付', '实付', 'amount', '总金额'],
  // 月份
  month: ['月份', '账单月', '计费月', '电费月', '年月', 'month', '账期'],
  // 户名
  name: ['户名', '客户名称', '甲方', '单位', 'name'],
}

/**
 * 尝试从一段文字里找到某个字段的值（模糊匹配 + 归一化）
 */
function tryExtract(text, aliases) {
  for (const alias of aliases) {
    // 关键词后面跟数字（电量）或字符串（电表/户名）
    // 格式1："高峰时段 18,520.00 kWh"
    // 格式2："高峰：18520"
    // 格式3："高峰 18520"
    const patterns = [
      new RegExp(`${alias}[时段]?[：:]?\\s*([\\d,，\\.]+)`, 'i'),
      new RegExp(`${alias}[时段]?[：:]?\\s*([\\d,，\\.]+)\\s*k?w?h?`, 'i'),
      new RegExp(`${alias}[时段]?\\s+([\\d,，\\.]+)`, 'i'),
    ]
    for (const p of patterns) {
      const m = text.match(p)
      if (m) return num(m[1])
    }
  }
  return 0
}

/**
 * 提取电表/户名等非数字字段
 */
function tryExtractStr(text, aliases) {
  for (const alias of aliases) {
    const patterns = [
      new RegExp(`${alias}[：:]\\s*([^\\s\\n，,]+)`, 'i'),
      new RegExp(`${alias}\\s+([^\\s\\n，,]+)`, 'i'),
    ]
    for (const p of patterns) {
      const m = text.match(p)
      if (m) return m[1].trim()
    }
  }
  return ''
}

// ======== Excel 解析 ========
/**
 * 解析 Excel / CSV 账单文件
 * @param {ArrayBuffer} buffer 文件二进制
 * @returns {Array} Bill 对象数组（可预览）
 */
export async function parseExcel(buffer) {
  const XLSX = await import('xlsx')
  const wb = XLSX.read(buffer, { type: 'array' })
  const result = []

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
    if (rows.length < 2) continue

    // 找表头行（含"高峰"或"峰段"的行）
    let headerRow = -1
    for (let i = 0; i < Math.min(rows.length, 5); i++) {
      const row = rows[i].join('')
      if (/高峰|峰段|电表|金额|月份/.test(row)) { headerRow = i; break }
    }
    if (headerRow < 0) headerRow = 0

    const headers = rows[headerRow].map(h => String(h).trim())
    const idx = {}
    // 自动映射表头 → 标准字段
    headers.forEach((h, i) => {
      const low = h.toLowerCase()
      for (const [key, aliases] of Object.entries(FIELD_ALIASES)) {
        if (aliases.some(a => low.includes(a.toLowerCase()))) {
          idx[key] = i
          break
        }
      }
    })

    // 数据行
    for (let i = headerRow + 1; i < rows.length; i++) {
      const row = rows[i]
      if (!row || row.every(c => !c)) continue
      // 必须有至少一个电量字段才像是账单行
      const peak = safeNum(row[idx.peak])
      const flat = safeNum(row[idx.flat])
      const valley = safeNum(row[idx.valley])
      if (peak + flat + valley < 1) continue

      // 月份标准化
      let month = row[idx.month] || ''
      if (month instanceof Date) {
        month = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      } else if (typeof month === 'string') {
        const ym = month.match(/(\d{4})\s*[年\-\/]\s*(\d{1,2})/)
        if (ym) month = `${ym[1]}-${ym[2].padStart(2, '0')}`
      }

      result.push({
        billNo: `ELEC-IMP-${Date.now().toString().slice(-6)}-${i}`,
        meter: row[idx.meter] || '',
        kind: '公表',
        month,
        peak, flat, valley,
        amount: safeNum(row[idx.amount]),
        source: '导入',
        status: '待审核',
        reviewer: '',
      })
    }
  }
  return result
}

// ======== PDF 解析 ========
/**
 * 解析文本 PDF 账单
 * @param {ArrayBuffer} buffer 文件二进制
 * @returns {Array} Bill 对象数组
 */
export async function parsePdf(buffer) {
  const pdfjsLib = await import('pdfjs-dist')
  // worker 路径：public/ 下的 pdf.worker.min.mjs（Vite dev 和 production 都能找到）
  const base = import.meta.env.BASE_URL || '/'
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`

  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    pages.push(content.items.map(it => it.str).join('\n'))
  }

  const text = pages.join('\n\n')
  const bill = extractBillFromText(text)
  return bill.peak + bill.flat + bill.valley > 0 ? [bill] : []
}

/**
 * 从 PDF 纯文本提取账单字段
 */
function extractBillFromText(text) {
  const peak = tryExtract(text, FIELD_ALIASES.peak)
  const flat = tryExtract(text, FIELD_ALIASES.flat)
  const valley = tryExtract(text, FIELD_ALIASES.valley)
  const amount = tryExtract(text, FIELD_ALIASES.amount)

  // 月份：2026年10月 / 2026-10 / 2026/10
  const monthMatch = text.match(/(\d{4})\s*[年\-\/]\s*(\d{1,2})/)
  const month = monthMatch ? `${monthMatch[1]}-${monthMatch[2].padStart(2, '0')}` : ''

  // 电表/户名
  const meter = tryExtractStr(text, FIELD_ALIASES.meter)

  return {
    billNo: `ELEC-PDF-${Date.now().toString().slice(-8)}`,
    meter,
    kind: '公表',
    month,
    peak, flat, valley,
    amount,
    source: 'OCR',
    status: '待审核',
    reviewer: '',
  }
}

// ======== 统一入口 ========
export async function importBillFile(file) {
  const buffer = await file.arrayBuffer()
  const name = (file.name || '').toLowerCase()

  if (name.endsWith('.pdf')) {
    try {
      return { success: true, data: await parsePdf(buffer), format: 'PDF' }
    } catch (e) {
      return { success: false, error: 'PDF 解析失败：' + e.message, data: [] }
    }
  }

  if (name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv')) {
    try {
      return { success: true, data: await parseExcel(buffer), format: 'Excel' }
    } catch (e) {
      return { success: false, error: 'Excel 解析失败：' + e.message, data: [] }
    }
  }

  return { success: false, error: '不支持的文件格式：仅支持 .pdf / .xlsx / .xls / .csv', data: [] }
}
