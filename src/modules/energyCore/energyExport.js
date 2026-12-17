/**
 * 能耗专项 · 导出/打印/复制 工具
 * 纯前端实现：CSV 下载、HTML 下载、打印预览、剪贴板复制
 */

function escapeCell(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

/** 导出 CSV（带 BOM，Excel 直接打开不乱码） */
export function downloadCsv(filename, headers, rows) {
  const lines = [headers, ...rows].map(r => r.map(escapeCell).join(','))
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, filename.endsWith('.csv') ? filename : filename + '.csv')
}

/** 下载独立 HTML 文件（报告 / 证书 / 单据） */
export function downloadHtml(filename, html) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  triggerDownload(blob, filename.endsWith('.html') ? filename : filename + '.html')
}

function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

/** 打开打印预览窗口（可另存为 PDF），返回是否成功打开 */
export function printHtml(title, bodyHtml) {
  const win = window.open('', '_blank', 'width=900,height=760')
  if (!win) return false
  win.document.open()
  win.document.write(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: "Microsoft YaHei", "PingFang SC", sans-serif; color: #1e293b; margin: 0; padding: 28px 34px; font-size: 13px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 15px; margin: 18px 0 8px; }
  .sub { color: #64748b; font-size: 12px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 12px; }
  th { background: #f1f5f9; }
  .kv { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 24px; margin: 10px 0; }
  .kv div { display: flex; gap: 8px; }
  .kv b { color: #64748b; font-weight: 500; min-width: 96px; }
  .foot { margin-top: 22px; color: #64748b; font-size: 12px; display: flex; justify-content: space-between; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>${bodyHtml}</body>
</html>`)
  win.document.close()
  win.focus()
  setTimeout(() => {
    try { win.print() } catch (e) { /* ignore */ }
  }, 350)
  return true
}

/** 复制文本到剪贴板（含降级方案） */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (e) { /* fallback */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch (e) {
    return false
  }
}

/** 当前时间字符串 YYYY-MM-DD HH:mm */
export function nowText() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}
