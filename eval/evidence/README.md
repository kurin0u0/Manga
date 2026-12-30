# 第五轮复算

[报告](../../docs/evidence/report-astra.md) · [开发约定](../../docs/evidence/ac-astra.md) · [通用规程](../../docs/core/evaluation-astra.md)

公开数据只包含文本、字节指纹、格框、少量色值和终验汇总。没有任何原作页、成图、私人卷或账号资料。文字复算只需 Node.js 20.1 以上或 18.17 以上的 18.x，无需网络。命令在根目录运行。

```sh
node --test tools/skill-cycle.test.cjs tools/evidence*.test.cjs
node tools/evidence.cjs probe base
node tools/evidence.cjs probe trial
node tools/skill-cycle.cjs score eval/evidence
node tools/skill-cycle.cjs verify eval/evidence
node tools/evidence.cjs prompt trial T2 3
```

score 核对冻结文件、导演稿、实图数量与摘要、两组判读和硬限制。与 [decision.json](decision.json) 对照。verify 校验 [exam.json](exam.json) 的绑定、分母与阈值。没有私卷不能复评题意。相同提示再次生成不保证逐像素重现。

## 读哪份材料

| 任务 | 先读 | 再读 |
| --- | --- | --- |
| 冻结 | [训练记录](train.json) · [任务](task.txt) · [判读问题](criteria.json) · [规则和额外输入摘要](rubric.md) | [封条](seal.json) · [冻结摘要](freeze.sha256) · [基线预算](base.json) · [候选预算](trial.json) |
| 辨错 | [问题](micro.json) · [指令](probe.txt) | [预标](key.json) · [基线两次答案](base-micro.json) · [候选两次答案](trial-micro.json) |
| 分镜 | [7 条委托](cases.json) · [基线](base-pages.json) · [候选](trial-pages.json) | [评审指令](judge.txt) · [匿名次序](order.json) · [两份判读](judges.json) · [会话摘要](sessions.json) |
| 实图 | [委托](commissions.json) · [作图任务](draw.txt) · [统一页框](frame.txt) · [基线](base-prompts.json) · [候选](trial-prompts.json) | [逐页指纹](artifacts.json) · [格式与大小](pages.json) · [分段复述](cold.json) · [问题](art.json) · [两份判读](images.json) |
| 后续诊断 | [手势改词](gesture.json) · [拳馆首读](action-probe.json) · [局部取色](palette.json) · [格数](layout.json) | [拳馆复述](action-observations.json) · [同框改图](layout-probe.json) · [同框复查](layout-followup.json) |

## 复核版本

两包都叫 `fujimoto-color`，分别放在不同测试目录。基线与候选的 Markdown 码点预算见两个清单。离线复算包已在 snapshots/base 和 snapshots/trial 下各留一份。仓库用户也可从提交导出。

```sh
d=$(mktemp -d)
mkdir "$d/base" "$d/trial"
git archive 0352ed5:skills/fujimoto-color | tar -x -C "$d/base"
git archive f9baaf5:skills/fujimoto-color | tar -x -C "$d/trial"
node tools/turns-select.cjs budget "$d/base"
node tools/turns-select.cjs budget "$d/trial"
node "$d/base/scripts/check.cjs"
node "$d/trial/scripts/check.cjs"
```

`budget` 对包中每个文件取 SHA-256，再对排序的相对路径与指纹列表取摘要。zip 文件本身的哈希会不同。请勿同时安装两个同名包。

## 过程如何核查

1. 每组正式调用都只提供相应包、指令和题面。两位文稿评审分别按 order.json 的 scripts 正序、逆序看到匿名标题、页数、逐题五问和正文。复算测试按这一顺序重建匿名输入和输出，与 sessions.json 比较。摘要使用解析后的 JSON 按写入顺序紧凑序列化，输出行只取 id、binary、reasons。
2. 实图 T2 是《表走了》，T4 是《再来一次》。只参考同故事同版本先前页面。P1 无参考，P2 参考 P1，P3 参考 P2 和 P1，P4 参考 P3 和 P1。前后使用统一模板。每张保留首个成功返回的原件，独立生成时没有固定种子。
3. 图片读者按 images 正序和逆序读图。保管人给每人一份私有 route.json，数组每项含匿名 id 和 files 四个本地路径。把 [读者脚本](../../tools/evidence-read.cjs) 复制为该读者库外目录下的 take.cjs。先运行 `node take.cjs`，每次读完运行 `node take.cjs "本段复述"` 锁定一段并领取下一段。每篇分 2、1、1 页三次发图。完成四篇后才出现判据。记录以摘要相接。程序能发现错序和意外改写。不同对话共用工作区，仍需依赖保管人履行隔离约定。
4. 两张图的额外格子在判读后观察到。用 [直线格沟检查](../../tools/evidence-layout.cjs) 和肉眼复核，未追改旧门槛。检测在 1024 × 1536、细白缝、直角格的这批图上适用。候选横线或竖线须有超过 92% 的点在各色道均不低于 200，忽略裁切边，逐段递归分割。大面积纯白、出血、叠格、暗格和斜格应改用人工复核。
5. 如持有与指纹对应的原始试读图，可额外安装 sharp，在仓库外准备数组，每项为 `{id,base,trial}`，两版各含按页序排列的四个绝对路径。先校验字节，再重算指定范围的格沟和[色值](../../tools/evidence-palette.cjs)。原图不随包分发。以下命令只给原件保管人使用。

```sh
node tools/evidence-layout.cjs "$LOCAL_INDEX"
node tools/evidence-palette.cjs "$LOCAL_INDEX"
```

## 下一轮

创建新目录，重新分配故事族和终验。不要在本目录重新 freeze、覆盖首稿或重用此次盲卷。诊断稿只能当训练材料。
