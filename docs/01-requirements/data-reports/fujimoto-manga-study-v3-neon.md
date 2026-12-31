# 藤本树中英文漫画研究参考数据报告（v3 · 动作余势、媒介分层与清底专项扩充）

- **版本号**：`v3`（接续已合入 `main` 的 [数据报告 v1](./fujimoto-manga-study-v1-neon.md) 与 [数据报告 v2](./fujimoto-manga-study-v2-neon.md)，增量归档，绝不覆盖历史目录）
- **编制日期**：`2026-12-31`
- **负责模型**：Gemini（`-neon`）
- **服务目标**：针对第五轮（PR #31）、第六轮（PR #33）暴露出的动作余势缺失、第三物受力脱节、高密度背景淹没小焦点及切镜地标丢失等问题，同时严格执行 [v2 复核与证据范围](../../fujimoto-study/recheck-v2-astra.md) 的证据纪律，增量补充第三批经逐张目检核验的正版英文漫画研究参考样本；原图仅存作者私人原图库，公开仓库仅保留纯文本数据报告与读画笔记
- **配套读画笔记**：[藤本树中英文漫画第三批读画笔记（v3）](../../fujimoto-study/readings-v3-motion-neon.md)
- **配套评测基准**：[第三批资料与去饱和数据集 Spec](../../dataset-v3/spec-neon.md) 与 [`eval/benchmark-v3/`](../../../eval/benchmark-v3/README.md)

---

## 一、从前六轮评测暴露出的补齐目标（对应 S1–S6 压力矩阵）

| 目标压力维度 | 前六轮暴露缺陷 | 本批 `v3` 新增核验参考（37 张） | 累计私人库规模（`v1 + v2 + v3`） |
| --- | --- | --- | --- |
| **S1 · 动作余势与冲量延续** | PR #33 `V4 楼际坠影` 抓袖后未画身体前冲余势；急停与受击惯性易瞬间僵直 | 《炎拳》Vol. 8 冲击整页、《17-21》破框接弹、《链锯人》Ch. 90 动作连击/受击后坐与 Ch. 94 空中折返斩击序列 | 动作余势与多拍位移样本显著补厚 |
| **S2 · 第三物受力、液滴与触点延续** | PR #33《别松手》绳脱艇环、托盘漂移、水滴落面歧义 | 《链锯人》Ch. 94 墓地踩胸+血滴落刃三拍对齐页、Ch. 90 抱护第三人受击不脱手、Ch. 97 咬指触点停留与《17-21》前景环抱 | 补齐“液滴垂直三拍”与“抱护受力不脱手”实证 |
| **S3 · 媒介屏幕与金属反光分层** | 镜面/屏幕/旧照与现实易混淆，高饱和倒影抢主体 | VIZ《Weekly Shonen Jump》18/12/03 No. 01 官封刃面倒影、Ch. 89 电视广播与电器店多屏电视墙、《再见绘梨》手机框标题页、Ch. 97 回忆互文 | 补齐电视墙、手机框与刃面降饱和倒影样本 |
| **S4 · 切高/拉远后的空间地标** | PR #33《请进》P4 切高后鞋柜凭空消失 | 《链锯人》Ch. 74 俯视室内格局、Ch. 89 高空街道行进与双页城市建筑纵深、Ch. 90 天台对峙、Ch. 94 墓地十字架过肩 | 补齐高俯视/远景建筑地标锚定样本 |
| **S5 + S6 · 密纹理清底与延迟认人** | PR #33《收绳》背景线密 18.91% 淹没水滴；无字情绪缺乏延迟滞后拍 | 《炎拳》Vol. 8 60%+ 纯白清底衬高密人物枪械页；《链锯人》Ch. 97 咬指三拍延迟认人与极简留白侧脸页、Ch. 34/78/79 紧张对峙 | **115 → 152 张**（v1 41 + v2 74 + v3 37，全库 0 字节重复） |

---

## 二、合规、版权、版次核查与严格清洗统计

本批次继续严格执行本仓 `AGENTS.md`、`tools/check-public.cjs` 与 [v2 复核纪律](../../fujimoto-study/recheck-v2-astra.md)：

1. **合规公开来源**：本批 37 张采纳样本全部来自 10 个公开漫画书评与专栏页（AIPT Comics、MangaKast、Entries from an Introvert），绝不访问任何商业漫画盗版扫描站或聚合盗链站点；所有抓取前均尊重目标站点访问边界与返回状态码。
2. **严查非官方速翻与无授权译本**：本批次在 10 张带编号联系表 100% 目检与 9 张核心页原尺寸放大复核中，主动拦截并整组剔除了混入公开博客的 **40 张非官方速翻/民间扫描水印稿**（含带韩站 `manatoki` 印记、Pochita 扫描组水印、使用 `-kun` 的非官方英译，以及发布于 2020 年 12 月、早于 VIZ 2023 年正版《22-26》发行的《预言的那由多》非官方英文速翻 2 张）。
3. **证据边界诚实标注**：
   - `ss1721-en-sasaki-bullet-catch.jpg` 本身为无对白动作页，仅因与同一篇 2023 年 4 月 MangaKast 书评中的带英文对白正版页 `ss1721-en-shikaku-vampire.jpg` 成组出现而收录，已在清单与读画笔记中显式标为同文配对无字参考；
   - `csm-en-wsj-2018-no01-color-cover.jpg` 为单张官方英文周刊彩封，严禁外推为多页全彩内页配色规程；
   - Ch. 97 序列中 5 张为 730px 左右多格摘录（下表均显式标明 `excerpt`），不混充完整单页；Ch. 89 / 90 / 94 序列均为书评精选页，不宣称页面间无跳页。
4. **候选清洗明细（116 张净新增候选 → 37 张采纳 / 79 张剔除）**：
   - 下载前已与 v1 + v2 全部 115 份已归档文件 SHA-256 比对去重，确保 116 张候选与历史库 **0 重合**；
   - 经 10 张联系表 100% 人工视觉审核与 9 张关键页原尺寸放大复检后，最终采纳 **37 张**（采纳率 31.9%，合计 `9,845,743` 字节 / 9.39 MB），剔除 **79 张**（68.1%）：

| 剔除原因分类 | 张数 | 核验记录说明 |
| --- | ---: | --- |
| 非官方速翻 / 民间扫描组水印 / 无授权前瞻译本 | 40 | `ei_ch81` 7 张（非 VIZ 速翻）、`ei_ch83` 8 张（含 `-kun` 民间速翻）、`ei_ch95` 12 张（带 Pochita 扫描组水印）、`ei_ch96` 11 张（非官方速翻及拼图）、`ei_ch97_09/10` 2 张（早于 VIZ 2023 正版发售的《预言的那由多》民间英译） |
| 局部单格裁切 / 窄横幅 / 过度血腥或与 v2 重复镜头 | 21 | `aipt_fp8_01`（1 张无字裁切）、`ei_ch89` 6 张、`ei_ch90` 5 张、`ei_ch94` 4 张（扁横幅、局部单格或极端血腥跨页）、`mk_1721_03` / `mk_ge_02..03` / `mk_csm_03..04`（5 张低清窄裁切或与 v2 重复镜头） |
| 站点广告 / 无关美漫宣传图 / 重复封面拼图 | 12 | AIPT 侧栏无关作品宣传图 7 张（Dune / Marvel / DC / Sonic），以及重复封面或二次拼接头图 5 张 |
| 实体书外封 / 日版书签开箱照（无可核中英文内页） | 6 | 实体开箱照 6 张（仅拍外封或日版赠品书签，缺少可读中英文内页） |
| **剔除小计** | **79** | 全部保留在仓库外临时目录，未上传私人库、未进任何笔记或训练依据 |

---

## 三、私人原图库增量归档与 100% 字节核验记录

依据 `AGENTS.md`，本批全部 37 张核验通过图像与 1 份增量清单（`MANIFEST-v3.txt`）已以**非覆盖增量方式**归档至作者私人 Google Drive 既有根目录（v1 与 v2 全部历史目录与 115 张图像保持原样未动；公开仓库零网盘链接、零文件/目录 ID）：

- **归档根目录**：`Manga · 私人原图库 / 研究参考 · 藤本树中英文漫画`
- **本批新增结构**（共 38 个新增文件；v1 + v2 + v3 累计 **152 张图像 + 3 份清单 = 155 个文件**）：
  - `MANIFEST-v3.txt`（v3 增量归档清单，含公开出处、完整 SHA-256、尺寸与压力因子标签）
  - `v3-01-炎拳与短篇英文内页/`（5 张）
  - `v3-02-链锯人群像与媒体序列/`（12 张）
  - `v3-03-链锯人动作余势与终章回扣/`（20 张）
- **权限审计**：已对根目录及全部 3 个新增 `v3-*` 子目录与样本文件/`MANIFEST-v3.txt` 执行全树递归 + 8 项显式权限核查，确认外部共享与公开链接数均为 **0（仅所有者可访问）**。
- **回读字节校验**：已将本批全部 38 个新上传文件（37 张图像 + `MANIFEST-v3.txt`）从私人 Google Drive 100% 重新下载至仓库外校验目录并比对 SHA-256，结果 **38/38 完全匹配（0 项异常）**。

---

## 四、全部 37 项 v3 核验样本公开出处与校验摘要表

### 4.1 `v3-01-炎拳与短篇英文内页`（5 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对压力因子标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `fp-en-vol08-action-dsh-wham.png` | VIZ Signature EN (Fire Punch Vol.8 full page) | 1034×1656 PNG | `a0eb8ab620be` | S1-高速冲击余势 | [来源页](https://aiptcomics.com/2019/10/30/fire-punch-vol-8-review/) |
| `fp-en-vol08-pistol-sparse-finale.png` | VIZ Signature EN (Fire Punch Vol.8 4-panel full page) | 998×1662 PNG | `dd6783e42a6f` | S5-纯白减笔衬高密主体,S6-绝望停顿 | [来源页](https://aiptcomics.com/2019/10/30/fire-punch-vol-8-review/) |
| `ss1721-en-shikaku-vampire.jpg` | VIZ Media EN (Before Chainsaw Man 17-21, Shikaku) | 1200×964 JPEG | `76f24dae05c7` | S2-前景环抱接触 | [来源页](https://mangakast.wordpress.com/2023/04/17/fujimoto-tatsuki-tanpenshuu-tatsuki-fujimoto-before-chainsaw-man-17-21/) |
| `ss1721-en-sasaki-bullet-catch.jpg` | VIZ Media EN (Before Chainsaw Man 17-21, Sasaki Stopped a Bullet; paired w/ review) | 1500×2250 JPEG | `000c343899b1` | S1-破框接弹冲击力与收拳余势 | [来源页](https://mangakast.wordpress.com/2023/04/17/fujimoto-tatsuki-tanpenshuu-tatsuki-fujimoto-before-chainsaw-man-17-21/) |
| `ge-en-title-smartphone-frame.png` | VIZ Media EN (Goodbye, Eri smartphone title frame) | 978×939 PNG | `f1c3e239924d` | S3-手持屏幕画中框母题 | [来源页](https://mangakast.wordpress.com/2022/04/12/sayonara-eri-goodbye-eri-by-fujimoto-tatsuki/) |

### 4.2 `v3-02-链锯人群像与媒体序列`（12 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对压力因子标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `csm-en-wsj-2018-no01-color-cover.jpg` | VIZ Weekly Shonen Jump 18/12/03 No.01 Official English Full-Color Cover | 784×1145 JPEG | `c4e7385dc904` | S3-金属刃面倒影与冷暖分层,正版英文彩封 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-chapter-96/) |
| `csm-en-ch78-phone-doorbell-tension.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.78 full page) | 784×1145 JPEG | `95aa8ae76263` | S2-电话与门铃声源交错,F1-危机因果 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/08/24/happy-birthday-denji-looking-back-at-chapter-81-of-chainsaw-man/) |
| `csm-en-ch74-bedroom-overhead-prophecy.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.74 full page, official SJ footer) | 784×1145 JPEG | `605834199823` | S4-俯视室内地标格局 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/08/24/happy-birthday-denji-looking-back-at-chapter-81-of-chainsaw-man/) |
| `csm-en-ch79-aki-gun-fiend-reveal.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.79 full page) | 784×1145 JPEG | `7282e43014ce` | S5-电线杆与空天过渡 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/08/24/happy-birthday-denji-looking-back-at-chapter-81-of-chainsaw-man/) |
| `csm-en-ch34-division4-briefing.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.34 full page) | 784×1145 JPEG | `925cd74a7c05` | S6-三人对谈层级 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-chapter-83-review/) |
| `csm-en-ch89-seq01-tv-broadcast-crowd.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 full page) | 784×1145 JPEG | `2ff0a2b938ac` | S3-电视屏幕传播,S4-群像场景切换 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch89-seq02-crowd-testimony.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 full page) | 784×1145 JPEG | `9e7ce43a7715` | S6-群像证词接力 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch89-seq03-overhead-march.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 full page) | 784×1145 JPEG | `3c2b810a5829` | S4-高空俯视人群行进秩序 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch89-seq04-chanting-fists.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 full page) | 784×1145 JPEG | `9e8aa96ab06a` | S5-前景拳头压住远景群像 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch89-seq05-tv-wall-bystanders.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 full page) | 784×1145 JPEG | `4e59d1071a27` | S3-电器店多屏电视墙与路人背影 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch89-seq06-spread-spear-kobeni.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.89 double-page spread) | 1568×1145 JPEG | `266d1e7b9d1f` | S1-双体纵深护卫态势,S4-建筑尺度地标 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/16/chainsaw-man-chapter-89/) |
| `csm-en-ch90-seq01-pochita-wakes-power.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `cc4ea95d44df` | S6-唤醒节拍 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |

### 4.3 `v3-03-链锯人动作余势与终章回扣`（20 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 针对压力因子标签 | 公开出处页 |
| --- | --- | --- | --- | --- | --- |
| `csm-en-ch90-seq02-spear-volley.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `95f80c61ad84` | S1-弹道斜射连贯 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch90-seq03-hundred-years-blade.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `ca19ff6c6d39` | S2-持械与坠刃方向一致 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch90-seq04-blood-rain-strike.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `c4b93cd61ba5` | S1-横挥起势到密集坠落 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch90-seq05-power-shielding-denji.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `0dea548a9566` | S2-抱护第三人受力姿态 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch90-seq06-bang-recoil-grab.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `7c873669e0cf` | S1-受击后坐与紧抓不放 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch90-seq07-rooftop-standoff.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.90 full page) | 784×1145 JPEG | `8d434fe961b4` | S4-楼顶天台距离对峙 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/10/26/chainsaw-man-chapter-90/) |
| `csm-en-ch94-seq01-midair-slash.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.94 full page) | 784×1145 JPEG | `70b182f387f8` | S1-空中连续折返斩击 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/21/chainsaw-man-chapter-94/) |
| `csm-en-ch94-seq02-leaping-crosscut.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.94 full page) | 784×1145 JPEG | `271b6a01db4b` | S1-飞扑交叉位移 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/21/chainsaw-man-chapter-94/) |
| `csm-en-ch94-seq03-zombie-pile-overshoulder.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.94 full page) | 784×1145 JPEG | `8db135af18db` | S4-墓地十字架与过肩视点 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/21/chainsaw-man-chapter-94/) |
| `csm-en-ch94-seq04-cemetery-droplet-standoff.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.94 full page) | 784×1114 JPEG | `dc97304c8efb` | S1-战后倒地与踩胸支点,S2-液滴垂直落点三拍 | [来源页](https://entriesfromanintrovert.wordpress.com/2020/11/21/chainsaw-man-chapter-94/) |
| `csm-en-ch97-seq01-give-hugs-dogs.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 excerpt) | 730×620 JPEG | `f6503d9c1261` | S6-环抱肢体温度 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq02-scent-causality-hunch.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 excerpt) | 732×735 JPEG | `d188e3cfb558` | F1-气味感知盲区伏笔回收 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq03-gamble-quiet-profile.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 full page) | 784×1145 JPEG | `c69270f0b7cd` | S5-极简留白侧脸双大格 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq04-ch01-smell-callback.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 full page) | 784×1145 JPEG | `813df2791f83` | S3-跨回回忆重框Ch.1 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq05-finger-bite-recognition.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 full page) | 784×1145 JPEG | `902b77ca1d54` | S2-咬指接触点,S6-三格延迟触觉认人 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq06-memorize-bite-callback.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 full page) | 784×1145 JPEG | `448213a07ac4` | S3-触觉记忆与当下互文 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq07-ms-makima-closeup.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 excerpt) | 727×718 JPEG | `e38482abb06b` | S2-手指停留在唇边延续 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq08-nayuta-intro-4panel.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 excerpt) | 731×754 JPEG | `1ddb69a41d9d` | S6-四格眼神切近 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq09-pochita-dream-talk.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 excerpt) | 737×604 JPEG | `1e4db55832f7` | S6-安静对谈收尾 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |
| `csm-en-ch97-seq10-create-that-world.jpg` | VIZ Shonen Jump EN (Chainsaw Man Ch.97 full page) | 784×1145 JPEG | `cfaeb6519c74` | S5-暗边框压住回忆收束 | [来源页](https://entriesfromanintrovert.wordpress.com/tag/chainsaw-man-review/) |

---

## 五、诚实声明与仍待后续补充的缺口

1. **152 张不等于独立故事数或测试样本数**：累计 152 张参考图中包含封面、同章精选页与局部摘录，仅用于技法研读与训练启发，不充当独立统计样本数。
2. **官方全彩连页内页依然稀缺**：本批新增了 1 张官方英文周刊彩封（`csm-en-wsj-2018-no01-color-cover.jpg`），但公开合规来源中仍极难获得带官方英文/中文对白的连续多页官方全彩内页（如全彩版单行本完整连页）。后续若作者自行购入电子正版全彩卷并存入私人库，可作为 v4 补足目标。
3. **繁体中文正式内页仍偏少**：本批 37 张均为 VIZ / Shonen Jump 英文正版页，港台中文实体/电子内页未有新增（目前累计仍以东立官封与 v2 港版《再見了繪梨》p.100 实拍为主）。
