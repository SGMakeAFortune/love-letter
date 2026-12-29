# 心动邮局 · 2027 新年情书

一封写给「谭女士」的网页情书：从信封开场，依次走过 5 个故事章节（长椅上的猫、没发出去的晚霞、跨年的三颗星星、一张机票、见面那天），最后在烟花里拆开信纸，回答「我也喜欢你」后可以生成一张双人票卡片。

纯静态、零依赖：原生 HTML + CSS + JavaScript，没有构建工具链，也没有外部 CDN 资源。

## 直接使用

| 方式 | 说明 |
| --- | --- |
| 打开 `index.html` | 源码版，与 `style.css`、`letter.js`、三张图片同目录，需要保留这些文件 |
| 打开 `love.html` | 成品单文件版，CSS / JS / 图片已全部内联，可单独发送或保存 |

两者内容一致，`love.html` 由 `export.cjs` 生成。

## 目录结构

```
index.html    页面骨架与文案（含信封、5 个章节、烟花、信纸、结果页）
style.css     全部样式：配色、排版、动画、View Transitions 过渡
letter.js     全部交互逻辑：章节推进、星星许愿、烟花 canvas、双人票导出
export.cjs    内联打包脚本，生成 love.html
sunset.png    封面天空（晚霞）背景
portrait.png  信纸页背景插画
scenes.png    章节场景插画（横向 3 格精灵图，按 background-position 切换）
love.html     单文件成品（打包产物，勿手改）
```

## 修改内容

- **改文案**：章节标题与句子在 `letter.js` 的 `chapters` 数组里（每章 8 个字段：时间、照片背面说明、标题、两段正文、按钮文字、补充句、结尾句）；信纸页与烟花页的文字在 `index.html` 对应 `<section>` 里。
- **改配色 / 动画**：`style.css`。
- **换图片**：直接替换同名 png 即可，`scenes.png` 按精灵图方式被 CSS 引用。

## 重新打包

改动 `index.html` / `style.css` / `letter.js` 或图片后，重新生成单文件版：

```bash
node export.cjs
```

脚本会读取同目录的样式与脚本，把 `style.css` 内联为 `<style>`、把三张图片转为 base64、把 `letter.js` 内联为 `<script>`，最后覆盖写入 `love.html`（约 11 MB，体积来自内联图片）。

## 交互说明

- 封面按钮 / 信封可打开故事；每章读完点按钮进入下一章，可随时「直接读信」。
- 跨年页有倒计时与跳过按钮；三颗星星点满后展示三个愿望。
- 信纸页回答「我也喜欢你」后会显示双人票，点「保存双人票」用 canvas 绘制 1080×1440 图片并下载。
- 无 `document.startViewTransition` 或系统开启「减弱动态效果」时，自动退化为无过渡 / 无烟花，功能不受影响。

## 许可证

[MIT](LICENSE)
