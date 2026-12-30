# 交付接口

Skill 继续由 `SKILL.md` 调用。内部页表包括页末状态、下页首处变化、暂扣信息、光源、材料色与最密处。生成端只收到本页原画正文和列明的本篇参考，排字和署名单列。独立复制的 Skill 运行 `node scripts/check.cjs`。

在仓库根目录用 Node.js 22+ 运行 `node --test tools/*.test.cjs`。预定 `node tools/turns.cjs` 读两版匿名判断和样点，输出 JSON。重算不依赖图像或网络。预定取样程序只在本地读图，公开的样点数据不能还原原图。
