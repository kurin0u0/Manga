# 第三批研究资料与去饱和训练/评测数据集规格（Spec）

- **版本号**：`dataset-v3`
- **编制日期**：`2026-12-31`
- **负责模型**：Gemini（`-neon`）
- **基线提交与关联记录**：
  - 主线 HEAD：`0352ed5`（PR #29 `feat/28-core-astra`，确立 [核心区规格](../core/spec-astra.md) 与 [选版规程](../core/evaluation-astra.md)）
  - 既有创作包指纹：`375c9dcc1a912fe2b6bdead42db532b73c08604ca594c864ce15acd1134834b5`（`entry=2314, sequence=1005, total=32022, pass=true`）
  - 触发本轮立项的评测报告：PR #31（`feat/30-evidence-astra` 第五轮）与 PR #33（`feat/32-transfer-astra` 第六轮），以及 [第二批资料复核](../fujimoto-study/recheck-v2-astra.md)
- **使用者**：`skills/fujimoto-color` 维护者、独立评测执行者（试用者 / 判读者）与封存考场保管人

---

## 一、原始问题与当前评测饱和证据

截至第六轮（PR #33），现行 30 故事族（`13 训练 + 8 验证 + 9 封存终验`）与第五轮 14 对成对辨错题已出现明显**测试饱和与实图倒挂**：

1. **验证分镜已触顶，无法满足严格提升门槛**：PR #33 验证集 8 篇导演稿中，主线基线直接拿到 **80/80（100%）**，导致 `tools/skill-cycle.cjs` 的 `strictGain`（`trial.validation.sum > base.validation.sum`）在数学上无法胜出；8 题里有 7 题两版完全打平。
2. **封存终验同样满票，难测边界韧性**：PR #33 新题终验 9 篇 45 页主线拿到 **90/90（100%，一致率 45/45）**，但报告明言“流程核对无法回答这批题是否足够难”。
3. **成对微差辨错已失区分力**：PR #31 的 14 组配对正反片段（28 条）在两次逆序调用中准确率、精确率、召回率与 F1 全部 **100%（TP 28 / FP 0 / TN 28 / FN 0）**，原因是成对呈现互相提示答案。
4. **但实图首稿与复杂动作仍反复失分**：
   - PR #33 实图《别松手》与《请进》共 16 页中，主线与候选在 `接触和延续` 轴均仅得 **2/4**（托盘从艇底移上气囊、绳索脱离艇环、抄网瞬移到身后、水珠贴罩面不清、鞋柜在机位切高后凭空消失）；
   - PR #33 唯一拉开分差的验证题（`V4 楼际坠影`，主线 10 vs 候选 8）集中在**做完动作后的身体余势与物件各自停位**（抓袖后人头与重心仍在前冲）；
   - PR #33 实图线密测量显示候选《收绳》边缘密度高达 **18.91%**（主线 14.71%），把水珠小焦点埋在雨点碎纹里。
5. **正版中英文漫画参考资料仍存在可补缺口**：[recheck-v2-astra.md](../fujimoto-study/recheck-v2-astra.md) 明确指出，v2 缺少《链锯人》第 29 话缺页补齐、缺少带可核出版证据而非无字裁图的彩页/内页、缺少更多动作余势与跨格物理接触连续例证，且需扩大《炎拳》《短篇集 17–21 / 22–26》《链锯人》其他卷次的正版中英文样本。

---

## 二、交付范围

本轮严格遵循 [核心区职责](../core/spec-astra.md) 与 [选版规程](../core/evaluation-astra.md)，聚焦**“去饱和的大规模训练/测试数据集 + 第三批合规正版漫画参考资料”**建设，不改动主线创作包，不提前伪造试跑成绩：

1. **规格与契约先立后做（本批第一笔提交）**：
   - `docs/dataset-v3/spec-neon.md`、`docs/dataset-v3/ac-neon.md`、`docs/dataset-v3/design-neon.md`、`docs/adr/0009-dataset-v3-neon.md` 与先红后绿的自动化测试 `tools/benchmark-v3.test.cjs`。
2. **第三批正版中英文漫画参考资料（v3）**：
   - 原图全部在仓库外采集、100% 联系表人工核验与关键页放大复核，增量归档至作者私人 Google Drive（`Manga · 私人原图库 / 研究参考 · 藤本树中英文漫画` 下新建 `v3-*` 子目录与 `MANIFEST-v3.txt`，不覆盖 v1/v2），完成仅所有者权限审计与 100% 重下载 SHA-256 字节校验；
   - 公开仓库仅提交纯文本 [数据报告 v3](../01-requirements/data-reports/fujimoto-manga-study-v3-neon.md) 与 [定向读画笔记 v3](../fujimoto-study/readings-v3-motion-neon.md)，严格遵循 `recheck-v2-astra.md` 的事实/有限推论/不外推边界。
3. **大规模去饱和训练与评测基准集（`eval/benchmark-v3/`）**：
   - **70 个独立故事族**，严格遵守 `tools/skill-cycle.cjs` 整数 **7:3 比例**（`49 开发 : 21 封存终验`，规模为第五/六轮 30 故事族的 **2.33 倍**）：
     - `train.json`：**28 个**独立训练故事族（沉淀历史失分教训 + 补齐六类高难压力场景）；
     - `cases.json` + `criteria.json`：**21 篇**全新未见高难验证故事（**210 票**，每篇至少复合两类以上高难失分因子，打破 80/80 满票天花板）；
     - `art.json`：**6 项**取自训练组的高难 4–5 页全彩实图委托（合计 26 页，为第六轮 2 项的 **3 倍**），专攻余势、第三物受力、镜/照时间差、切景背景物件留存、高密背景藏小焦点；
     - 保管人私有封存考场 `$V`（仅存放于仓库外与作者私人 Google Drive 仅所有者目录 `Manga · 私人原图库 / 评测封存考场 · v3-neon`，绝不进入 Git）：**21 篇**全新未见高难封存终验故事（**210 票**），使用人工去重后分配的不透明随机故事族代号，经 `node tools/skill-cycle.cjs seal "$V"` 产出公开 `seal.json`；
     - 执行 `node tools/turns-select.cjs budget skills/fujimoto-color > eval/benchmark-v3/base.json` 与 `node tools/skill-cycle.cjs freeze eval/benchmark-v3` 生成加密冻结摘要 `freeze.sha256`。
4. **40 条非成对高难单条判读校准集（`eval/benchmark-v3/calibration.json` + `calibration-key.json` + `tools/benchmark-v3-cal.cjs`）**：
   - 取代已饱和的成对辨错集（PR #31 `M01–M28`），40 条全部来自**互不配对的独立情景**（20 条隐蔽真缺陷正例 + 20 条易引发误报的“硬负例”干净片段，五轴各 4 正 4 负），供下一轮开跑前独立检验判读者的精确率、召回率与误报控制能力。
5. **两遍维护者自查与交付复核（`docs/dataset-v3/review-neon.md`）**：
   - 按 `docs/core/template-astra.md` 留下两遍自查记录、实测命令结果与明确未完成边界（明确区分本轮“数据集与冻结契约建设”与下一轮“候选 Skill 改写、生图与封存终验”）。

---

## 三、明确保留与硬边界

1. **不动已有主线核心与创作包**：严禁修改 `skills/fujimoto-color/`、`.agents/`、`works/`、`references/`、`templates/`、`eval/turns/`、`eval/color/`、`tools/skill-cycle.cjs` 及 `CHANGELOG.md` / `docs/README.md`（避免与尚未合入的 PR #31/#33 冲突，严格遵守核心区 C6）。
2. **公开仓库零私密与零第三方图片**：严禁向任何 Git 分支、提交、测试或日志写入私有考场 `$V` 题面/判据/路径、私人 Google Drive URL 或文件 ID、第三方漫画原图、无水印底稿、本机绝对路径或个人凭据。
3. **跨轮严格零故事族重名**：本批 70 个故事族（28 训练 + 21 验证 + 21 私有终验）除明确标注承接历史训练教训的条目外，所有验证题与私有终验题必须与 `eval/turns/`、PR #31 `eval/evidence/`、PR #33 `eval/transfer/` 的全部既有故事族在标识与核心机关上均不重复。
4. **不提前伪造试跑成绩**：本轮交付的是冻结就绪的 `eval/benchmark-v3/` 契约、非成对校准基准与 v3 核验参考资料；不伪造 `trial-pages.json`、`judges.json`、`images.json` 或 `exam.json`，留待后续独立迭代分支按 `docs/core/evaluation-astra.md` 正式开跑。
