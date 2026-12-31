# 第三批资料与去饱和数据集实施后两遍自查与交付记录

对应 [Spec](spec-neon.md)、[AC](ac-neon.md)、[Design](design-neon.md) 与 [ADR 0009](../adr/0009-dataset-v3-neon.md)，按 [单 Agent 迭代模板](../core/template-astra.md) 补写实施后证据与两遍维护者自查。

> **重要边界声明**：本页两遍自查均由本轮实施者（Gemini `-neon`）完成，**不冒充独立评审或外部审批**；本 PR 仅交付冻结数据契约、校准集与第三批核验漫画参考资料，未伪造任何候选 Skill 跑分、终考结果或实图投票。

---

## 一、实施后证据汇总（对应模板六栏）

| 记录 | 证据 |
| --- | --- |
| **来源核查** | 第三批合规漫画参考从 10 个公开漫画书评页采得 116 张与 v1/v2 零重复候选图，经 10 张联系表 100% 目检与 9 张核心页原尺寸放大复核后，采纳 **37 张**正版 VIZ / Shonen Jump 英文页（总计 9,845,743 字节），明确剔除 **79 张**（含 40 张非官方速翻/水印稿、21 张单格裁切/重复/血腥页、12 张无关广告/重复封面、6 张无内页开箱照）。全部 37 图 + `MANIFEST-v3.txt` 增量归档至私人 Google Drive `v3-*` 目录，递归 + 8 项显式权限审计 **0 外部共享**，**38/38 重下载 SHA-256 匹配**；详见 [v3 数据报告](../01-requirements/data-reports/fujimoto-manga-study-v3-neon.md) 与 [v3 读画笔记](../fujimoto-study/readings-v3-motion-neon.md)。无字配对页 `ss1721-en-sasaki-bullet-catch.jpg`、单张官封 `csm-en-wsj-2018-no01-color-cover.jpg` 与 Ch. 97 五张摘录均已显式标明证据边界。 |
| **可迁移改动** | 针对 PR #31 校准集 100% F1 与 PR #33 验证 80/80、终考 90/90 饱和，新建与 `tools/skill-cycle.cjs` 零侵入兼容的 [`eval/benchmark-v3/`](../../eval/benchmark-v3/README.md)（28 训练 + 21 验证 + 6 实图 + 21 库外私有封存终验，严格满足 `(28+21)×3 = 147 === 21×7`）与 40 条完全非成对校准基准 [`tools/benchmark-v3-cal.cjs`](../../tools/benchmark-v3-cal.cjs)。本轮零修改 `skills/fujimoto-color/`、`.agents/`、`works/`、`eval/turns/`、`tools/skill-cycle.cjs` 与 `CHANGELOG.md`，保持主线零冲突。 |
| **首轮自查** | 逐题复核全部 21 篇公开验证题（`VA01–VA21`）、6 项实图委托与 21 篇库外私有终验题（`EX01–EX21`）的因果入口、翻页藏露时机与跨轮去重：① 所有题目均为成年角色、竖版无字全彩口径，页数精准覆盖 4/5/6 页各 7 篇、`turn ∈ {3, 4}` 且 `turn < pages`；② 70 个故事族哈希两两互异且均不与 `eval/turns/`、PR #31、PR #33 重合；③ 私有终验 `criteria.json` 采用不透明随机代号（`V3EX-XX-<hex8>`），阻断针对 `seal.json` 哈希的字典反推；④ 40 条校准题 `goal` 与 `draft` 40/40 互异、五轴各 4 隐蔽正例 + 4 硬负例且交错排布，彻底消除 A/B 配对提示与位置偏差。 |
| **第二遍自查** | 逐项核对六类去饱和压力因子（S1 余势、S2 第三物与液滴对齐、S3 反光/屏幕双时态、S4 切高地标留存、S5 密底清焦、S6 同姿时间差）与公开边界：① 修正了 `VA14` 题面中误混入的英文单词 `concrete` 为 `混凝土`；② 复核全部 40 条校准题在“零正例分母”“全报假阳性”“漏题重号”边界下经 `tools/benchmark-v3-cal.cjs` 均按契约返回 `null` 或抛错；③ 核验私有封存考场 `$V`（5 份文件）已归档至私人 Google Drive `Manga · 私人原图库 / 评测封存考场 · v3-neon`，递归 + 6 项显式权限审计 **0 外部共享**，**5/5 重下载 SHA-256 匹配**；④ 全仓扫描全部新增文件确认零 Drive URL/ID、零私有考场剧情或路径、零本机路径、零个人邮箱。 |
| **独立判读** | **本阶段尚未执行**。本 PR 冻结评测与校准底座；独立双评审员（需先通过 `calibration.json` 40 条非成对校准：`precision >= 0.85 && recall >= 0.85 && falsePositiveRate <= 0.15`）及后续候选 Skill 的盲评跑分、实图评审与一次性私有终考将在下一迭代分支执行。 |
| **决定** | **保留提交并提交 PR 待作者审批合并**。基线 `skills/fujimoto-color` 保持未改动，指纹 `375c9dcc1a912fe2b6bdead42db532b73c08604ca594c864ce15acd1134834b5`（入口 2,314 / 连页 1,005 / 总计 32,022，`pass: true`）；冻结契约 `eval/benchmark-v3/freeze.sha256` 为 `64fd7527291a17aa04da688f5a7d405d03224375af205c89ae99b6f119046060`；`seal.json` 锁定 21 篇私有终验（`cases` 摘要 `82842505e7cc...`，`criteria` 摘要 `e591896e7e1a...`）。 |

---

## 二、验收标准（A1–A6）与自动化检查实录

| 验收项 | 结果 | 可复算命令与实测输出摘要 |
| --- | --- | --- |
| **A1 先立约与红灯测试先行** | 通过 | 首个提交 `74ebe98` 仅含 Spec、AC、Design、ADR 与 `tools/benchmark-v3.test.cjs`；数据建成前运行 `node --test tools/benchmark-v3.test.cjs` 确认 4/4 失败红灯 |
| **A2 70 故事族 7:3 冻结契约** | 通过 | `node --test tools/benchmark-v3.test.cjs` 用例 1 通过；`freeze.sha256 = 64fd7527291a17aa04da688f5a7d405d03224375af205c89ae99b6f119046060`，重复冻结正确抛出 `EEXIST` |
| **A3 跨轮去重与双因子去饱和** | 通过 | `node --test tools/benchmark-v3.test.cjs` 用例 2 通过：4/5/6 页精确各 7 篇，70 故事族哈希无碰撞，与历史轮次零重复 |
| **A4 40 条非成对校准集与计分器** | 通过 | `node --test tools/benchmark-v3.test.cjs` 用例 3 通过 + CLI 实测 40 条交错题表通过（TP=20, TN=20, FP=0, FN=0, F1=1, pass=true；零分母返回 `null`） |
| **A5 私有考场隔离与私人库核验** | 通过 | `node --test tools/benchmark-v3.test.cjs` 用例 4 通过；私人 Drive `评测封存考场 · v3-neon` 权限 0 外部共享、5/5 字节 SHA-256 回读匹配 |
| **A6 公开边界、回归与 v3 语料核验** | 通过 | `node --test tools/skill-cycle.test.cjs`（6/6 通过）、`node skills/fujimoto-color/scripts/check.cjs`（通过）、`node tools/check-public.cjs`（通过）、`git diff --check`（零告警）；私人 Drive `v3-*` 38/38 字节 SHA-256 匹配、0 外部共享 |

> **环境限制透明记录**：本远端沙箱未预装 `node_modules/sharp`（为严守零越界改动，未修改 `package.json` 或安装依赖），因此主线依赖 `sharp` 的旧测试 `tools/check-public.test.cjs` 与 `node tools/gallery.cjs --check` 在此环境下报 `Cannot find module 'sharp'`；而 `node tools/check-public.cjs` 本身不依赖 `sharp`，已全绿通过，本轮亦未触碰任何 `works/` 或 `references/` 图库文件。

---

## 三、待下一轮（Skill 升级与评测分支）承接的检查项

1. 在新分支先对独立评审员执行 `eval/benchmark-v3/calibration.json` 盲测校准，记录校准精确率、召回率与误报率，达标后再启动验证与实图评审；
2. 结合 `docs/fujimoto-study/readings-v3-motion-neon.md` 与 `eval/benchmark-v3/train.json` 修订 `skills/fujimoto-color/`（保持单包字数预算不破线），跑满 21 篇验证（210 票）与 6 项实图（26 页，60 票）后通过 `node tools/skill-cycle.cjs score eval/benchmark-v3` 选版；
3. 仅由保管人在仓库外取回私人 Drive 的 `评测封存考场 · v3-neon`，对唯一胜出版本执行一次性 `start` → 21 篇终考（210 票）→ `finish` → `verify`。
