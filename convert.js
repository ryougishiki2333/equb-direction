const AdmZip = require("adm-zip");
const fs = require("fs");
const path = require("path");

// 定义输入输出目录
const INPUT_DIR = path.join(__dirname, "input");
const OUTPUT_DIR = path.join(__dirname, "output");

// 确保目录存在
function ensureDirectories() {
    if (!fs.existsSync(INPUT_DIR)) {
        fs.mkdirSync(INPUT_DIR, { recursive: true });
        console.log(`📁 已创建 input 文件夹`);
    }
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        console.log(`📁 已创建 output 文件夹`);
    }
}

// 处理单个 EPUB 文件
function processEpub(inputFile, outputFile) {
    console.log(`\n📖 正在处理: ${path.basename(inputFile)}...`);

    try {
        const zip = new AdmZip(inputFile);
        const zipEntries = zip.getEntries();
        let changeCount = 0;
        let details = [];

        zipEntries.forEach((entry) => {
            const entryName = entry.entryName;
            const ext = path.extname(entryName).toLowerCase();

            // 1. 处理 CSS 文件 (核心样式)
            if (ext === ".css") {
                let cssContent = entry.getData().toString("utf8");
                const originalContent = cssContent;

                // 替换竖排样式为横排
                cssContent = cssContent.replace(/writing-mode\s*:\s*vertical-rl/gi, "writing-mode: horizontal-tb");
                cssContent = cssContent.replace(/-webkit-writing-mode\s*:\s*vertical-rl/gi, "-webkit-writing-mode: horizontal-tb");
                cssContent = cssContent.replace(/-epub-writing-mode\s*:\s*vertical-rl/gi, "-epub-writing-mode: horizontal-tb");

                // 移除可能存在的 text-orientation (用于竖排时让字母直立)
                cssContent = cssContent.replace(/text-orientation\s*:\s*[\w-]+;?/gi, "");
                cssContent = cssContent.replace(/-webkit-text-orientation\s*:\s*[\w-]+;?/gi, "");
                cssContent = cssContent.replace(/-epub-text-orientation\s*:\s*[\w-]+;?/gi, "");

                if (cssContent !== originalContent) {
                    zip.updateFile(entryName, Buffer.from(cssContent, "utf8"));
                    details.push(`  [CSS] ${entryName}`);
                    changeCount++;
                }
            }

            // 2. 处理 OPF 文件 (元数据与翻页方向)
            if (ext === ".opf") {
                let opfContent = entry.getData().toString("utf8");
                const originalContent = opfContent;

                // 修改翻页方向: rtl (右到左) -> ltr (左到右)
                opfContent = opfContent.replace(/page-progression-direction\s*=\s*["']rtl["']/gi, 'page-progression-direction="ltr"');

                if (opfContent !== originalContent) {
                    zip.updateFile(entryName, Buffer.from(opfContent, "utf8"));
                    details.push(`  [OPF] ${entryName} (翻页方向: rtl → ltr)`);
                    changeCount++;
                }
            }

            // 3. 处理 HTML/XHTML 文件 (防止行内样式或 html 标签强制定义方向)
            if (ext === ".html" || ext === ".xhtml" || ext === ".htm") {
                let htmlContent = entry.getData().toString("utf8");
                const originalContent = htmlContent;

                // 替换 writing-mode
                htmlContent = htmlContent.replace(/writing-mode\s*:\s*vertical-rl/gi, "writing-mode: horizontal-tb");
                htmlContent = htmlContent.replace(/-webkit-writing-mode\s*:\s*vertical-rl/gi, "-webkit-writing-mode: horizontal-tb");
                htmlContent = htmlContent.replace(/-epub-writing-mode\s*:\s*vertical-rl/gi, "-epub-writing-mode: horizontal-tb");

                // 修改 html dir="rtl" -> dir="ltr"
                htmlContent = htmlContent.replace(/(<html[^>]*)dir\s*=\s*["']rtl["']/gi, '$1dir="ltr"');

                // 修改 body 或其他元素上的 dir 属性
                htmlContent = htmlContent.replace(/(<body[^>]*)dir\s*=\s*["']rtl["']/gi, '$1dir="ltr"');

                if (htmlContent !== originalContent) {
                    zip.updateFile(entryName, Buffer.from(htmlContent, "utf8"));
                    details.push(`  [HTML] ${entryName}`);
                    changeCount++;
                }
            }
        });

        if (changeCount > 0) {
            zip.writeZip(outputFile);
            console.log(`✅ 已修改 ${changeCount} 处:`);
            details.forEach(d => console.log(d));
            console.log(`📤 输出: ${path.basename(outputFile)}`);
            return true;
        } else {
            // 即使没有检测到竖排特征，也复制文件到输出目录
            zip.writeZip(outputFile);
            console.log(`⚠️ 未检测到竖排特征，已原样复制到输出目录`);
            return true;
        }

    } catch (err) {
        console.error(`❌ 处理失败: ${err.message}`);
        return false;
    }
}

// 主函数
function main() {
    console.log("═══════════════════════════════════════════════════════");
    console.log("    EPUB 竖排 → 横排 转换工具");
    console.log("    (Vertical → Horizontal Converter)");
    console.log("═══════════════════════════════════════════════════════");

    // 确保目录存在
    ensureDirectories();

    // 获取 input 目录下所有 epub 文件
    const epubFiles = fs.readdirSync(INPUT_DIR)
        .filter(file => file.toLowerCase().endsWith(".epub"));

    if (epubFiles.length === 0) {
        console.log("\n📂 input 文件夹为空！");
        console.log("请将需要转换的 EPUB 文件放入 input 文件夹后重新运行。");
        console.log(`\n路径: ${INPUT_DIR}`);
        return;
    }

    console.log(`\n📚 发现 ${epubFiles.length} 个 EPUB 文件`);

    let successCount = 0;
    let failCount = 0;

    epubFiles.forEach(file => {
        const inputPath = path.join(INPUT_DIR, file);
        const outputPath = path.join(OUTPUT_DIR, file.replace(/\.epub$/i, "_horizontal.epub"));

        if (processEpub(inputPath, outputPath)) {
            successCount++;
        } else {
            failCount++;
        }
    });

    console.log("\n═══════════════════════════════════════════════════════");
    console.log(`📊 处理完成: 成功 ${successCount} 个, 失败 ${failCount} 个`);
    console.log(`📁 输出目录: ${OUTPUT_DIR}`);
    console.log("═══════════════════════════════════════════════════════");
}

// 运行
main();
