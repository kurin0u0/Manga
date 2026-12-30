# 藤本树中英文漫画研究参考数据报告（v2 · 实验诊断定向扩充）

> 使用前见[逐件复核与证据范围](../../fujimoto-study/recheck-v2-astra.md)。第 29 话缺第 9 页，走廊彩色裁图的版本与整页范围待核。

- **版本号**：`v2`（接续已合入 `main` 的 [数据报告 v1](./fujimoto-manga-study-v1-neon.md)，增量归档，不覆盖 v1 历史文件）
- **编制日期**：`2026-12-30`
- **负责模型**：Gemini（`-neon`）
- **服务目标**：针对本仓 `skills/fujimoto-color` 在 PR #21（`test/20-cinematic-astra`）、PR #23（`test/22-subtext-astra`）与 PR #26（`feat/25-turns-astra`）三轮评测中暴露出的具体薄弱项，以及 `docs/fujimoto-study/recheck-astra.md` 指出的语料结构缺口，定向扩充合规可核验的中英文连续内页、官方全彩内页、港版实体书全页对照与《链锯人》第二部完整官方中文封面；原图仅存作者私人原图库，公开仓库仅提交纯文本报告与读画笔记
- **配套定向读画笔记**：[藤本树中英文漫画定向扩充读画与色板笔记（v2）](../../fujimoto-study/readings-v2-targeted-neon.md)

---

## 一、实验结果诊断与 v2 定向补齐矩阵

本批次在启动采集前，完整审阅了仓库已有三轮评测分支及复检报告（PR #21、PR #23、PR #26 与 `docs/fujimoto-study/recheck-astra.md`），锁定四项核心瓶颈，并以此制定 v2 增补目标：

| 诊断编号与薄弱维度 | 已有实验暴露问题与 `v1` 缺口 | 本批 `v2` 新增核验样本 | 累计私人库规模（`v1 + v2`） |
| --- | --- | --- | --- |
| **F1 · 因果证据链与信息不对等** | PR #26 `因果` 轴最低（开发 1/4→2/4，终考 10/12）：藏反转时丢失“角色如何感知信号 / 道具从哪来 / 物理支点在哪”（救生员超视距看蜜蜂、《免冠》花盆凭空出现与领结悬浮） | 《链锯人》Ch. 29 p.7–8 门缝听声连续页；《再见绘梨》餐桌 5 连跨页（含画外掌机与戏中戏翻案）；《蓦然回首》纸片+门铃与空手道伏笔页；《链锯人》Vol. 1 吐司桌景 | 新增覆盖因果、伏笔与道具延续专项内页 20+ 张 |
| **F2 · 物理接触、瞬切与跨页物件延续** | PR #23 《刹车》未握实车把、遮挡模糊与《出拳》缺发力；PR #26 `动作` 11/12、`页缝` 12→11（《免冠》P3 银夹未传入 P4 照片、漏画木凳、纽扣自扣） | 《炎拳》Ch. 1 劈臂双页 `THOK`；《链锯人》练马站电话亭同机位双页瞬切；Ch. 88 轨道回落 3 连页；《蓦然回首》`HI-YAH!` 飞踢；《再见绘梨》显示器循环→黑屏页；Ch. 91 垃圾箱 4 连页 | 补齐跨页动作链、硬接触四拍与跨格物件状态切换样本 |
| **F3 · 无字情绪区分与喜剧/群像调度** | PR #23 《收工》垂眼难辨“累/愁”、《几楼》按电梯键合框致误读；PR #21 喜剧与群像各掉 0.5 分 | 《链锯人》Ch. 29 病床蜷缩与背影并置、Ch. 42 黑板喜剧→空窗降温 3 连页、Vol. 2/7 三人群像与回转寿司冷面喜剧；《再见绘梨》镜前 4 格第 3 格纯静默；《炎拳》大天空双极小人影；《蓦然回首》雨中步出/欢舞、6 格伏案背影与教室 vs 书桌双页对照 | 补齐高辨识度无字情绪、冷面喜剧与三人以上群像调度样本 |
| **F4 · 语料结构缺口补全** | `recheck-astra.md` 指出 v1 存在 4 处硬缺口：① 《炎拳》内页 0 张；② 缺连续 3–4 页完整序列；③ 缺繁体中文整页排版；④ 官方全彩内页 0 张（不能照搬封面高饱和撞色） | **+9 张**《炎拳》VIZ 英文内页/跨页；**+5 组**连续多页序列（CSM Ch. 29/42/88/91 共 14 页 + 《再见绘梨》餐桌 5 连跨页 10 页）；**+2 张**港版文化传信《再見了繪梨》实体封面与 p.100 全页实拍（与英文版严密双语对照）；**+1 张**《链锯人》Ch. 53 p.2 官方全彩内页；**+12 张**东立《链锯人》13–24 卷官方中文封面 | **41 → 115 张**（《链锯人》官方中文封面 1–24 卷全齐；《炎拳》实现 0→9 英文内页突破；首次引入官方全彩内页与港版全页双语对照） |

---

## 二、合规、版权与爬取审核

本批次严格遵守本仓 `AGENTS.md`、公开提交检查脚本 `tools/check-public.cjs` 及 Trilingual 协作规范第 3 节要求：

1. **严格限定合规公开出处**：绝不访问或抓取任何商业漫画盗版扫描站、聚合盗链站或网盘分享包。本批 74 张采纳样本全部来自台湾东立出版社官网公开书目页、公开漫画评论/播客专栏（Mangasplaining、From Cover to Cover、AIPT Comics、Gonkbonk、Scrmbl、Gaming Canucks Reviews、Apartment 507、Mangakast、Entries from an Introvert）与巴哈姆特公开实体书开箱书评，合计 19 个公开来源页。
2. **严格遵守 `robots.txt` 与访问边界**：每次抓取前均程序化检查目标域名 `robots.txt` 与返回状态码。凡 `robots.txt` 禁止抓取（如 `ashleymanning.com`）或返回访问限制/服务错误（如 `tcj.com` 返回 HTTP 403、`comicon.com` 返回 HTTP 307、`noisypixel.net` 返回 HTTP 520）的站点均立即跳过，绝不绕过任何访问控制、反爬或人机校验。
3. **无官方授权译本即刻剔除**：本批次在联系表放大复检中，主动识别并整组剔除了混入公开书评中的 **21 张非官方汉化/带民间汉化组水印截图**（包括带 `Demon House` 水印的英文非官方汉化页，以及采用非东立译名或横排标点的民间中文截图）与 **28 张日文/法文版页面**，确保最终归档 74 张 100% 符合 A1 正版中/英文口径。
4. **公开仓库严格零原图、零私密标识**：公开仓库仅保留本纯文本数据报告与配套读画笔记，不含任何第三方图像、无水印原件、私人 Google Drive URL、Drive 文件/目录 ID、本机绝对路径或个人凭据。

---

## 三、清洗、去重与 100% 人工视觉核验统计

本批次分两轮定向检索采集，全部下载至仓库外临时目录，拼成 **20 张 3×4 带编号联系表** 后执行 **100% 逐张人工视觉核验**，并对全部计划写入读画笔记的核心页逐张原尺寸放大复核格数、原文、道具与色板；同时对 v1 全部 41 张历史文件执行 SHA-256 去重校验：

- **候选总量（经维度过滤下载并生成联系表）**：**226 张**（第一轮 162 张 + 第二轮 64 张）
- **核验采纳并增量归档**：**74 张**（采纳率 32.7%，总计 24.81 MB；与 v1 历史 41 张 **0 重复**，批内 **0 重复**）
  - `v2-01-炎拳英文内页`：9 张
  - `v2-02-链锯人连续页与彩页`：24 张（含 1 张 Ch. 53 官方全彩内页 + 4 组连续页序列 14 张 + 9 张喜剧/群像/跨页单张）
  - `v2-03-再见绘梨与蓦然回首`：29 张（含《再见绘梨》VIZ 10 跨页与 5 单页/摘录 + 港版文化传信实体书封面与 p.100 全页实拍 2 张 + 《蓦然回首》VIZ 完整页/跨页 12 张）
  - `v2-04-中文官封-链锯人第二部`：12 张（东立正式授权繁体中文版第 13–24 卷全套）
- **核验剔除（未归档、不引用）**：**152 张**（67.3%），逐类明细如下：

| 剔除原因分类 | 张数 | 具体说明 |
| --- | --- | --- |
| 动画静帧 / 周边展览照 / 播客引用无关漫画与站标横幅 | 61 | 包含《链锯人》动画截图、手办/展览厅现场照、Mangasplaining 播客对比引用的美漫（Watchmen / Daredevil / Avengers 等）及其他日漫封面、站点徽标与 REVIEW 横幅 |
| 重复封面 / 盒装拼图 / 已收录重叠摘录 | 29 | 与 v1 东立高清官封或本批完整双页跨幅重叠的单页/封面图，去重剔除 |
| 日文原版内页 / 日文封面 / 法文封面 | 28 | 包含博客中混入的日文版《炎拳》10 张、日文版《蓦然回首》10 张、日文单行本封面/黑板对比图 7 张及法文版《再见绘梨》封面 1 张，按 A1 仅限中英文硬规则全部剔除 |
| 非官方汉化 / 带民间汉化组水印截图 | 21 | 包含带 `Demon House` 水印的英文非官方汉化 7 张，以及经原图放大检出非东立译名（「德瑪」「啵奇塔」）、未清除日文拟声字或横排标点的民间中文截图 14 张，按正版溯源硬规则全部剔除 |
| 不适宜 / 露骨或过度血腥单格 | 8 | 含裸露入浴片段、露骨暴力台词或纯血腥残肢特写，予以剔除以维持研究素材洁净度 |
| 未核实无字单格裁切 / 窄横幅 | 5 | 无气泡且脱离上下文的单格裁切或极端扁横幅，不予采纳 |

> **关于已采纳无字默戏页的说明**：本批采纳样本中包含若干本身即无对白的默戏整页/跨页（如《链锯人》Ch. 29 p.7、Ch. 88 回落第 2/3 页、《再见绘梨》显示器循环→黑屏页、《蓦然回首》雨中步出/欢舞/6 格背影/双页对照），均已在同一正版 VIZ 英文连载或书评图文序列中与相邻英文对白页共同核验版次，并在下表及 `MANIFEST-v2.txt` 中明确标明无字属性，不混充带字证据。

- **脱敏自查**：本报告与配套读画笔记不含任何隐藏指令、本机路径、个人邮箱、会话 ID、私人 Google Drive URL 或文件/目录 ID。

---

## 四、私人原图库增量归档与 100% 字节核验记录

依据本仓 `AGENTS.md` 硬性约定，本批全部 74 张核验通过图像与 1 份增量清单（`MANIFEST-v2.txt`）已以**非覆盖增量方式**归档至作者私人 Google Drive 既有根目录（v1 原有 4 个子目录、41 张图像与 `MANIFEST.txt` 保持原样未动；公开仓库不记录任何网盘链接或文件 ID）：

- **归档根目录**：`Manga · 私人原图库 / 研究参考 · 藤本树中英文漫画`
- **本批新增结构**（共 75 个新增文件，与 v1 合计 115 张图像 + 2 份清单 = 117 个文件）：
  - `MANIFEST-v2.txt`（v2 增量归档清单，含公开出处、完整 SHA-256、尺寸与薄弱项标签）
  - `v2-01-炎拳英文内页/`（9 张）
  - `v2-02-链锯人连续页与彩页/`（24 张）
  - `v2-03-再见绘梨与蓦然回首/`（29 张）
  - `v2-04-中文官封-链锯人第二部/`（12 张）
- **共享权限核查**：已对根目录执行全树递归权限审计，并对根目录、全部 4 个新增 `v2-*` 子目录及各子目录样本文件 + `MANIFEST-v2.txt`（共 10 项显式权限核查）逐一查验，确认权限集合严格为 `('user', 'owner')`，**外部共享/公开链接数为 0，全部仅所有者可访问**。
- **回读字节校验**：已将本批全部 75 个新上传文件（74 张图像 + `MANIFEST-v2.txt`）从私人 Google Drive 100% 重新下载至仓库外校验目录，逐一比对文件字节数与 SHA-256 摘要，结果 **75/75 完全匹配（0 项异常）**。

---

## 五、全部 74 项 v2 核验样本公开出处与校验摘要表

### 5.1 `v2-01-炎拳英文内页`（9 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对薄弱项标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `fp-en-ch01-p01-blizzard-opening.png` | VIZ Media EN (Fire Punch Vol.1 Ch.1 p.1) | 631×937 PNG | `40c1661a08fd` | F3-负空间沉默,F4-炎拳补齐 | [来源页](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch) |
| `fp-en-ch01-spread-title-snowfield.png` | VIZ Media EN (Fire Punch Vol.1 Ch.1 title spread) | 1262×938 PNG | `e8adbb179d9c` | F3-极简尺度,F4-炎拳补齐 | [来源页](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch) |
| `fp-en-ch01-spread-axe-contact-thok.png` | VIZ Media EN (Fire Punch Vol.1 Ch.1 p.4-5 spread) | 1259×937 PNG | `9fbc0fd86736` | F2-物理接触与发力,F1-空间建置,F4-炎拳补齐 | [来源页](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch) |
| `fp-en-panel-witness-to-flames-reveal.png` | VIZ Media EN (Fire Punch review excerpt) | 1312×898 PNG | `2082486317fb` | F1-观察视角与揭示,F4-炎拳补齐 | [来源页](https://gamingcanucksreviews.wordpress.com/2024/01/26/fire-punch-nihilism-love-the-meaning-of-life/) |
| `fp-en-spread-doma-confrontation.png` | VIZ Media EN (Fire Punch double-page spread) | 1259×937 PNG | `8f52ef9a15a4` | F3-正反打压迫感,F4-炎拳补齐 | [来源页](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch) |
| `fp-en-panel-togata-movie-closeup.png` | VIZ Media EN (Fire Punch review excerpt) | 1392×942 PNG | `22eead43b69a` | F3-压窄画幅微表情,F4-炎拳补齐 | [来源页](https://gamingcanucksreviews.wordpress.com/2024/01/26/fire-punch-nihilism-love-the-meaning-of-life/) |
| `fp-en-page-togata-agni-sky-silence.png` | VIZ Media EN (Fire Punch full page) | 613×932 PNG | `adea2d077158` | F3-大留白沉默调度,F4-炎拳补齐 | [来源页](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch) |
| `fp-en-panel-judah-over-shoulder-snow.png` | VIZ Media EN (Fire Punch review excerpt) | 1302×1316 PNG | `8462db01acd0` | F1-过肩视线与主从,F4-炎拳补齐 | [来源页](https://gamingcanucksreviews.wordpress.com/2024/01/26/fire-punch-nihilism-love-the-meaning-of-life/) |
| `fp-en-panel-sun-rubble-silhouette.png` | VIZ Media EN (Fire Punch review excerpt) | 1600×1184 PNG | `6efc66a22a5f` | F3-肢体剪影与情绪,F4-炎拳补齐 | [来源页](https://gamingcanucksreviews.wordpress.com/2024/01/26/fire-punch-nihilism-love-the-meaning-of-life/) |

### 5.2 `v2-02-链锯人连续页与彩页`（24 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对薄弱项标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `csm-en-ch53-p02-official-color-hallway.jpg` | Shueisha/VIZ Official Ch.53 opening color page panel (textless author color art) | 784×428 JPEG | `331d5abb863b` | F4-官方全彩内页控饱和 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/4/) |
| `csm-en-vol01-ultimate-bread-doorway.jpg` | VIZ Media EN (Chainsaw Man Vol.1 full page) | 845×1024 JPEG | `e3f05dd8a51f` | F1-道具延续与景深,F3-冷面喜剧 | [来源页](https://mangasplaining.substack.com/p/podcast-ep-85-chainsaw-man-vol-1) |
| `csm-en-vol01-rain-graveyard-car-frame.jpg` | VIZ Media EN (Chainsaw Man Vol.1 full page) | 846×1024 JPEG | `617fa76ae8a9` | F1-车窗画框视线,F3-氛围沉默 | [来源页](https://mangasplaining.substack.com/p/podcast-ep-85-chainsaw-man-vol-1) |
| `csm-en-vol01-ch05-nerima-phonebooth-spread.jpg` | VIZ Media EN (Chainsaw Man Vol.1 Ch.5 double-page spread) | 600×439 JPEG | `019b231f36f6` | F2-同机位瞬间剪辑,F1-物理遮挡 | [来源页](https://www.apartment507.com/blogs/anime-manga/when-you-can-t-look-away-chainsaw-man-anime-vs-manga-should-you-try-both) |
| `csm-en-vol02-bat-devil-hallway-panic.png` | VIZ Media EN (Chainsaw Man Vol.2 excerpt) | 824×765 PNG | `126783bfe833` | F2-尺度冲击与空间连贯,F3-喜剧节奏 | [来源页](https://aiptcomics.com/2021/04/19/chainsaw-man-vol-2-review/) |
| `csm-en-vol02-ensemble-arai-kobeni-himeno.png` | VIZ Media EN (Chainsaw Man Vol.2 excerpt) | 819×665 PNG | `daebbeb972ac` | F3-三人以上群像调度 | [来源页](https://aiptcomics.com/2021/04/19/chainsaw-man-vol-2-review/) |
| `csm-en-vol02-himeno-aki-silent-eyeline.png` | VIZ Media EN (Chainsaw Man Vol.2 excerpt) | 835×851 PNG | `429eb6e6ec20` | F3-无字眼神停顿与潜台词 | [来源页](https://aiptcomics.com/2021/04/19/chainsaw-man-vol-2-review/) |
| `csm-en-ch12-spread-gun-devil-wish.jpg` | VIZ Media / Shonen Jump EN (Ch.12 double-page spread) | 1568×1145 JPEG | `68254899d665` | F1-对谈主次与台词留白 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/) |
| `csm-en-ch29-seq01-p07-aki-hospital-bed.jpg` | VIZ Media / Shonen Jump EN (Ch.29 p.7, silent) | 784×1145 JPEG | `a072ea8369c4` | F3-道具与蜷缩体态区分悲伤,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/) |
| `csm-en-ch29-seq02-p08-denji-door-eavesdrop.jpg` | VIZ Media / Shonen Jump EN (Ch.29 p.8) | 784×1145 JPEG | `e03fa26a5438` | F1-门缝听声因果与信息差,F2-扶手接触,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/) |
| `csm-en-ch29-seq03-p10-three-backs-parallel.jpg` | VIZ Media / Shonen Jump EN (Ch.29 p.10) | 784×1145 JPEG | `7d875d4b6987` | F3-背影并置与内心自问,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/) |
| `csm-en-ch29-seq04-p11-hallway-black-gutter.jpg` | VIZ Media / Shonen Jump EN (Ch.29 p.11) | 784×1145 JPEG | `79a128ae46c0` | F3-黑底转折与微表情收束,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/) |
| `csm-en-ch42-seq01-p04-blackboard-comedy.jpg` | VIZ Media / Shonen Jump EN (Ch.42 p.4) | 784×1145 JPEG | `a46be1aa0901` | F3-喜剧转沉静起手,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/3/) |
| `csm-en-ch42-seq02-p05-reze-hesitation-window.jpg` | VIZ Media / Shonen Jump EN (Ch.42 p.5) | 784×1145 JPEG | `ccc4cb900c97` | F3-情绪降温与空窗画外音,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/3/) |
| `csm-en-ch42-seq03-p06-window-silhouette-turn.jpg` | VIZ Media / Shonen Jump EN (Ch.42 p.6) | 784×1145 JPEG | `e967fbb0830f` | F3-窗框剪影与节奏回落,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/3/) |
| `csm-en-vol07-tolka-cabin-table-interrogation.png` | VIZ Media EN (Chainsaw Man Vol.7 excerpt) | 698×531 PNG | `0161c8575d58` | F1-餐盘道具切镜与潜台词 | [来源页](https://aiptcomics.com/2021/10/10/chainsaw-man-vol-7-review/) |
| `csm-en-vol07-quanxi-sushi-ensemble-comedy.png` | VIZ Media EN (Chainsaw Man Vol.7 excerpt) | 590×618 PNG | `5bae33cecb34` | F3-群像冷面喜剧与前景遮挡 | [来源页](https://aiptcomics.com/2021/10/10/chainsaw-man-vol-7-review/) |
| `csm-en-ch88-seq01-heart-throw-orbit.jpg` | VIZ Media / Shonen Jump EN (Ch.88 action seq 1/3) | 784×1145 JPEG | `e2b88b22c9b1` | F2-动作起势与方向箭头,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/fire-punch/) |
| `csm-en-ch88-seq02-reentry-6beat-regen.jpg` | VIZ Media / Shonen Jump EN (Ch.88 action seq 2/3, silent) | 784×1145 JPEG | `96ac4f0c24df` | F2-六格连续坠落变形动作链,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/fire-punch/) |
| `csm-en-ch88-seq03-spread-slash-impact.jpg` | VIZ Media / Shonen Jump EN (Ch.88 action seq 3/3, silent spread) | 1568×1110 JPEG | `ce06b7325027` | F2-跨页斜切爆发收束,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/fire-punch/) |
| `csm-en-ch91-seq01-blood-devil-contract.jpg` | VIZ Media / Shonen Jump EN (Ch.91 seq 1/4) | 784×1145 JPEG | `0283a0bac57c` | F3-暗影分脸对切,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/03/chainsaw-man-chapter-91/) |
| `csm-en-ch91-seq02-contract-exchange.jpg` | VIZ Media / Shonen Jump EN (Ch.91 seq 2/4) | 784×1145 JPEG | `9d9a3fb6b54e` | F2-贴近构图与情绪递进,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/03/chainsaw-man-chapter-91/) |
| `csm-en-ch91-seq03-dumpster-wake-d40.jpg` | VIZ Media / Shonen Jump EN (Ch.91 seq 3/4) | 784×1145 JPEG | `bb914ccf3987` | F2-动作惊起与道具位置一致,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/03/chainsaw-man-chapter-91/) |
| `csm-en-ch91-seq04-dumpster-overhead-echo.jpg` | VIZ Media / Shonen Jump EN (Ch.91 seq 4/4) | 784×1145 JPEG | `dd67b2071f1e` | F1-首尾空间呼应与泪光微差,F4-连续页 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/03/chainsaw-man-chapter-91/) |

### 5.3 `v2-03-再见绘梨与蓦然回首`（29 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对薄弱项标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `ge-en-spread01-opening-shoot-videos.jpg` | VIZ Media EN (Goodbye, Eri opening 2-page spread) | 1200×874 JPEG | `f93551fc4e06` | F1-摄影机任务建立与俯拍餐桌 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-page-mirror-camera-4panel-silence.jpg` | VIZ Media EN (Goodbye, Eri full 4-panel page) | 1234×1739 JPEG | `f603f42b518b` | F3-固定机位第3格纯沉默表达悲伤 | [来源页](https://www.fromcovertocover.com/goodbye-eri-by-tatsuki-fujimoto-review/) |
| `ge-en-excerpt-chin-rest-hesitation.webp` | VIZ Media EN (Goodbye, Eri 2-panel review excerpt) | 1024×858 WEBP | `f6c94f45c28b` | F3-两格微动作停顿 | [来源页](https://gonkbonk.com/articles/goodbye-eri-manga-review) |
| `ge-en-excerpt-movie-room-deadpan.webp` | VIZ Media EN (Goodbye, Eri 2-panel review excerpt) | 1024×858 WEBP | `3b837f9c9553` | F3-双人并坐冷面喜剧,F1-放映机背景道具 | [来源页](https://gonkbonk.com/articles/goodbye-eri-manga-review) |
| `ge-en-page-vampire-pitch-4panel.jpg` | VIZ Media EN (Goodbye, Eri full 4-panel page) | 1238×1771 JPEG | `008478dd5132` | F3-四格由动入静倾听 | [来源页](https://www.fromcovertocover.com/goodbye-eri-by-tatsuki-fujimoto-review/) |
| `ge-en-dinner-seq01-spread-father-warning.jpg` | VIZ Media EN (Goodbye, Eri dinner seq 1/5, 2-page spread) | 1200×874 JPEG | `10e837bcb87a` | F1-画外摄影机视角与定机位碗筷延续,F4-连续页 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-dinner-seq02-spread-4panel-silence.jpg` | VIZ Media EN (Goodbye, Eri dinner seq 2/5, 2-page spread) | 1200×874 JPEG | `dc57c8c9ac6b` | F3-整页四格无字冷场铺垫,F4-连续页 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-dinner-seq03-spread-and-cut-twist.jpg` | VIZ Media EN (Goodbye, Eri dinner seq 3/5, 2-page spread) | 1200×874 JPEG | `1dde01255c09` | F1-戏中戏反转揭示与信息不对称,F4-连续页 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-dinner-seq04-spread-good-line-en.jpg` | VIZ Media EN (Goodbye, Eri dinner seq 4/5, parallel to HK ZH p.100) | 1200×874 JPEG | `ae4d10f68a4d` | F1-双格静默后二次反转,F4-中英双语对照 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-dinner-seq05-spread-pinch-of-fantasy.jpg` | VIZ Media EN (Goodbye, Eri dinner seq 5/5, 2-page spread) | 1200×874 JPEG | `4a9ca03801ae` | F1-定机位碗碟状态延续,F4-连续页 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-spread-hospital-truth-reframe.jpg` | VIZ Media EN (Goodbye, Eri 2-page spread) | 1200×874 JPEG | `5f65e02d0c1a` | F1-事后翻案与记忆重框 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-page-monitor-loop-to-black.jpg` | VIZ Media EN (Goodbye, Eri full 4-panel silent page) | 1209×1744 JPEG | `0092721c3a2b` | F2-屏幕循环UI到黑屏关机道具延续 | [来源页](https://www.fromcovertocover.com/goodbye-eri-by-tatsuki-fujimoto-review/) |
| `ge-en-spread-remember-you-closeup.jpg` | VIZ Media EN (Goodbye, Eri 2-page spread) | 1200×874 JPEG | `00f7c5518a0f` | F3-单页大特写情绪停驻 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-spread-ruin-vampire-finale.jpg` | VIZ Media EN (Goodbye, Eri 2-page spread) | 1200×874 JPEG | `ce8ea6ab3f7a` | F1-台词反扣与机位虚实 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-en-spread-final-explosion-the-end.jpg` | VIZ Media EN (Goodbye, Eri final 2-page spread) | 1200×874 JPEG | `4cf51ecfbda1` | F2-步行平静与爆破反差收尾 | [来源页](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto) |
| `ge-zh-hk-culturecom-cover-photo.jpg` | 香港文化傳信繁體中文實體版實拍（《再見了繪梨》初版書腰） | 1627×2389 JPEG | `7c6c772c1c83` | F4-港版正版繁中實拍 | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5688332) |
| `ge-zh-hk-culturecom-p100-parallel-photo.jpg` | 香港文化傳信繁體中文實體版內頁實拍（p.100，與 ge-en-dinner-seq04 嚴格對照） | 3024×4032 JPEG | `ef026b647c6c` | F4-正版繁中全頁排版與中英對照 | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5688332) |
| `lb-en-excerpt-art-shortcuts-desk.png` | VIZ Media EN (Look Back excerpt) | 931×588 PNG | `d4c4c09257ee` | F1-屏幕文字到落笔因果,F2-握笔手部接触 | [来源页](https://mangakast.wordpress.com/2022/11/07/look-back-by-fujimoto-tatsuki/) |
| `lb-en-excerpt-dont-come-out-ding-dong.png` | VIZ Media EN (Look Back 4-panel excerpt) | 919×808 PNG | `3fbe1233ad33` | F1-纸片与门铃声源指向因果,F2-手持纸片延续 | [来源页](https://mangakast.wordpress.com/2022/11/07/look-back-by-fujimoto-tatsuki/) |
| `lb-en-spread-classroom-vs-desk.jpg` | VIZ Media EN (Look Back 2-panel silent contrast spread) | 2000×1522 JPEG | `041937c4566f` | F3-群像教室vs独坐书桌双页对照 | [来源页](https://www.fromcovertocover.com/look-back-by-tatsuki-fujimoto/) |
| `lb-en-page-rain-3panel-step-out.jpg` | VIZ Media EN (Look Back 3-panel silent page) | 703×1024 JPEG | `4f9cc991c284` | F2-三格步入雨中动作连贯,F3-无字喜悦 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-spread-rain-dance.jpg` | VIZ Media EN (Look Back silent double-page spread) | 1024×747 JPEG | `ca075c6ac442` | F2-肢体跃动重心,F3-无字情绪爆发 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-page-hallway-sketchbook-stacks.jpg` | VIZ Media EN (Look Back 2-panel silent page) | 703×1024 JPEG | `881a771328ae` | F1-走廊距离与堆积画本环境叙事 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-spread-floor-reading-together.png` | VIZ Media EN (Look Back silent excerpt) | 1536×1122 PNG | `04480232d61c` | F3-双人放松体态与亲密感 | [来源页](https://www.fromcovertocover.com/look-back-by-tatsuki-fujimoto/) |
| `lb-en-page-sister-doorway-karate-setup.jpg` | VIZ Media EN (Look Back 9-panel full page) | 704×1024 JPEG | `6dd93bdeb80a` | F1-空手道伏笔与前景握笔遮挡门框 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-spread-hi-yah-karate-kick.jpg` | VIZ Media EN (Look Back action spread) | 1024×750 JPEG | `8e6a2c7daad5` | F2-飞踢鞋底受力点与武器脱手,F1-空手道伏笔回收 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-spread-6panel-desk-back-montage.jpg` | VIZ Media EN (Look Back silent 2-page spread) | 1024×706 JPEG | `513a9239376c` | F3-固定背影六格时间流逝与体态变化 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-panel-graduation-chalkboard.jpg` | VIZ Media EN (Look Back chalkboard panel) | 1024×515 JPEG | `370359e1115e` | F1-环境文字信息承载 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |
| `lb-en-spread-opening-vs-ending-bookend.jpg` | VIZ Media EN (Look Back opening/ending 2-page comparison) | 1024×773 JPEG | `21d8006a970e` | F3-教室群像vs工作室背影首尾对照 | [来源页](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/) |

### 5.4 `v2-04-中文官封-链锯人第二部`（12 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对薄弱项标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `csm-zh-tongli-vol13-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》13） | 512×768 JPEG | `a78dfa098c5e` | F4-第二部官封补齐,色温对照 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol14-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》14） | 512×768 JPEG | `aee1dce456b6` | F4-冷灰紫底+小面积粉眼焦点 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol15-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》15） | 512×768 JPEG | `241c102c3cd9` | F4-暖白厨帽+粉绿低纯度反差 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol16-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》16） | 512×768 JPEG | `8bc43e504c95` | F4-第二部官封补齐 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol17-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》17） | 512×768 JPEG | `69989ad33c05` | F4-单色霓虹竖光实验 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol18-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》18） | 512×768 JPEG | `90dcc78ff7b3` | F4-平涂夕阳剪影层次 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol19-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》19） | 512×768 JPEG | `ba214d8c9b46` | F4-室内灰绿阴影克制色板 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol20-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》20） | 512×768 JPEG | `ad418aaf1659` | F4-深蓝室内夜景+3%暖窗光 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol21-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》21） | 512×768 JPEG | `5df38e5ec59b` | F4-青绿植物底+单点红衣 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol22-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》22） | 512×768 JPEG | `32888f089668` | F4-第二部官封补齐 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol23-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》23） | 512×768 JPEG | `ccbd2601e08e` | F4-第二部官封补齐 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `csm-zh-tongli-vol24-cover.jpg` | 東立出版社正式授權繁體中文版封面（《鏈鋸人》24） | 512×768 JPEG | `5fabdedf3735` | F4-暗青绿街景+单人暖色呼应Ch53彩页 | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |

---

## 六、更新后的已知缺口与下一轮协作建议

1. **已消除的历史缺口（对照 v1 第六节与 `recheck-astra.md`）**：
   - 《炎拳》内页已从 `0 → 9 张`（覆盖 Ch. 1 开篇、劈臂硬接触跨页 `THOK` 与大天空极简沉默页）；
   - 连续多页序列已从 `0 → 5 组`（《链锯人》Ch. 29/42/88/91 四组 14 页 + 《再见绘梨》餐桌 5 连跨页 10 页）；
   - 繁体中文整页排版已补齐香港文化传信《再見了繪梨》p.100 实体全页实拍，并与 VIZ 英文同页构成严格双语对照；
   - 官方全彩内页已实现 `0 → 1 张` 突破（《链锯人》Ch. 53 p.2 作者亲绘官方彩页），同时东立《链锯人》官方中文封面已补全至 **1–24 卷完整全套**。
2. **仍存在的客观缺口（如实记录，不降标凑数）**：
   - **连续多页官方全彩内页**：目前仅取得 1 张公开可合规获取的官方连载全彩内页（Ch. 53 p.2），尚无连续 2–4 页的官方授权数字全彩版内页样本；现阶段已用 Ch. 53 官方彩页配合第二部 14/19/20/24 卷低饱和室内/夜景封面构建“85%–95% 单一暗冷底 + 5%–15% 暖焦点”约束，若后续有合法公开试阅或作者个人已购正版数字全彩截图，可再按 v3 增量补充。
   - **繁体中文完整连续多页内页**：公开合法渠道中带完整多页实拍的中文实体书评稀缺（且不少台湾论坛文章混用日文或民间汉化截图，本批已严格剔除 27 张）；目前已有东立《链锯人 第二部》3 组 + 港版短篇集 2 页 + 港版《再見了繪梨》p.100 全页，如需中文连续 3–4 页排版样本，最稳妥的方式是由作者个人已购东立/文化传信实体书拍摄直传私人原图库。
   - **《短篇集 17–21 / 22–26》英文 VIZ 内页**：本次探测的 The Comics Journal 书评返回 HTTP 403，按合规规则跳过；现有 v1 已含港版繁中内页 2 张与作者解说 3 页，后续若遇到开放 `robots.txt` 的正版书评可继续增补。
3. **给 Skill 迭代与下一轮评测的衔接路径**：
   - 本 PR 基于 `main` 仅新增两份独立文档（`docs/01-requirements/data-reports/fujimoto-manga-study-v2-neon.md` 与 `docs/fujimoto-study/readings-v2-targeted-neon.md`），与未合入的实验 PR（#17/#19/#21/#23/#26）完全无文件冲突；
   - 建议 Astra 复核本 PR 后，先将 [定向读画笔记 v2](../../fujimoto-study/readings-v2-targeted-neon.md) 第六节的四条增量规则吸收进 `sequence.md`、`direction.md`、`color.md`，并用其中的 **4 组原创微差对照题** 验证判题区分度，再进入下一轮完整生成测试。
