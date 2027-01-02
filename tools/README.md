# 漫画水印、作品年表与表情试贴

## 从私有原稿到公开成图

1. 在仓库外生成原稿。原文件完整上传到私人 Google Drive 对应的作品或立绘目录。只允许所有者访问，不开启链接共享。保留原始格式和创建标签。
2. 使用 Google Drive 连接下载原件，核对共享状态和文件内容。可用 `cmp` 比对上传前后的文件，或比较两份文件的 SHA-256。原稿仅作输入。需要转为 PNG 时，在仓库外另存工作副本。
3. 按下方命令生成署名副本。核对画幅、商标、账号和水印外的像素后，只把带水印的 PNG 复制到对应的 `artwork/`。从署名版生成预览及合订本，PDF 每页的内嵌位图都要带署名。
4. 暂存本次发布的文件，运行 `node tools/check-public.cjs`。原图、私有链接或原稿附件即使只出现在 PR 分支也会公开。

### 本地提交检查

在新克隆的仓库根目录运行一次。已有自定义 Git 钩子时，将 `node tools/check-public.cjs` 接入已有的 pre-commit，保留原有检查。

```sh
git config --local core.hooksPath .githooks
```

检查读取 Git 暂存区。本地叠印工具把成图文件名与内容的校验记录保存在当前克隆的 Git 私有目录中。检查会拦截未经叠印的新增或替换成图，封面缩略图必须能从暂存的署名封面重新生成。若换了电脑或改过成图，需在提交的克隆中从私人原稿重新导出。既有的未修改成图无需重做。

拼图和合订本须先人工检查每一格或每一页的水印，并确认没有未署名的附件或图层。核对后用下列命令登记对应成品，文件内容改变后须重新检查。

```sh
node tools/check-public.cjs --reviewed-derivative works/2026-12-26-nothing-personal/Nothing-Personal.pdf
```

上述登记仅适用于合订本和手工预览。提交钩子只在启用它的本地克隆生效。不要通过网页直接上传图片。运行 `node --test tools/check-public.test.cjs` 可在临时仓库测试。

## 创作年表

每部作品放在 `works/YYYY-MM-DD-短名/`。优先用完稿日期，缺少记录时用首次收录日期。日期后面的短名用于区分同一天的作品。

在作品的 `README.md` 开头依次写一级标题、引子和分镜手记，各用一段，段落之间留空行。封面放在 `artwork/00-*.png`，文件名里的页码保留。

在仓库根目录运行 `node tools/gallery.cjs`，从已署名的封面生成缩略图，按日期从新到旧更新[首页](../README.md)和[作品目录](../works/README.md)。运行 `node tools/gallery.cjs --check` 可检查两份年表是否同步。两个脚本共用 Node.js 和 sharp，缺少依赖时运行 `npm install --prefix tools`。

## 漫画水印

[署名模板](../templates/watermark.svg)将 [X 品牌工具包](https://about.x.com/en/who-we-are/brand-toolkit)的[官方 SVG 路径](https://cdn.sanity.io/files/kjy2lb0k/production/8fb0ef0697f1fe34ca956ac86ec6ac25466d5dcc.svg)与 `@kurin0u0` 放在同一行。账号使用 Liberation Sans Bold Italic 转曲，水印无底框。X 商标归其权利人。

## 位置

为每期保存一份 `placements.json`，以 PNG 文件名为键。[《2026年游戏总结》的配置](../works/2026-12-27-my-year-in-games/placements.json)中各参数的含义如下。

| 参数 | 单位与用法 |
| --- | --- |
| `x`、`y` | 从左上角算起，署名中心占画面宽、高的百分比 |
| `width` | 署名宽度占画宽的百分比 |
| `angle` | 顺时针旋转度数。负数向右上倾斜。 |
| `ink` | 深色背景用 `light`，浅色背景用 `dark` |
| `opacity` | 可选。整组商标与账号的不透明度，大于 0 且不超过 1。省略时沿用模板的 0.755。 |

## 本地生成

在仓库根目录运行以下命令。

```sh
node tools/watermark.cjs /path/to/clean /path/to/signed works/2026-12-27-my-year-in-games/placements.json
```

输入为 8 位 sRGB 或 RGBA PNG。脚本按配置逐张导出，拒绝覆盖同名文件。底图必须在仓库外，且尚未叠印。先核对放大后的商标、账号和裁掉边栏后的画面，再把成图放入当期 `artwork/`。

## 静态表情试贴

使用现有的 Node.js 与 sharp。先从私人图库回读透明 PNG，逐张核对原件，按[清单](../references/liwen-stickers/pack.json)的 `id` 命名，例如 `A01-salute.png`。下例在同一工作区内使用两个仓库外的目录。输出目录的父目录应已存在，输出目录本身须是新目录。

```sh
manifest=references/liwen-stickers/pack.json
node tools/stickers.cjs export "$manifest" ../inputs ../stickers-01
node tools/stickers.cjs check "$manifest" ../stickers-01
node tools/stickers.cjs review "$manifest" ../stickers-01
node tools/stickers.cjs standalone "$manifest" ../stickers-01
node --test tools/stickers.test.cjs
```

- `export` 按原比例缩放，不裁切。画幅为 512 × 512，四边各留至少 12 像素透明区。先写 PNG，再从 PNG 编码无损 WebP。原画保持不变。
- `check` 也会在导出完成后自动执行。核对 `png/` 和 `webp/` 文件清单、实际格式、尺寸、体积和透明边。逐对比较全部透明度与可见像素，完全透明处忽略隐藏的 RGB 值。512 KiB 是这批样张的单文件上限。
- `review` 生成 `index.html`。把它和 `png/`、`webp/` 一起保留，解压后用浏览器打开。需要单独携带时用 `standalone` 生成内含图像的 `standalone.html`。两种页面都能切换背景、试贴尺寸和保存格式，聊天上文来自清单中的虚构例句。

两种试贴页及导出文件全部留在仓库外，不能提交或附在 PR 中。公开仓库只保留[空模板](../templates/sticker-review.html)、清单、[脚本](stickers.cjs)与测试。脚本不连接 Telegram，也不替代正式发布前的署名流程。
