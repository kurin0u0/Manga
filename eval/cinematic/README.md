# 让下一格改变上一格

[验收条件](../../docs/cinematic/ac-astra.md) · [旧版诊断](../../docs/cinematic/first-astra.md) · [两次切法](../../skills/fujimoto-color/references/cutting.md) · [主量表](rubric.md) · [补充对照](comparison.md)

## 在仓库根目录复算

```sh
node --test tools/cinematic.test.cjs
node tools/cinematic.cjs
```

用 Node.js 22 或更高版本，无需安装依赖。离线计算使用已有标注，既不调用图像模型，也不以文字推测图上有什么。每行原始分按 K 机位、T 时间、P 表演、R 重读、Q 疏密排序。输出的 T 场景代表留出题，axes.T 才是时间分。

| 代号 | 内容 | 旧版匿名稿 | 候选匿名稿 |
| --- | --- | --- | --- |
| F | 刹车 · 动作 | r | q |
| J | 几楼 · 荒诞喜剧 | u | t |
| G | 合照 · 群像 | h | k |
| S | 收工 · 延迟表演 | w | x |
| L | 这一侧 · 18 页三章 | v | i |
| T | 谢幕 · 留出 | y | m |

长篇每组四张图依次编号 1–4，对应剧本第 1、8、17、18 页。评读时一次只给一页，不能从第 17 页直接跳到结局的解说。分镜稿单独查每章因果。两位读者看完各自的全部 18 张图，所以可能认出同一故事，反向读序只能缓解顺序效应。

## 复跑一批新作品

1. 为两版各开新会话，分别导出 40e847a 和 ffe4c2a 的 `skills/fujimoto-color` 到各自的 `skill`。给每人相同的 [委托](briefs.json) 和 [指令](instructions.txt)。读者、答案、上次结果都隔开。开发结束、改动冻结后再交 [留出题](transfer.json)。公开后的留出题只能用于回归，下一轮另出新题。
2. 将每条 `prompts.json` 正文去首尾空白，接两个换行和[模板](../../templates/default-prompt.txt)第 2 行。调用相同生图工具，一条一张，禁用透明背景，不附图，不重抽。正式发布另走仓库发布流程。测试原图与公开记录分开。
3. 隐去版本与题名。第一人按 r t w k i y q u x h v m，第二人倒序，长篇内部均按页码。每人用一句话记地点、事件、改变理解的格和疑问。长篇先看三页记预期，再记第四页实见。首读锁定后再给量表。将代号、版本、题号、首读、五分、五条格证、最想保留与最像图解的一格写进各自的 reader 文件。新批次重新打乱代号。
4. 对照 [画面清单](features.json) 逐图读出真值，写入对应的 observed.json。每行前六位预期出现，后两位为干扰项。满足整项才记 1。以画面为准，读不清记 0。整张缺失则不出总分。正项六个、负项两个的设计有偏斜，全猜出现也能得到 75% 准确率。
5. 把两版的故事、指令、观察以及两名匿名读者的记录一起放到新副本。运行计分器，对照 [预先约定的升级标准](../../docs/cinematic/ac-astra.md) 并保留失败项。第三人另按 [补充说明](comparison.md) 同题对照，选择与理由单列。

## 实际记录

[旧稿九条](old/prompts.json) · [候选九条](new/prompts.json) · [旧观察](old/observed.json) · [新观察](new/observed.json) · [三章核读](../../docs/cinematic/sequence-astra.md) · [匿名对应](aliases.json) · [读者一](reader-1.json) · [读者二](reader-2.json) · [同题比较](pairs.json) · [下一轮反例](regression.md)
