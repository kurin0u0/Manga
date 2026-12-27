# 本仓库的漫画制作约定

- 每期新作在 `works/` 下按 `YYYY-MM-DD-作品短名` 建目录，例如 `works/2026-12-26-nothing-personal/`。优先用完稿日期，缺少记录时用首次收录日。同日作品用短名区分。修订沿用原目录，保留画面页码。
- 作品 `README.md` 开头依次写一级标题、引子和分镜手记，段落间留空行。用已署名的 `artwork/00-*.png` 作封面。在根目录运行 `node tools/gallery.cjs`，同步首页和 `works/README.md` 的倒序年表。首页只维护作品索引和共用资源入口。
- 本期成图放在 `artwork/`，每张独立提示词放在 `prompts/`。配文、出处、使用说明和叠印位置都保存在当期目录。引用外部形象时记录原作者、原作链接和适用许可。
- 默认采用 `templates/default-prompt.txt` 的两步流程。生成模型只接收原画部分。每张图用 `tools/watermark.cjs` 和 `templates/watermark.svg` 叠印 X 商标与 `@kurin0u0`。不要用字体 X 代替商标。
- 逐张选点，将位置写入本期 `placements.json`。先在仓库外处理未署名的原画，再把带水印的 PNG 放入本期目录和交付包。发布前核对水印外像素、账号拼写、裁去上下栏后的可读性和链接。
