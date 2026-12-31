# `eval/benchmark-v3` · 70 故事族防饱和评测基准与 40 条非成对校准集

本目录提供与主线 [`tools/skill-cycle.cjs`](../../tools/skill-cycle.cjs) 完全兼容的第三代防饱和评测冻结契约，以及独立于创作题之外的 40 条非成对判读校准基准。设计规范、验收标准与架构细节见 [Spec](../../docs/dataset-v3/spec-neon.md)、[AC](../../docs/dataset-v3/ac-neon.md)、[Design](../../docs/dataset-v3/design-neon.md) 与 [ADR 0009](../../docs/adr/0009-dataset-v3-neon.md)。

---

## 一、目录文件与 7:3 精确规模

| 文件 | 角色与数量 | 是否纳入 `freeze.sha256` |
| --- | --- | --- |
| `train.json` | 28 项训练故事族（`TR01–TR28`，含 13 项历史失分规范重写 + 15 项 S1–S6 新增训练） | 是 |
| `cases.json` | 21 篇未见防饱和验证题（`VA01–VA21`，4/5/6 页各 7 篇，总计 105 页，双评审 210 票） | 是 |
| `criteria.json` | 21 篇验证题对应的五轴二元核查清单与独立故事族名 | 是 |
| `art.json` | 6 项实图委托（取自 `TR15, TR18, TR21, TR24, TR26, TR28`，4 页 4 项 + 5 页 2 项 = 26 页） | 是 |
| `task.txt` | 与历史轮次同口径的原创无字全彩分镜任务书 | 是 |
| `rubric.md` | 五轴等权二元核查规程（因果、动作、翻页、表演、色与疏密） | 是 |
| `base.json` | 冻结时主线 `skills/fujimoto-color` 的字数预算与目录指纹 | 是 |
| `seal.json` | 21 篇库外私有封存终验考场的只读摘要与不透明故事族哈希 | 是 |
| `freeze.sha256` | 上述 8 份契约文件的锁定摘要（由 `node tools/skill-cycle.cjs freeze eval/benchmark-v3` 一次性写入） | 锁文件 |
| `calibration.json` | 40 条严格非成对单条情景判读试卷（`C01–C40`，不含真值泄漏字段） | 独立校准集 |
| `calibration-key.json` | 40 条校准题真值表（五轴各 4 条隐蔽正例 + 4 条硬负例，已交错排布防位置偏差） | 独立校准集 |

- **严格 7:3 校验**：`(28 训练 + 21 验证) × 3 = 147 === 21 终验 × 7`。
- **防饱和六类压力因子（S1–S6）**：全部 21 篇公开验证题与 21 篇私有封存终验题均强制叠加至少 2 类高难约束——动作余势与双体错拍（S1）、第三物受力连通与液滴垂直对齐（S2）、镜面/玻璃/屏幕双时态几何分层（S3）、切高/拉远后的大件固定地标留存（S4）、密纹理中主动清底减笔衬出微小焦点（S5）、同姿同物下的无字时间差情绪去歧义（S6）。
- **私有封存考场隔离**：21 篇未见终验题（4/5/6 页各 7 篇，105 页，210 票）及不透明故事族映射表仅保存于仓库外及作者私人 Google Drive 仅所有者目录（`Manga · 私人原图库 / 评测封存考场 · v3-neon`），绝不入库或外泄。

---

## 二、复算与后续评测使用命令

### 1. 离线契约与公开边界自检

```sh
node --test tools/benchmark-v3.test.cjs
node --test tools/skill-cycle.test.cjs
node skills/fujimoto-color/scripts/check.cjs
node tools/check-public.cjs
```

### 2. 启用新评审员前的 40 条非成对校准

将 `eval/benchmark-v3/calibration.json`（禁止给 `calibration-key.json`）交给待校准的独立判读者，要求其对 `C01–C40` 逐条输出 `[{ "id": "C01", "predictedDefect": true|false, "evidence": "..." }]` 并保存至临时文件后计分：

```sh
node tools/benchmark-v3-cal.cjs \
  eval/benchmark-v3/calibration.json \
  eval/benchmark-v3/calibration-key.json \
  path/to/predictions.json
```

通过门槛：`precision >= 0.85`、`recall >= 0.85` 且 `falsePositiveRate <= 0.15`（零分母安全返回 `null` 并判不通过）。

### 3. 下一轮 Skill 选版与封存终验

待未来评测分支基于新候选 Skill 生成 `base-pages.json`、`trial-pages.json`、`trial.json`、`judges.json`、`images.json`、`artifacts.json` 后，直接沿用主线 [选版规程](../../docs/core/evaluation-astra.md) 执行：

```sh
node tools/skill-cycle.cjs score eval/benchmark-v3
# 仅由考场保管人在仓库外临时目录 $V 运行一次：
node tools/skill-cycle.cjs start eval/benchmark-v3 "$V"
node tools/skill-cycle.cjs finish eval/benchmark-v3 "$V" > eval/benchmark-v3/exam.json
node tools/skill-cycle.cjs verify eval/benchmark-v3
```
