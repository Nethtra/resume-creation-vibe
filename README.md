# 素页简历 PlainPage

![image-20261026013828921](docs/images/image-20261026013828921.png)

部署手册见 [docs/宝塔部署指南.md](docs/宝塔部署指南.md)

免费、无水印、ATS 友好的在线简历工具。填写信息 → 选模板 → 导出能通过机器筛选的真文本 PDF。

## 核心特性

- **数据不出浏览器** — 无账号、无上传、无埋点，简历只保存在本地 `localStorage`，断网可用，支持 Markdown 导入与 JSON 备份/恢复
- **ATS 友好真文本 PDF** — 基于 `@react-pdf/renderer` 导出可选中、可检索的真实矢量文本层，内置中文避头尾断行与跨语种混排优化；同时支持同源光栅化 2× PNG 长图导出与导出前 ATS 自检清单
- **自由排版定制** — 6 套模板（经典单栏 / 双栏简洁 / 简约色块 / 居中雅致 / 深色商务 / 顶部色带）× 9 种主题色 × 5 款开源中文字体；字号、行距、页边距、分栏宽度、区块拖拽排序、逐块列表符号（圆点/序号/无）、证件照、个人优势与空模块隐藏均可实时调节

## 本地开发

```bash
npm install
npm run dev      # 开发服务器 http://localhost:5173
npm run build    # TypeScript 类型检查 + 生产构建
npm run preview  # 预览生产构建
npm run fonts    # 重建 PDF 内嵌字体子集（需先下载源字体，见 scripts/README-fonts.md）
```

## 技术栈

Vite 6 · React 18 · TypeScript · Tailwind CSS v4 · zustand（persist v8 → `localStorage`）· react-router 7 · `@react-pdf/renderer`（真文本 PDF 导出）· `pdfjs-dist`（PNG 长图）· lucide-react

界面字体自托管（`@fontsource/poppins` + `@fontsource/lora`，中文回退系统字体）；PDF 内嵌 5 族开源中文字体子集（Noto Sans/Serif SC、霞鹜文楷、朱雀仿宋、资源圆体，均为 OFL 许可，详见 [scripts/README-fonts.md](scripts/README-fonts.md)），全站无外部网络请求。

## 开发进度

- [x] M0 首页与设计系统
- [x] M1 编辑器：本地自动保存 / 实时预览 / JSON 与 Markdown 导入 / 模板与排版定制
- [x] M2 PDF / PNG 导出（真文本 PDF + 同源光栅化长图 + 6 套模板）
- [x] M3 ATS 自检清单 / 错误边界与空状态 / SEO·GEO / 宝塔上线（Lighthouse 98/100/100/100）
- [x] M4+ 深度打磨：个人优势分块 / 逐块列表符号与一键清空 / PDF 中文断行与混排修复 / 首页杂志刊头动效与 A4 双列瀑布流重构 / 编辑器顶栏减负

## 协议

暂未确定（计划采用 MIT）。
