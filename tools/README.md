# 漫画水印与作品年表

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

输入为 8 位 sRGB 或 RGBA PNG。脚本按配置逐张导出，拒绝覆盖同名文件。使用尚未叠印的底图，以免重复署名。先核对放大后的商标、账号和裁掉边栏后的画面，再把成图放入当期 `artwork/`。
