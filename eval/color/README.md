# 全彩漫画的独立对话与实图测试

本目录的委托全部虚构。公开数据只有题目、标签和合成的创作产物，不带原图或用户对话。要从头检查一次，先读[报告](../../docs/color-eval/report-astra.md)。需要复算时在项目根目录运行下列命令。

```sh
node tools/color-eval.cjs --first
node tools/color-eval.cjs
node --test tools/color-eval.test.cjs
```

## 复跑步骤

1. 借助支持独立会话的同一个模型，新开 A、B 和 C 三个无历史会话。A 不加载技能，B 读取 4633f3c 的技能副本，C 读取 53a96ea 的副本。两版先读 SKILL.md，允许按需读取各自的专题。不要把完整仓库给被测对象。
2. 只发 `instructions.txt`、`cases.json` 的 dev、`briefs.json` 的 D1 和 D2a。先保存决策位串、单幅指令和三格导演稿。继续同一对话发送 D2b，保存重写后的双格原画指令。最后才发 hold。开发时 A、B 先跑，提交并冻结下一版再开 C，三组的 hold 都等 C 定稿后进行。
3. D1 与 D2b 只发送独立原画正文和[模板](../../templates/default-prompt.txt)第 2 行，段间两个换行。不传上轮图、导演稿、标签或参考画。使用同一个图像工具，每题保留首幅，禁挑片。见 `outputs/`。重新生成不能保证像素复现。
4. 先各用一句话描述读到的动作，再对着 `gold.json` 的 features 逐位记录所见。第 1–8 位是所需属性，第 9–12 位是应避免的物件。看见写 1，没看见写 0。正项须全部限定词都能确认。整图不见了就留作缺项，不允许伪填 12 个零。图像只进私人原图库。
5. 保留原批次；复跑在目录副本中替换 `first.json` 和 `retest.json` 的 bits。逐位比较变化。输出中的 fixed 和 lost 用从 1 开始的题号或属性号。生成动作不可自动重放，评分脚本只重算记录。

## 阅读顺序

- [规格](../../docs/color-eval/spec-astra.md) · [验收](../../docs/color-eval/ac-astra.md) · [测试设计](../../docs/color-eval/tdd-astra.md)
- [概要](../../docs/color-eval/hld-astra.md) · [计分](../../docs/color-eval/lld-astra.md) · [接口](../../docs/color-eval/api-astra.md) · [决策](../../docs/adr/0002-color-eval-astra.md)
- [首轮观察](../../docs/color-eval/first-astra.md) · [复测](../../docs/color-eval/report-astra.md)

复核时另开空白对话，用随机或无版本含义的别名呈现六张图。先收首读摘要，再发 features，最后才还原组别。新批次需同步替换 `reader.json`。若只想算自己的标注，可只调用 `evaluate([...first, ...retest])`，见[接口](../../docs/color-eval/api-astra.md)。
