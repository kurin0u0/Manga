# 第六轮的复算方法

[规格](../../docs/transfer/spec-astra.md) · [门槛与反例](../../docs/transfer/ac-astra.md) · [设计](../../docs/transfer/design-astra.md) · [为什么需要可改读的动作](../../docs/adr/0008-transfer-astra.md)

## 对照范围

[13 个训练故事](train.json)包括四个第二批练习、七个已经公开的旧验证故事和两篇新实图委托。[八篇验证](cases.json)和[各题五问](criteria.json)由独立对话准备。另一名保管人封存九篇新故事。两次独立出题，人工按故事机关查重并核对故事族摘要。开发侧的 21 个故事加上终验九个，按 7 比 3 隔开。验证与训练也分开。实图复用训练内 R12、R13，不另算两个未知样本。

[固定读法](rubric.md)把绘图、匿名顺序和读者指令的字节摘要纳入 [freeze](freeze.sha256)。终验只给[封条](seal.json)和[汇总](exam.json)。出题、持卷、答题、判读与改包分对话。共享机器没有独立权限域。验证题已在 Git 公开，依靠操作顺序约束开发者，不能声称在技术上无法打开它们。后续轮次须换新题。

## 怎样复查

Node.js 20.1 以上或 18.17 以上的 18.x。在仓库或离线包根目录运行，不需联网。以下命令不重新生成、不调用评审、不接触私卷。

```sh
node --test tools/skill-cycle.test.cjs tools/transfer.test.cjs tools/transfer-results.test.cjs
node tools/skill-cycle.cjs score eval/transfer
node tools/skill-cycle.cjs verify eval/transfer
node tools/transfer.cjs prompt trial R12 1
```

- [分镜任务](task.txt)交给两名独立试用者。对照[基线](base-pages.json)与[候选](trial-pages.json)。两位评审按[匿名顺序](order.json)的正序和倒序分别评完 16 篇，再映回[分镜票](judges.json)。二元字符串从左到右为因果、动作、翻页、身体表演、色光疏密。每版分母为 8 × 2 × 5。
- 另两名试用者按[任务](draw.txt)、[委托](commissions.json)与[固定格数](layout-plan.json)分别交[基线原画指令](base-prompts.json)和[候选原画指令](trial-prompts.json)。上面的 prompt 命令取出填入[通用页框](frame.txt)的一页指令。参考图仅限本故事同一版，顺次为空、P1、P2 与 P1、P3 与 P1。
- 两名独立读者先按同一套[三段规则](cold.txt)反序[锁定复述](cold.json)，再看[具体问题](art.json)并给[实图票](images.json)。每版分母为 2 × 2 × 5。两次见到同题时可能认出情节，故应先看每位读者首次接触的那一版。[会话摘要](sessions.json)按 JSON 解析后重新串行化，核对每位评审的匿名输入和原票顺序。图像问题的摘要不含原图。
- 公开[首稿摘要](artifacts.json)、[自动分框](geometry.json)和[逐页格数](layouts.json)。在外部取得授权原稿后，安装仓库的 sharp 依赖。在库外另建 JSON 数组，每项为 id 和 base、trial 两组按页码排序的四个 PNG 路径，顺序同委托。执行 `node tools/transfer.cjs scan "$INDEX"`，对照原始字节摘要、分格与目检。检测器只为本轮 1024 × 1536 直白格沟设计，不能处理任意自由排版。
- [选版记录](decision.json)由 score 重算。verify 检查选定快照、封存绑定、分数与分歧的可行性。持卷者才有能力核验私卷明细。没有原件无法重判画面，只有匿名摘要也不能证明评审正确。请勿重新执行 freeze、start、finish 或把本轮作为未见试题。

## 赛后查看细节与色样

另有[十六页的测量值](tone.json)。`node tools/transfer-tone.cjs "$INDEX"` 使用相同原件清单，先比对字节摘要。程序记录每格内部明暗差达到 20 的相邻像素对数与总对数，汇总时直接相加计数，再相除。色样记录人工选取的中心点、9 × 9 方块各通道中位数和相邻页的 OKLab 距离乘 100。取点参考本色可辨的衣裤或红缎，避开误采的阴影、白手套和金属。受光、面积、皱褶与选点均可改变数值。这是事后查看首稿的线索，没有用于给漫画打分。

## 复核 Skill

主线 [0352ed5](https://github.com/kurin0u0/Manga/tree/0352ed5c607ceecf83b0a7ac4423ba7e216189c8/skills/fujimoto-color) 与候选 [b55033d](https://github.com/kurin0u0/Manga/tree/b55033dd7360b004422414f7b6c87ec5738610ec/skills/fujimoto-color) 均可独立提取。对照 [base](base.json) 和 [trial](trial.json)。预算约束针对 Markdown 码点，指纹覆盖所有包内文件。离线包已经带两份快照。在仓库根目录运行下列命令，可把候选单独解压到临时目录。

```sh
D=$(mktemp -d)
git archive b55033d:skills/fujimoto-color | tar -x -C "$D"
node "$D/scripts/check.cjs"
node tools/turns-select.cjs budget "$D"
```
