# 离线接口

数据放在 `eval/color/`。每组题在 `cases.json` 中按数组位置编号，开发题、保留题、D1、D2 的二值预期在 `gold.json`。图像题下发的是 `briefs.json` 的自然语言，不发判分位。原始产物按组保留，作者注释与指令分开。

从仓库运行 `node tools/color-eval.cjs` 输出完整报告，默认有 A、B、C 三组。第一轮可以用 `--first` 仅读 A、B 和开发题、实图。输入不完整或值域错误应非零退出，未定义比率为 null。结果文件和覆盖检查见测试设计。

`outputs/{A,B,C}.json` 保存新写的 D1 提示、D2a 导演稿与 D2b 提示，不含会话记录。两条实际绘图输入均为对应的纯正文加两个换行，再加 [默认模板](../../templates/default-prompt.txt) 的第 2 行。新图不传参考图。分数来自 `first.json`、`retest.json` 的数组，每条含 group（A/B/C）、set（dev/hold/D1/D2）、bits（只含 0 和 1 的等长字符串）。位号从 1 开始。输出按组给出 metrics、相邻组 changes 及终版的 upgrade。

补充匿名复核用 `reader.json`，每条为匿名图名 alias、揭盲后填入的 group 和 set、观察 bits、首读摘要 observation。完整报告的 reader 给出一致位数、总位数及有差异的位号，原自评不被改写。复跑需替换复核文件，缺少复核时可用导出的 evaluate 函数只算自评。
