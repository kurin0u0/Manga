# 离线复算接口

根目录运行 `node tools/subtext.cjs`。从 eval/subtext 读取 key、features、targets、每版的 replay、fresh 和 observed，以及两名读者带别名的 first、marks、evidence、keep、diagram 和另行标注的 hit、reason。缺失、重复、非二元标签和非法分数须报错。输出每版 dev、fresh、vision、分歧与升级建议。不会调用模型或联网。
