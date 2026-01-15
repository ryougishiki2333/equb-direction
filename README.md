# EPUB 竖排转横排工具

将 EPUB 电子书从竖排（tategaki）转换为横排（yokogaki）的 Node.js 脚本。

## 安装

```bash
npm install
```

## 使用方法

1. 将需要转换的 `.epub` 文件放入 `input` 文件夹
2. 运行转换脚本：
   ```bash
   npm run convert
   ```
   或者：
   ```bash
   node convert.js
   ```
3. 转换后的文件会出现在 `output` 文件夹，文件名后缀为 `_horizontal.epub`

## 工作原理

脚本会修改 EPUB 包内的以下内容：

1. **CSS 文件**：将 `writing-mode: vertical-rl` 替换为 `horizontal-tb`
2. **OPF 配置**：将翻页方向 `page-progression-direction="rtl"` 改为 `ltr`
3. **HTML/XHTML 文件**：修复行内样式和 `dir` 属性

## 注意事项

- 转换后排版美观度可能受影响（原本针对竖排优化的边距可能显得不协调）
- 标点符号和长音符号会由浏览器/阅读器自动处理
- 跨页图片在双页阅读模式下可能顺序变化

## 目录结构

```
equb-direction/
├── input/          # 放入待转换的 EPUB 文件
├── output/         # 转换后的文件输出目录
├── convert.js      # 转换脚本
├── package.json
└── README.md
```
