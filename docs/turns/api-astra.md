# 交付接口

Skill 由 `SKILL.md` 调用。内部页表包括页末状态、下页首处变化、暂扣信息、光源、材料色与最密处。生成端只收到本页原画正文和列明的本篇参考，排字和署名单列。独立复制的 Skill 运行 `node scripts/check.cjs`。

在仓库根目录用 Node.js 22+ 运行 `node --test tools/*.test.cjs`。本轮 [试验手册](../../eval/turns/README.md)给出逐页指令提取、计分、取样和封存命令。计分只读文字，取样程序只在本地读图。公开的样点数据不能还原原图。
