# 离线复算接口

根目录运行 `node tools/subtext.cjs`。从 eval/subtext 读取 key、features、targets、每版的 replay、fresh 和 observed，以及两名读者带别名的 first、marks、evidence、keep、diagram 和另行标注的 hit、reason。缺失、重复、非二元标签和非法分数须报错。输出每版 dev、fresh、vision、分歧与升级建议。不会调用模型或联网。

`audit` 逐位比较额外看图者与主表，`diff` 使用版本首字母、题号和从 1 起的检查序号。它不进入升级判定。`splitRead` 记录两人的语义命中有分歧的故事。`agreement` 的 equal 和 items 为两人五轴评分完全相同的项数与总项数，包含两道新题。所有均值先用原始数据计算，展示时再舍入。

`beforeAmbiguityReview` 保留独立盲判的两组命中数和判定。主表执行验收第 2 条，使用 [uncertain.json](../../eval/subtext/uncertain.json) 对原样引用且初判命中的记录单列歧义。原始文件不重写。引用不存在或同一条被重复列为歧义会报错。
