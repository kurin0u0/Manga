# 第三轮 · 第一次读图和看完再解释

先看[规格](../../docs/subtext/spec-astra.md)、[验收条件](../../docs/subtext/ac-astra.md)、[旧稿复盘](../../docs/subtext/first-astra.md)、[隔离方法](../../docs/subtext/hld-astra.md)和[计分规则](../../docs/subtext/lld-astra.md)。

## 离线重算

Node.js 22 及以上。无需外部包或网络。在仓库根目录执行。

```sh
node --test tools/subtext.test.cjs
node tools/subtext.cjs
```

接口说明见[离线复算](../../docs/subtext/api-astra.md)。脚本读入手工观察与匿名读感，校验完整性再输出结果。脚本不会替代看图，公开数据不含原图。读者标注里的 hit 表示故事含义是否读准，与画面位串分开。两者均按预先冻结的标准判定。

| 组 | 题 | 旧版 | 候选 | 比较目的 |
| --- | --- | --- | --- | --- |
| 回归 | S 收工 | b | f | 门先关上，营业表情晚一格松开 |
| 回归 | J 几楼 | d | g | 把操作并回人物后，领带的笑点还在吗 |
| 回归 | F 刹车 | w | k | 人停下后危险转移到了哪里 |
| 回归 | G 合照 | r | c | 两个人的姿态与接触是否矛盾 |
| 回归 | T 谢幕 | m | u | 唯一的观众在什么时候被认出来 |
| 回归 | L18 这一侧 | z | a | 能否辨认谁接谁，方向是什么 |
| 新作 | H 闭园 | p | e | 看不见脸能否读懂疲惫和职业习惯 |
| 新作 | V 出拳 | n | t | 一个合理的先入之见怎样被推翻 |

## 怎样复跑

1. 从 40e847a 和 f36759e 分别导出完整的 `skills/fujimoto-color`，每组各放一个名为 `skill` 的目录。新题两组各用一个与项目隔离的新对话，仅给 [instructions.txt](instructions.txt) 和 [fresh.json](fresh.json)。候选的六个改稿另用一个对话，只给 [edit.txt](edit.txt)、[replay.json](replay.json) 和改名为 source.json 的 [old/replay.json](old/replay.json)。
2. 记录各组原画正文，按统一模板独立生成。新版改稿在 [new/replay.json](new/replay.json)，两版新题分别在 [old/fresh.json](old/fresh.json) 和 [new/fresh.json](new/fresh.json)。历史旧图来自 [#21 的 old 组](https://github.com/kurin0u0/Manga/tree/4c803ef54fca849b835b67b7512f2b89c02f35b1/eval/cinematic/old)。如果重新生旧版，另列一次结果，不能混用旧图数据。
3. 去掉标题与版本，按 [key.json](key.json) 的值顺序与倒序各读一遍，每人只看一遍该序列。a 与 z 均按 1、8、17、18 页顺读，只换末页。两稿前文相同，可能记得另一次结局。每题请读者用一句话写出最初预期、实际读到的事以及改变理解的一格或疑问。存下首读后才给[评分表](rubric.md)，逐项要求画面证据。
4. 另把 32 条首读随机打散，去掉读者及版本代号，只带[预设语义](targets.json)。新会话逐条判 0 或 1 并解释。不根据评分改动原句。画面按 [features.json](features.json) 六位依次记事实，后两位不反转。整页缺失直接停止。读者的首读不用于反推画面标签。
5. 新的留出题要另写。此处两道题已经公开，不能再声称从未用于开发。重新安排匿名顺序时要同步替换代号表。

## 原始观察

[旧版清单](old/observed.json) · [候选清单](new/observed.json) · [额外看图者与关键证据](check.json) · [读者一](reader-1.json) · [读者二](reader-2.json) · [原画指令差异及核对](../../docs/subtext/edit-astra.md)

各自的 first 为封存的无题面首读。hit 与 reason 来自独立语义判读。marks 按 K 机位、T 时间、P 身体、R 重读、Q 疏密排列。keep 与 diagram 是该读者最想保留和最像图解的格。若某一格同时承担悬念与说明，允许两位读者意见不同。

[评测报告](../../docs/subtext/report-astra.md)中，独立语义判读与维护者的[歧义核查](uncertain.json)分开保留。命令行输出 beforeAmbiguityReview 供对比，两种口径都不会调整五轴分数或画面位串。
