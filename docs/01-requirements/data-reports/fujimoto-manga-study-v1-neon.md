# 藤本树中英文漫画研究参考数据报告（v1）

- **版本号**：`v1`
- **编制日期**：`2026-12-30`
- **负责模型**：Gemini（`-neon`）
- **服务目标**：为本仓 `skills/fujimoto-color`（以 PR #19 分支 `test/18-color-eval-astra` 提交 `40e847a` 为基线）扩充合规可核验的中英文漫画内页、作者一手解说与官方全彩封面样本；原图副本仅存作者私人原图库，公开仓库仅提交本报告与读画配色笔记
- **配套读画笔记**：[藤本树中英文漫画补充读画与全彩封面配色笔记](../../fujimoto-study/readings-supplement-neon.md)

---

## 一、目标与基线缺口对照

参照 PR #19（`test/18-color-eval-astra`）已验证基线，本批次采集重点补齐以下结构性缺口：

| 维度 | PR #19 既有基线 | 本批 v1 新增核验样本 | 缺口改善情况 |
| --- | --- | --- | --- |
| 英文内页样本 | 7 张（《再见绘梨》3、《蓦然回首》1、《随心一听》3） | **+9 张**（《链锯人》Vol. 1/2/4/5/6 共 5 张 + 《蓦然回首》4 张） | 补齐《链锯人》第一部内页空白，大幅扩充《蓦然回首》双页跨幅样本 |
| 繁体中文内页样本 | 0 张 | **+5 张**（《链锯人 第二部》东立版 3 张 + 《短篇集 17–21》港版实体书 2 张） | 首次引入本仓可核验的中文竖排气泡内页证据 |
| 作者一手解说文献（实体书实拍） | 0 张 | **+3 张**（《17–21》1 张 + 《22–26》2 张） | 为 Skill 节奏理念提供可追溯的中文实体书一手引文 |
| 官方全彩封面 | 4 张英文封面（炎拳 1、链锯人 1、再见绘梨、蓦然回首） | **+24 张**东立正式授权中文封面（《炎拳》1–8 全集、《链锯人》1–12、4 部单行本/短篇集） | 补齐《炎拳》全 8 卷与《链锯人》1–12 卷跨卷色彩演进序列 |

---

## 二、合规、版权与爬取审核

本批次严格按本仓 `AGENTS.md`、公开提交校验脚本 `tools/check-public.cjs` 及 Trilingual 协作流程第 3 节数据规范执行：

1. **禁止盗版与越权抓取**：不访问、不下载任何商业漫画盗版扫描站或聚合盗链站；全部样本均取自出版社公开书目页（台湾东立出版社官网）及公开书评文章中合理引用配图（The Book Raven、Women Write About Comics、巴哈姆特创作大厅）。
2. **`robots.txt` 与反爬边界**：抓取前均核查目标站点 `robots.txt` 与访问规则；遇到人机验证或反爬网关的站点（如启用 Anubis 校验的 `openbook.org.tw`，以及带反爬/验证提示的 `aiptcomics.com`、`butwhytho.net`）均立即跳过，不绕过任何访问限制。
3. **公开仓库严格纯文本**：本仓为公开仓库，绝不把第三方漫画图片、无水印底稿、私人 Google Drive 链接、Drive 文件/目录 ID、本地绝对路径或个人凭据写入任何 Git 分支、提交或 PR。
4. **使用范围限制**：归档至私人原图库的参考图仅供作者私人学习与本地读画对照，不对外公开共享、不打包二次分发；公开仓库仅沉淀公开网页出处 URL、视觉观察摘要与完全原创的跨题材试画练习。

---

## 三、清洗、脱敏与 100% 人工视觉核验统计

本批次不采用低比例抽检，而是对下载至仓库外工作区的 **全部 70 张候选图像执行 100% 人工逐张视觉核验**（核查语言、清晰度、画幅完整度与 A1 合规性）：

- **候选总量**：70 张
- **核验采纳并归档**：**41 张**（采纳率 58.6%，合格率 100% 复检通过）
  - `01-英文内页-VIZ`：9 张
  - `02-中文内页与后记`：8 张（5 张内页 + 3 张实体书印制作者解说页）
  - `03-中文官封-炎拳`：8 张（第 1–8 卷全集）
  - `04-中文官封-链锯人与短篇`：16 张（《链锯人》第 1–12 卷 + 《蓦然回首》《再见绘梨》《17–21》《22–26》）
- **核验剔除（未归档、不引用）**：**29 张**（41.4%），明细如下：

| 剔除原因分类 | 张数 | 具体说明 |
| --- | --- | --- |
| 含日文原版内页/封面裁切及同文未核实无字裁切 | 6 | 来自巴哈姆特单篇书评，逐张检视发现混入日文注音假名与日文对白（「猿か！？」）及日文封面裁切，按 A1 仅限中英文硬规则整组剔除 |
| 官方特装版开箱/周边实拍 | 8 | 东立开箱照中首刷限定杯垫、书签等周边保留日文原字（如「さよなら絵梨」），非漫画内页且已有清晰官方中文封面 |
| 16:9 宣传片黑边截图 / 横幅裁切 | 3 | 含上下黑边或强裁切且无英文气泡证据，按 A1 规则剔除 |
| 低分辨率无字单格裁切 | 1 | 仅 268×405 且无对白字样，参考保真度不足 |
| 搜索引擎结果截图 | 1 | 书评中夹带的出版社检索截图，非漫画画面 |
| 重复封面摆拍 / 次优缩略图 / 既有基线副本 | 10 | 与已收录的东立高清官方中文封面或 PR #19 既有英文样本重复，去重剔除以保持资料库精炼 |

- **脱敏自查**：本报告与配套读画笔记无隐藏网页指令、无真实本机路径、无个人邮箱、无会话 ID、无 Google Drive 链接或文件 ID。

---

## 四、私人原图库归档与字节核验记录

依据本仓 `AGENTS.md` 关于原图私人归档与字节回读核验的硬性约定，全部 41 张核验通过图像与 1 份索引清单（`MANIFEST.txt`）已完整归档至作者私人 Google Drive（为遵循公开仓库禁令，此处仅记录目录名与核验结果，不写入任何网盘 URL 或文件 ID）：

- **归档位置**：`Manga · 私人原图库 / 研究参考 · 藤本树中英文漫画`
- **子目录结构**（共 42 个文件）：
  - `MANIFEST.txt`（归档清单，含公开出处与完整 SHA-256）
  - `01-英文内页-VIZ/`（9 张）
  - `02-中文内页与后记/`（8 张）
  - `03-中文官封-炎拳/`（8 张）
  - `04-中文官封-链锯人与短篇/`（16 张）
- **共享权限核查**：已对该根目录执行递归权限审计，并对根目录、全部 4 个子目录及各目录文件执行显式权限检查，确认**外部共享/公开链接数为 0，全部严格为仅所有者可访问**。
- **回读字节校验**：已将全部 42 个已上传文件（41 张图像 + `MANIFEST.txt`）从私人 Google Drive 完整重新下载至仓库外校验目录，逐一核对文件字节长度与 SHA-256 摘要，结果 **42/42 完全匹配（0 项异常）**。

---

## 五、全部 41 项合规样本公开出处与校验摘要表

### 5.1 `01-英文内页-VIZ`（9 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 公开出处页 |
| --- | --- | --- | --- | --- |
| `csm-v01-ch01-en.jpg` | Chainsaw Man Vol. 1 (Ch. 1, VIZ English print) | 2705×4300 JPEG | `d9bf00780750` | [来源页](https://thebookravenblog.wordpress.com/2025/01/06/chainsaw-man-vol-1-a-review/) |
| `csm-v02-ch08-en.jpg` | Chainsaw Man Vol. 2 (Ch. 8, VIZ English print) | 3308×4961 JPEG | `4e8866d51a6b` | [来源页](https://thebookravenblog.wordpress.com/2025/02/25/chainsaw-man-vol-2-a-review/) |
| `csm-v04-ch26-en.jpg` | Chainsaw Man Vol. 4 (Ch. 26, VIZ English print) | 2184×2107 JPEG | `7a7b4457a677` | [来源页](https://thebookravenblog.wordpress.com/2025/04/21/chainsaw-man-vol-4-a-review/) |
| `csm-v05-ch35-en.jpg` | Chainsaw Man Vol. 5 (Ch. 35, VIZ English print) | 4284×5712 JPEG | `c9db6c7859b0` | [来源页](https://thebookravenblog.wordpress.com/2025/05/20/chainsaw-man-vol-5-a-review/) |
| `csm-v06-ch44-en.jpg` | Chainsaw Man Vol. 6 (Ch. 44, VIZ English print) | 3380×5488 JPEG | `a3d517d7ce97` | [来源页](https://thebookravenblog.wordpress.com/2025/07/31/chainsaw-man-vol-6-a-review/) |
| `look-back-01-comparison-en.jpg` | Look Back (VIZ Signature English, 4th/6th Grade News) | 1024×805 JPEG | `16a63dc63615` | [来源页](https://womenwriteaboutcomics.com/2022/09/review-fujimotos-look-back-lures-you-in-and-leaves-you/) |
| `look-back-02-cowork-en.jpg` | Look Back (VIZ Shonen Jump English, desk cowork) | 1024×608 JPEG | `f5a6abf3ec1f` | [来源页](https://womenwriteaboutcomics.com/2022/09/review-fujimotos-look-back-lures-you-in-and-leaves-you/) |
| `look-back-03-kyomoto-en.jpg` | Look Back (VIZ Signature English, Kyomoto room spread) | 1024×745 JPEG | `115844f5602d` | [来源页](https://womenwriteaboutcomics.com/2022/09/review-fujimotos-look-back-lures-you-in-and-leaves-you/) |
| `look-back-04-door-en.jpg` | Look Back (VIZ Signature English, 4-koma & door spread) | 1024×743 JPEG | `156f537a96ee` | [来源页](https://womenwriteaboutcomics.com/2022/09/review-fujimotos-look-back-lures-you-in-and-leaves-you/) |

### 5.2 `02-中文内页与后记`（8 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 公开出处页 |
| --- | --- | --- | --- | --- |
| `csm-p2-01-asa-fall-zh.png` | 鏈鋸人 第二部（東立繁中版，朝倒地獨白格） | 545×456 PNG | `1f0b4fefa786` | [来源页](https://home.gamer.com.tw/artwork.php?sn=5713949) |
| `csm-p2-02-yoru-asa-zh.png` | 鏈鋸人 第二部（東立繁中版，夜與朝爭執三格） | 603×427 PNG | `7c0c7302f4ab` | [来源页](https://home.gamer.com.tw/artwork.php?sn=5713949) |
| `csm-p2-03-aquarium-bicker-zh.png` | 鏈鋸人 第二部（東立繁中版，水族館爭執三格） | 594×493 PNG | `075d0e43ea82` | [来源页](https://home.gamer.com.tw/artwork.php?sn=5713949) |
| `ss1721-love-is-blind-zh.png` | 藤本樹短篇集 17-21《戀愛令人盲目》（港版繁中實體書內頁） | 1458×1124 PNG | `8100ddae4c22` | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5685374) |
| `ss1721-shikaku-zh.jpg` | 藤本樹短篇集 17-21《刺客鹿久》（港版繁中實體書內頁） | 1200×1600 JPEG | `987cbc215687` | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5685374) |
| `ss1721-note-love-is-blind-zh.jpg` | 藤本樹短篇集 17-21《戀愛令人盲目》作者解說頁（繁中實體書） | 2366×1300 JPEG | `7b5dc478a740` | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5685374) |
| `ss2226-note-girl-syndrome-zh.jpg` | 藤本樹短篇集 22-26《一覺醒來成為了女孩子的病》作者解說頁（繁中實體書） | 2630×1351 JPEG | `ce343c0efa92` | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5687609) |
| `ss2226-note-mermaid-zh.jpg` | 藤本樹短篇集 22-26《人魚狂想曲》作者解說頁（繁中實體書） | 2249×704 JPEG | `e352ffa910d0` | [来源页](https://home.gamer.com.tw/creationDetail.php?sn=5687609) |

### 5.3 `03-中文官封-炎拳`（8 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 公开出处页 |
| --- | --- | --- | --- | --- |
| `fire-punch-v01-zh.jpg` | 炎拳 第 1 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `84eb32ccafda` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v02-zh.jpg` | 炎拳 第 2 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `74e84ee1a48d` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v03-zh.jpg` | 炎拳 第 3 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `e11e0c04c86b` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v04-zh.jpg` | 炎拳 第 4 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `8aaac5dac863` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v05-zh.jpg` | 炎拳 第 5 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `d759b45c8f3b` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v06-zh.jpg` | 炎拳 第 6 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `4e641f445c72` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v07-zh.jpg` | 炎拳 第 7 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `62bebfdddff8` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |
| `fire-punch-v08-zh.jpg` | 炎拳 第 8 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `2489180415f0` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1029) |

### 5.4 `04-中文官封-链锯人与短篇`（16 张）

| 私人库档名 | 作品与版次/语种证据 | 尺寸与格式 | SHA-256 前 12 位 | 公开出处页 |
| --- | --- | --- | --- | --- |
| `chainsaw-man-v01-zh.jpg` | 鏈鋸人 第 1 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `9eb7c4019e29` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v02-zh.jpg` | 鏈鋸人 第 2 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `aa4fc1899d52` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v03-zh.jpg` | 鏈鋸人 第 3 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `0427538d7dd7` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v04-zh.jpg` | 鏈鋸人 第 4 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `ef8bec7d56d0` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v05-zh.jpg` | 鏈鋸人 第 5 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `d7570a6b2308` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v06-zh.jpg` | 鏈鋸人 第 6 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `cfe4dc5fc2fb` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v07-zh.jpg` | 鏈鋸人 第 7 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `0ea6473de2c4` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v08-zh.jpg` | 鏈鋸人 第 8 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `49d8c90465a8` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v09-zh.jpg` | 鏈鋸人 第 9 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `9ee1f5b1577c` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v10-zh.jpg` | 鏈鋸人 第 10 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `6f8e8173737a` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=2&B=JC1146) |
| `chainsaw-man-v11-zh.jpg` | 鏈鋸人 第 11 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `00602ff0897f` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `chainsaw-man-v12-zh.jpg` | 鏈鋸人 第 12 集（東立正式授權繁中版官方封面） | 512×768 JPEG | `f4b13a499da0` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146) |
| `look-back-zh.jpg` | 驀然回首 全（東立正式授權台灣中文版官方封面） | 512×768 JPEG | `e8ce9776043d` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1248) |
| `goodbye-eri-zh.jpg` | 再見繪梨 全（東立正式授權台灣中文版官方封面） | 512×768 JPEG | `7a44083a40cd` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1283) |
| `short-stories-17-21-zh.jpg` | 藤本樹短篇集 17-21 全（東立正式授權台灣中文版官方封面） | 512×768 JPEG | `bdd15a550e03` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1258) |
| `short-stories-22-26-zh.jpg` | 藤本樹短篇集 22-26 全（東立正式授權台灣中文版官方封面） | 512×768 JPEG | `68dbd69b088b` | [来源页](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1259) |

---

## 六、已知缺口与后续建议

1. **《炎拳》内页缺口**：本批次已收齐《炎拳》1–8 卷官方繁体中文全彩封面，但公开可合规获取的《炎拳》中英文实体书内页实拍仍为 0 张，待后续有合规公开书评实拍或作者个人实体书拍摄补充。
2. **《再见绘梨》中文内页缺口**：PR #19 基线已有 3 张英文实体书实拍，中文竖排单行本内页尚待补齐。
3. **《链锯人》其余卷次内页**：当前已覆盖第一部第 1、2、4、5、6 卷英文内页及第二部中文内页 3 组；第 3 卷、第 7–11 卷与第二部后续卷次可在后续版本中按同样流程增量归档。
4. **官方数字全彩版内页缺口**：目前尚未收录官方授权全彩数字版的可合法引用内页样本，全彩连续页配色仍主要结合 24 张官方封面色板策略与黑白内页构图节奏迁移。
5. **向 `skills/fujimoto-color/` 合入建议**：本 PR 基于最新 `main` 仅新增独立文档目录（`docs/01-requirements/data-reports/` 与 `docs/fujimoto-study/`），与尚未合入的 Skill 分支 PR #17/#19/#21/#23 无任何路径重叠。建议先独立合入 `main`，待 #17/#19 合入后由 Skill 维护者将[补充读画笔记](../../fujimoto-study/readings-supplement-neon.md)中有价值的条目精炼吸收至 `skills/fujimoto-color/references/readings.md` 与 `catalog.md`。
