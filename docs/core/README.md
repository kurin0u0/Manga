# 漫画工具维护核心区

**今天只想画画**　从 [分镜 Skill](../../skills/fujimoto-color/SKILL.md) 或 [安装说明](../README.md) 开始。日常创作读作品要求和 [制作约定](../../AGENTS.md)。下面的流程用于改进工具。

**准备迭代**　先写一件可观察的错事，例如“读者看到手抬起来，却看不出是谁松了闸”。再填[立项模板](template-astra.md)，按[单人工作流](../00-workflow/solo-astra.md)分步提交。一个人负责开发和两遍自查。另开对话做测评时，把调用、读稿和保管终验分开。

## 一轮工作要交什么

| 时点 | 负责者要交的文件或判断 | 何时停下 |
| --- | --- | --- |
| 01 接单 | 查已有 Issue 和上一轮失败。写出用户、失误、边界和完成标准。以最新 main 建分支 | 与其他实验重合先划清归属 |
| 02 固定规格 | 第一笔提交含需求、Spec、AC、TDD、HLD、LLD、API 和 ADR。把目标对应到可失败的测试 | 说不出哪一格能推翻假设就先改规格 |
| 03 核研究 | 记录能定位的中英文版次、图幅、出处、缺口与读序。分栏写事实、解释和练习。见[第二批复核](../fujimoto-study/recheck-v2-astra.md) | 只有简介就只能谈剧情。裁图不能证明整页，封面不能证明连页 |
| 04 固定试验 | 先分故事族并封题，再冻结题面、判法、预算、样本次数和基线包。见[选版规程](evaluation-astra.md) | 同一故事改名或换页跨集合，或优化者看过终验就重新隔离 |
| 05 比稿与实现 | 用同一剧情试两种剪法，比较信息、表演和画面负担。先保留会失败的例子，再写可迁移规则和反例，分步提交 | 仅颜色不同、脚本靠解释、为单题硬编码均回到比稿 |
| 06 试用与自查 | 先看人物怎么知道、怎么动、何时翻案。再看构图、色光、疏密和交付边界。实图先冷读再看题意。每次修订重测 | 缺图只报告文稿。未发生的复核留空。作者两遍检查均不得计作独立批准 |
| 07 选择与终验 | 输出每项分子分母、分歧、失败页和保留或回退原因。选定包后只验一次。原始终验留给保管人 | 平分或核心退步保留旧包。终验结果只作验收，不反向改同一批 |
| 08 交付 | 更新变更记录、Issue 和 PR，列出实测命令、遗漏、恢复办法和独立评审状态。按仓库命名保留后缀 | 实验另开 PR。仅在得到授权、检查通过且头提交匹配时合并 |

## 交付前执行

在仓库根目录使用 Node.js 20.1 以上或 18.17 以上的 18.x。完整图像与年表检查的依赖见 [tools](../../tools/README.md)。

```sh
node skills/fujimoto-color/scripts/check.cjs
node --test tools/*.test.cjs
node tools/gallery.cjs --check
git diff --check
git diff --cached --check
node tools/check-public.cjs
```

人工复核发布边界。仓库只留可公开的文本、命令、匿名记录和摘要。漫画定稿的署名、配文与年表按[原有流程](../../AGENTS.md)另办。不要把测试原画、原作页、私人库路径或未公开身份塞进任何分支。

## 既有规格与判据

| 维护对象 | 要回看的内容 |
| --- | --- |
| 创作与安装 | [需求](../color-storyboard/spec-astra.md) · [验收](../color-storyboard/ac-astra.md) · [接口](../color-storyboard/api-astra.md) · [可携带性](../adr/0001-portable-storyboard-astra.md) |
| 调用和实图 | [规格](../color-eval/spec-astra.md) · [对照报告](../color-eval/report-astra.md) · [题目](../../eval/color/README.md) |
| 四页故事 | [验收](../turns/ac-astra.md) · [保留和回退](../turns/selection-astra.md) · [结果](../turns/report-astra.md) |
| 百题导演评测 | [立约](../director/spec-astra.md) · [门槛](../director/ac-astra.md) · [双组判法和试读](../../eval/director/README.md) · [回退与终验](../director/report-astra.md) · [第三批补件](../01-requirements/v3-intake-astra.md) |
| 核心区自身 | [需求和 AC](spec-astra.md) · [设计、接口和 TDD](design-astra.md) · [选型](../adr/0006-core-astra.md) · [复核记录](review-astra.md) |

历史试验按当时冻结的门槛复算。新增要求从下一次立约生效。
