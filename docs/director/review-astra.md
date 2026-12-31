# 第七轮交付复查

[结论与限制](report-astra.md) · [规格](spec-astra.md) · [测试表](ac-astra.md) · [实现接口](design-astra.md) · [决策记录](../adr/0010-director-astra.md) · [复算说明](../../eval/director/README.md)

## 可追溯的顺序

| 时点 | 提交与检查 |
| --- | --- |
| 立约、研究 | [1473176](https://github.com/kurin0u0/Manga/commit/1473176) 先写 Spec、AC、测试、HLD、LLD、API 和 ADR。[dd65597](https://github.com/kurin0u0/Manga/commit/dd65597) 复核 37 份到件。按[补件表](../01-requirements/v3-intake-astra.md)保留缺口 |
| 先失败，再实现 | [8104d58](https://github.com/kurin0u0/Manga/commit/8104d58) 提交反例。[270729f](https://github.com/kurin0u0/Manga/commit/270729f) 取 #34 的 11 项输入及辨错器，逐字对照 e961dcd。[9272a63](https://github.com/kurin0u0/Manga/commit/9272a63) 完成评分和一次性启封。旧题默认继续要求明确翻页 |
| 冻结、训练 | [b9bc427](https://github.com/kurin0u0/Manga/commit/b9bc427) 锁定题面、两种读法、顺序与席位，开放题当时在库外。[a648b89](https://github.com/kurin0u0/Manga/commit/a648b89) 保留 50 次独立试剪。校准的 12 席、答题、保管对话分工 |
| 唯一实际试用的候选 | [9a2c98f](https://github.com/kurin0u0/Manga/commit/9a2c98f) 里“够得到”未通过已有措辞检查。分发前改回“够得着”，重算快照和指纹。[b99b176](https://github.com/kurin0u0/Manga/commit/b99b176) 是唯一送去试用的候选。此后 [6606d37](https://github.com/kurin0u0/Manga/commit/6606d37) 才公开 20 篇及判据 |
| 稿与画 | [47bca68](https://github.com/kurin0u0/Manga/commit/47bca68) 固定 64 页生图指令。[c2f5509](https://github.com/kurin0u0/Manga/commit/c2f5509) 与 [a860e21](https://github.com/kurin0u0/Manga/commit/a860e21) 交两组首稿。[ce144d6](https://github.com/kurin0u0/Manga/commit/ce144d6) 校正前页指纹的读取方式，按原文件重新核对 |
| 判读 | [a146f2f](https://github.com/kurin0u0/Manga/commit/a146f2f) 和 [256cb12](https://github.com/kurin0u0/Manga/commit/256cb12) 收录绝对判读，图像另有 84 条分段复述。[eaa2658](https://github.com/kurin0u0/Manga/commit/eaa2658) 锁定全部绝对票。此后才做左右互换的整篇比较 |
| 选版与终验 | [bee2fa7](https://github.com/kurin0u0/Manga/commit/bee2fa7) 先出对读票与选版结果，[5d400c3](https://github.com/kurin0u0/Manga/commit/5d400c3) 只恢复创作包。封存题仅用这版。事后同分分析、片段写法检查和个人试读功能均未进入选版 |

## 两次作者自查

1. [按动作与人物知识回读](reading-astra.md)。重点复核 D02 半桥的距离、VA04 视线先后、VA14 双方信号、VA21 馆员的起跑。把题面未要求的特定演法另列，保留原票。
2. [按成图参照、格数、光色和疏密回读](pictures-astra.md)。逐页留证，检查了手、伞柄、景片和冰格的错误。图像统计帮助定位，不能替代读图。没有重抽坏页。

同一维护者做两次检查。训练试剪、试用和判读有独立对话，均来自同一模型。没有真人读者参与正式票，也未取得独立代码审查批准。共享工作区靠角色分离和文件记录约束，不能证明任一持有文件读取权的进程都不能越界。公开材料能复算开发两组、实图记录和终验汇总的算术，不能直接证明未公开的图、试卷和每个判读的真实性。

## 版本和复原

| 版本 | 入口码点 | 连页码点 | Markdown 总码点 | 包指纹 |
| --- | ---: | ---: | ---: | --- |
| 预算上限 | 2500 | 1500 | 33000 | 文件名与文件字节都入包 |
| 主线与实际送验 | 2314 | 1005 | 32022 | `375c9dcc1a912fe2b6bdead42db532b73c08604ca594c864ce15acd1134834b5` |
| 候选 | 2436 | 1293 | 32713 | `71bb8db17619afe716ad9ebe6037a7e28c573a918dc0705cc5a47d9c81ad45ba` |

主线版本与候选分开放置，禁止把本轮失败候选覆盖为默认安装。若需检查两个快照，可在空目录分别解开下列归档，运行各自的 `scripts/check.cjs`。对比指令使用 `git diff 0352ed5 b99b176 -- skills/fujimoto-color`。新一轮应从当时主线另起，不能复用此轮终验。

```sh
git archive --format=zip --prefix=fujimoto-color/ -o ../r7-original.zip 0352ed5:skills/fujimoto-color
git archive --format=zip --prefix=fujimoto-color/ -o ../r7-candidate.zip b99b176:skills/fujimoto-color
git diff --exit-code 0352ed5 5d400c3 -- skills/fujimoto-color
```

## 实测与边界

- 使用 Node.js 24.22.3。创作包检查通过 10 个示例。两包独立解压后预算和指纹均相符。第七轮的 23 项测试和仓库共 58 项测试均通过，无跳过。测试通过表示工具按规约给出了判定，创作包的终验结果仍为未通过。
- `check` 核实校准与冻结。`score` 可重建决定，逐篇表能由 [director-breakdown](../../tools/director-breakdown.cjs) 逐字重建。`verify` 复核[封卷记录](../../eval/director/exam.json)。同时用[回归检查](../../tools/director-record.test.cjs)对照保管人确认的完成摘要 `5cbf41ae4332c0f9d48e8a08ab5d83680556cbf11085e4edc34a22ebf8c7a271`。
- 用 sharp 0.35.5 从 64 个不同的原始文件复算参照顺序和视觉统计。无水印测试原稿只在库外工作区保留，私人云归档没有完成。公开分支只含文字、复核数据及摘要。没有作品发布，没有作者原页或试验稿入库。
- 本机试读和可携带的纯文字版在离线 Chromium 以 1440×960、390×844 检验。只在进程内读取本机文件，未部署网页。检查甲乙换位、并排、整页翻阅、遮题、临时删格与补回、票据导出和汇总、错误阈值。桌面版逐页加载 64 个原件。个人试读记录单独统计，不回填正式结果。
- 用 `git merge-tree --write-tree` 分别与 [#31](https://github.com/kurin0u0/Manga/pull/31) 的 cc03225、[#33](https://github.com/kurin0u0/Manga/pull/33) 的 6a457d8、[#34](https://github.com/kurin0u0/Manga/pull/34) 的 e961dcd 测试兼容性。每次独立取出合成文件树中的测试依赖，分别通过 70、71、62 项，终验复算与原汇总逐字节相同。没有实际合并分支。
- 核对年表、相对链接、空白与公开内容，创作包、作品、角色参考与主线无差异。提交走独立实验 PR。未把实验报告当成新版本发布。

```sh
node skills/fujimoto-color/scripts/check.cjs
node --test tools/*.test.cjs
node tools/director.cjs check eval/director
node tools/director.cjs score eval/director
node tools/director.cjs verify eval/director
node tools/director-breakdown.cjs eval/director
node tools/director-calibration.cjs eval/director
node tools/gallery.cjs --check
node tools/check-public.cjs
git diff --check origin/main
git diff --cached --check
```
