# 离线接口

命令为 `node tools/cinematic.cjs`。数据在 `eval/cinematic/`，键 old 和 new。单页 F、J、G、S、T 和 L01、L08、L17、L18 各一个 8 位观察串。匿名读感按 F、J、G、S、L、T 各给五位 0–2 的分数和证据。只允许完整批次，缺项、非法数值、漏页或缺依据非零退出。返回分项、平均数、差值、分歧、实图指标与升级判定。

原画输入使用各条指令去首尾空白、两个换行，再追加 [原画模板](../../templates/default-prompt.txt)的第 2 行。不附原片、不附前图。

增加的输出不修改升级判定。`agreement` 给出 12 个故事版本 × 5 轴的完全同分数、总项数、绝对分差之和。`comparisons` 来自另一会话的六次两稿比较。选项 old、new、tie、neither 分别表示旧版、候选、相当与皆无。别名由 aliases.json 解码，每条正式读感必须含首读、五个维度的证据、保留格 keep 与图解格 diagram。补充表 pairs.json 每对须来自同一题的两个版本，记录左右证据、观察点和删格推测。
