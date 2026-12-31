# 第三批资料与去饱和数据集验收标准与反例（AC）

对应 [Spec](spec-neon.md)。每一项验收均绑定可执行的离线命令或可复核的核验记录，并预先给出“近似正确但必须判失败”的反例。

| 编号 | 可观察目标 | 验收命令或复核依据 | 近似正确但应判失败的反例 |
| --- | --- | --- | --- |
| **A1** | **先立约与红灯测试先行** | Git 历史第一笔提交仅含 Spec、AC、Design、ADR 与 `tools/benchmark-v3.test.cjs`，且在数据未建成前运行 `node --test tools/benchmark-v3.test.cjs` 确认失败 | 先写完所有 JSON 与报告再把测试与文档揉进同一笔提交 |
| **A2** | **70 故事族严格 7:3 冻结契约通过主线脚本** | `eval/benchmark-v3/` 含 `train.json`（28）、`cases.json`（21）、`criteria.json`（21）、`art.json`（6）、`task.txt`、`rubric.md`、`base.json`、`seal.json`、`freeze.sha256`；通过 `node --test tools/benchmark-v3.test.cjs` 中对 `tools/skill-cycle.cjs` 的结构、7:3 比例与冻结摘要校验 | 凑成 `20 训练 + 10 验证 + 12 终验`（不满足 `(train+val)*3 === exam*7`），或跳过 `freeze` 手改 JSON 导致摘要不符 |
| **A3** | **跨轮故事族去重与双因子去饱和难度** | 21 篇验证题与 21 篇私有终验题的 `family` 均不与训练集及历史轮次（`eval/turns`、PR #31、PR #33）重复；全部 21 篇验证题与 6 项实图题覆盖全部 6 类高难失分因子且每篇验证题含 >=2 类复合约束，页数覆盖 4/5/6 页且 `turn ∈ {3, 4}, turn < pages` | 仅把第六轮的“海边收线”改名为“湖边拉绳”放进验证集；或 21 篇全为单一静态转折、无余势/第三物/疏密约束 |
| **A4** | **40 条非成对校准基准与计分工具完备** | `eval/benchmark-v3/calibration.json` 含 40 条互不配对的独立情景（五轴各 4 正 4 负，`calibration-key.json` 标明真值与单轴归属）；`tools/benchmark-v3-cal.cjs` 正确计算 TP/FP/TN/FN、准确率、精确率、召回率、F1 与分轴误报率，并在漏题、重号、错答集或零正例分母时抛错 | 沿用第五轮成对 A/B 片段只改一句词（互相提示答案）；或把创作题通过率混入 F1 |
| **A5** | **私有封存考场严格隔离并持久化归档** | 私有考场 `$V`（21 篇终验 `cases.json`、`criteria.json`、不透明随机代号映射表）绝不出现在仓库工作树、Git 历史或公开报告中；`seal.json` 由 `node tools/skill-cycle.cjs seal "$V"` 真实生成；`$V` 已上传至作者私人 Google Drive 仅所有者目录且 100% 重下载 SHA-256 匹配 | 把私有 `cases.json` 误放进 `eval/benchmark-v3/` 或在报告中泄露出题剧情、可猜短语代号或网盘文件 ID |
| **A6** | **v3 正版漫画资料严格复核且不破公开边界** | 第三批正版中英文漫画参考图 100% 联系表人工检视、关键页放大复核、剔除全部日文原版/民间汉化/未核实无字裁图，增量归档至私人 Google Drive `v3-*` 目录且仅所有者权限 0 外部共享、100% 重下载 SHA-256 匹配；仓库运行 `node skills/fujimoto-color/scripts/check.cjs`、`node --test tools/benchmark-v3.test.cjs`、`node --test tools/skill-cycle.test.cjs`、`git diff --check`、`node tools/check-public.cjs` 全绿，主线 `skills/` 与旧评测树零变更 | 将无字且无法独立证明版次的网图写进实证依据；或覆盖私人库 v1/v2 历史目录；或在公开 Markdown 中残留 Drive URL/ID 或本机路径 |
