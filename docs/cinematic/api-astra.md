# 离线接口

命令为 `node tools/cinematic.cjs`。数据在 `eval/cinematic/`，键 old 和 new。单页 F、J、G、S、T 和 L01、L08、L17、L18 各一个 8 位观察串。匿名读感按 F、J、G、S、L、T 各给五位 0–2 的分数和证据。只允许完整批次，缺项、非法数值、漏页或缺依据非零退出。返回分项、平均数、差值、分歧、实图指标与升级判定。

原画输入使用各条指令去首尾空白、两个换行，再追加 [原画模板](../../templates/default-prompt.txt)的第 2 行。不附原片、不附前图。
