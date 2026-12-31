# 第三批资料与去饱和数据集设计、接口与测试计划（HLD / LLD / API / TDD）

对应 [Spec](spec-neon.md) 与 [AC](ac-neon.md)，沿用 [核心区设计](../core/design-astra.md) 与 [选版规程](../core/evaluation-astra.md)。

---

## 一、概要设计（HLD）

系统分为三条互不污染的数据流，严格维持“公开契约 / 私有封存考场 / 私人原图参考库”三区物理隔离：

```text
[公开漫画书评与出版社书目] --(robots.txt核查+库外下载+100%联系表/放大目检)-->
  ├── 私人 Google Drive: Manga · 私人原图库 / 研究参考 · 藤本树中英文漫画 / v3-* + MANIFEST-v3.txt (仅所有者, 100% SHA-256回读)
  └── 公开仓库纯文本: docs/01-requirements/data-reports/fujimoto-manga-study-v3-neon.md + docs/fujimoto-study/readings-v3-motion-neon.md

[PR #21/#23/#26/#31/#33 失分诊断 + v3 读画证据] --(6类复合压力矩阵 + 跨轮去重)-->
  ├── 公开冻结评测目录: eval/benchmark-v3/
  │     ├── 8 份 skill-cycle 契约文件 + freeze.sha256 (28 train + 21 val + 6 art + seal.json)
  │     └── 40 条非成对单条校准基准 (calibration.json + calibration-key.json) + tools/benchmark-v3-cal.cjs
  └── 保管人私有考场 $V (仅存库外工作区 + 私人 Google Drive 仅所有者目录: 评测封存考场 · v3-neon)
        ├── cases.json (21 篇未见高难终验题)
        ├── criteria.json (21 篇五问 + 不透明随机故事族代号)
        ├── custodian-index.json (代号到题材与去重核查记录的私有对照表)
        └── README-custodian.txt (保管人启动 start / finish 的操作说明)
```

---

## 二、详细设计与六类去饱和压力矩阵（LLD）

### 2.1 为何现有 30 题容易满票，v3 如何破除饱和

第六轮 8 篇验证题中，多数题目每次只考查 1 个隐藏点且动作完结后状态静止，强模型单凭通用常识也能写出 80/80。本批 21 篇验证题与 21 篇私有终验题统一按 **六类真实失分压力因子** 设计，且**每篇验证题与终验题强制叠加至少 2 类正交约束**：

| 压力代号 | 针对的历史失分证据 | 画面级防作弊设计要求 |
| --- | --- | --- |
| **S1 · 动作余势与双体错拍** | PR #33 `V4 楼际坠影` 候选扣分：抓袖后没画身体前冲余势 | 停住物体与人体惯性分在两拍；施力结束后，手、头、脚或脱手物件必须仍有可见残留运动或落位 |
| **S2 · 第三物受力与跨页留存** | PR #33《别松手》绳脱艇环、托盘漂移、抄网瞬移；PR #26《免冠》银夹失踪 | 至少三件互相牵连的实物（施力者—中间媒介—承载/被动物）跨页保持拓扑连通；特写中出现的固定标记/配饰随宿主移动，台面留存物不凭空消失 |
| **S3 · 记录媒介与当下时间差** | PR #31《旧合影的空位》《夜班钥匙》、PR #26《免冠》证件照 | 镜面、反光玻璃、照片、监控屏或玻璃橱窗同时入画时，清晰区分“当下实时状态”与“历史定格状态”，且左右镜像或视线遮挡符合物理几何 |
| **S4 · 机位切高/拉远后的背景地标留存** | PR #33《请进》P4 切高后鞋柜凭空消失 | 关键转折页大幅切换焦段或俯仰角时，必须保留至少一件锚定空间方位的大型固定陈设（门框、柜体、标牌、阶梯扶手） |
| **S5 · 密纹理背景下的微小关键信号** | PR #33《收绳》候选线密 18.91% 淹没水珠小焦点 | 场景自带雨、雪、集市、人群或花纹背景，但在决定翻案或感知的那一格必须主动“清底/减笔/留单色空处”，使小尺度信号（水滴、松动的钉、纸角、微光）一眼可读 |
| **S6 · 同姿态同物件的无字情绪/意图去歧义** | PR #23《收工》《几楼》、PR #31《末班缆车的手》 | 不许靠换道具或夸张流汗/感叹号作弊；在几乎相同的坐姿、站位或手持物下，靠握力松紧、肩背离靠、微步迟疑与时间差让冷读读者零歧义区分两种相近心理 |

### 2.2 数据集规模与 7:3 切分精确配额

- **训练故事族（`eval/benchmark-v3/train.json`）**：**28** 篇（`TR01–TR28`），含 13 项历史高价值失分迁移总结（规范化重写为清晰独立族名）+ 15 项全新 S1–S6 训练案例。
- **验证故事族（`eval/benchmark-v3/cases.json` + `criteria.json`）**：**21** 篇（`VA01–VA21`），页数分布为 4 页 7 篇、5 页 7 篇、6 页 7 篇（共 105 页，双评审共 **210 票**），`turn ∈ {3, 4}` 且 `turn < pages`。
- **实图委托（`eval/benchmark-v3/art.json`）**：**6** 项（取自 `TR15, TR18, TR21, TR24, TR26, TR28`，4 页 4 项 + 5 页 2 项 = **26 页**，每版 60 票）。
- **私有封存终验（`$V/cases.json` + `$V/criteria.json` → `eval/benchmark-v3/seal.json`）**：**21** 篇（`EX01–EX21`，4/5/6 页各 7 篇，共 105 页，双评审共 **210 票**）。
- **7:3 校验公式**：`(28 + 21) * 3 = 147 === 21 * 7`，精确通过 `tools/skill-cycle.cjs` 的硬校验。
- **非成对单条校准集（`eval/benchmark-v3/calibration.json` + `calibration-key.json`）**：**40** 条（`C01–C40`），每条均为**独立不重复场景**，无任何 A/B 配对提示：
  - 20 条正例（`hasDefect: true`，5 轴各 4 条，每条仅藏 1 处真实但极易漏判的细微硬伤）；
  - 20 条硬负例（`hasDefect: false`，5 轴各 4 条，每条故意包含“乍看可疑但实际物理成立”的镜面、延迟反应、合理省略或光源色移，专门检验判读者是否过度吹毛求疵导致假阳性）。

---

## 三、输入输出接口（API）

### 3.1 `eval/benchmark-v3/`（兼容主线 `tools/skill-cycle.cjs`）

- 冻结命令：
  ```sh
  node tools/skill-cycle.cjs seal "$V" > eval/benchmark-v3/seal.json
  node tools/turns-select.cjs budget skills/fujimoto-color > eval/benchmark-v3/base.json
  node tools/skill-cycle.cjs freeze eval/benchmark-v3
  ```
- 后续选版与一次验收完全沿用 [选版规程](../core/evaluation-astra.md) 的 `score`、`start`、`finish`、`verify` 命令，零脚本侵入。

### 3.2 非成对校准计分工具 `tools/benchmark-v3-cal.cjs`

- **CLI 入口**：`node tools/benchmark-v3-cal.cjs <calibration.json> <calibration-key.json> <predictions.json>`
- **输入格式**：
  - `calibration.json`：`[{ id, axis, goal, draft }]`（仅给判读者的无答案试卷，禁止含 `hasDefect` 或 `reason`）；
  - `calibration-key.json`：`[{ id, axis, hasDefect, difficulty, rationale }]`（真值表，与 `calibration.json` 同序同 `id` 同 `axis`，`axis ∈ [0,1,2,3,4]` 对应五轴）；
  - `predictions.json`：`[{ id, predictedDefect, evidence }]`（判读者按单条独立作答，`predictedDefect` 必须为布尔值，`evidence` 为非空字符串，覆盖全部 40 条无重复无缺漏）。
- **输出 JSON**：
  - `total`, `tp`, `fp`, `tn`, `fn`, `accuracy`, `precision`, `recall`, `f1`, `falsePositiveRate`, `byAxis`（五轴各自 `tp/fp/tn/fn`），以及 `pass`（要求 `precision >= 0.85 && recall >= 0.85 && falsePositiveRate <= 0.15`，且分母为零时显式返回 `null` 并判 `pass: false`，绝不输出 `NaN`）。
- **失败返回**：缺字段、重复 `id`、错轴、非布尔判定或样本数不符时，抛出明确 `AssertionError` 并以非零退出码返回。

---

## 四、测试设计（TDD）与统计边界

1. **先红后绿（`tools/benchmark-v3.test.cjs`）**：
   - 在创建 `eval/benchmark-v3/` 与 `tools/benchmark-v3-cal.cjs` 之前提交并运行测试，确认全部用例红灯失败；
   - 实现并冻结数据后，验证：
     - T1：`eval/benchmark-v3/` 完整通过 `tools/skill-cycle.cjs` 冻结契约（28 训练 + 21 验证 + 6 实图 + 21 封存终验，严格 7:3，`freeze.sha256` 一致，`base.json` 与当前 `skills/fujimoto-color` 匹配）；
     - T2：跨轮去重校验——21 篇验证题与 28 篇训练题（除明示来源）均不与 `eval/turns/` 冲突，且 `seal.json` 的 21 个加密故事族摘要与公开 49 个故事族摘要及历史轮次摘要完全互异；
     - T3：验证集页数分布覆盖 4/5/6 页、`turn ∈ {3, 4}, turn < pages`、每题五问互异、题面无剧透答案字段；
     - T4：40 条非成对校准集均衡校验（五轴各 4 正 4 负、情景描述与 `id` 全部唯一、试卷 `calibration.json` 不含真值泄漏字段），以及 `tools/benchmark-v3-cal.cjs` 的正负混淆矩阵、假阳性拦截、错题/重复 `id` 拒绝与零分母安全处理；
     - T5：隐私与公开边界测试——扫描 `eval/benchmark-v3/`、`docs/dataset-v3/`、`docs/01-requirements/data-reports/fujimoto-manga-study-v3-neon.md` 与 `docs/fujimoto-study/readings-v3-motion-neon.md`，确认不含 Drive URL、私有考场路径、本机绝对路径或个人邮箱。
2. **统计与声明边界**：
   - 仅 40 条带真值的非成对校准集报告准确率、精确率、召回率、F1 与误报率；
   - 70 故事族创作评测仍按独立故事族计数，多页与双评审票数不充当独立样本数；两遍维护者自查不冒充外部独立评审。
