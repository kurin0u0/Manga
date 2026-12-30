# 连续页试验 · 如何复算和复用

从仓库根目录执行。Node.js 22 或更高。读取公开文字的部分无需依赖、网络、原画或模型。若在离线包中运行，从解压后的最外层项目目录开始。

```sh
node skills/fujimoto-color/scripts/check.cjs
node skills/fujimoto-color/scripts/check.cjs --print ticket/3
node --test tools/turns*.test.cjs
node tools/turns.cjs v1
node tools/turns.cjs
node tools/turns-select.cjs
node tools/turns-calibration.cjs
node tools/turns-select.cjs budget skills/fujimoto-color
node tools/turns.cjs --print v1 A2
```

## 怎么读

- **按故事定位。** `A` 是《当班》，`B` 是《免冠》。`A2` 是页，`A23` 是第二至三页的切口，`A23-1` 是该处的第一种材料。每次原画的 prompt 与引用顺序在 [V1](v1-pages.json)、[V2](v2-pages.json)。source 指向修订前整页，先于 refs 发出。reuse 是原图原指令沿用，不能再按新图重跑。原稿不在仓库中。
- **实图。** [冻结表](contract.json)逐页前三项应有，末项应无。作者在 [V1](v1.json)、[V2](v2.json) 的 bits 依序记录图上可见为 1，没见到为 0。页缝两项都应有。读者 credit 三位是前提、揭示、结局的作者编码，前两位都是 1 才算联合命中。before、turn、ending 是分开发图前后落下的原话。KTPRQ 依照[五轴](rubric.md)，binary 和 reasons 按[是非题](binary.md)。后者在首轮进行中追加。
- **实图判定。** `turns.cjs` 的 pass 指版本自身达到实图最低要求，promote 还要与 V1 相比不退步、有登记问题被修好。采样、缺失值、误读和公式见[详细设计](../../docs/turns/lld-astra.md)。结果再交给选择程序，绝不能只看 pass。
- **选版。** 参考[训练索引](train.json)复盘既有问题。用[四个委托](validation.json)和[调用文本](task.txt)分别得到[初版](validation-v1.json)和[修订版](validation-v2.json)的逐页导演稿。两个独立评审看同一组匿名稿，一正一逆，按 alias 还原到[逐项证据](validation-judges.json)。`turns-select.cjs` 同时计算实图二元检查、验证、硬检查与保留结论。判断规则在[选择约定](../../docs/turns/selection-astra.md)。当前包摘要应与 chosenHash 相同。
- **另校验评审。** `turns-calibration.cjs` 的阳性指有缺陷，与实图的阳性指画面中存在某事实不同。[校验题](diagnostic/README.md)不进入训练、验证或终验的 20 道。正式选择后另修的[两批共六幅局部修图](../../docs/turns/proof-astra.md)没有成绩。
- **终验。** 只能核对[匿名汇总](exam.json)、阈值、任务和包摘要。完整题目与逐条票据不公开，不能从聚合数据独立重建每张票。终验题不能重开或用来改同一轮。两名模型评审的票不等于独立用户人数。

## 私下复查色样

可选安装 tools/package.json 的 sharp。在仓库外准备只供本机使用的路径表，键为 A1 至 A4 及 B1 至 B4，值为八幅各自原始 PNG 的本机路径。运行 `node tools/turns-sample.cjs eval/turns/v1.json 路径表.json`。它会检查文件和已记录的样点值，只输出 RGB 中位数和测量结果，不修改原图。中心坐标原点在左上角，从零计。抽样 9×9，按通道分别取中位数。相邻色差是 OKLab 色相角差，只有彩度足够才比较。dL 是后一页减前一页的明度。附加的 top 统计从页顶开始、像素三通道最小值低于 235 的比例不超过 5% 的连续行数，不参与本次选版。

## 把流程用到新一轮

1. 保留本轮快照，按新任务另开分支。先按故事家族去重复，再分组。演出问题相同而只换衣服或颜色的稿不能跨组。当前工具的规模固定为 10 个复盘任务、4 个开发验证、6 个终验。换组数要先改计数和阈值测试。验证前用难度相近的正反例检查量表，能识别容易反例还不够。
2. 由独立保管人在分开的环境写新题，私存 cases.json 和 provenance.json，只给开发者文件 SHA-256 和类别计数，用于新 seal.json。格式沿用 validation.json 的四个字段，终验编号 T1 到 T6。不要复用这一批摘要。生成端只拿到单个冻结包、task.txt 和当批委托。优化者不看终验。
3. 实图和文字稿分开，按[工作流](../../docs/00-workflow/solo-astra.md)先红后绿。保存两版的 budget 结果、评审顺序和投票。每轮先运行选择脚本，严格提升才换包。若验证满分，保留当前包，下一轮再预先设计具有区分度的题，不能在看到结果后调门槛。
4. 选择冻结后由保管人将选中包作为 skill 子目录，与 task.txt、新题和来源记录放在一个全新的私下目录。使用 `node tools/turns-select.cjs start 私下目录`。一个新会话答题写 result.json，两个互不相见的评审分别提供 judge1.json、judge2.json，每份为按 id 标明 binary 和五条 reasons 的数组。用 `node tools/turns-select.cjs finish 私下目录` 输出聚合，只发布汇总，勿传出路径表或逐条内容。
5. 一次性标记以独占创建的本机文件记录，只防误操作。重建目录、替换题面等需要靠独立保管人与权限控制防止。脚本逐项核验输入结构、摘要和票据完整性，不能保证模型给出的证据真实，也不能证明私有目录对拥有同一系统权限的人不可见。

[正式报告](../../docs/turns/report-astra.md) · [回滚记录](../../docs/turns/choice-astra.md) · [资料复核](../../docs/fujimoto-study/recheck-astra.md)
