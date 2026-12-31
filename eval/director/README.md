# 第七轮 · 一百个故事的导演评测

[结果](../../docs/director/report-astra.md) · [立约](../../docs/director/spec-astra.md) · [验收和反例](../../docs/director/ac-astra.md) · [逐篇票](../../docs/director/by-story-astra.md) · [实图](../../docs/director/pictures-astra.md) · [误差](../../docs/director/reading-astra.md) · [核心区](../../docs/core/README.md)

## 离线复算

从项目根目录运行。使用 Node.js 18.17 以上的 18.x 或 20.1 及以上。计分、校准、离线阅读和本轮单测只用内置模块。保留目录结构及 UTF-8 原字节，换行也参与摘要。

```sh
node tools/director.cjs check eval/director
node tools/director-calibration.cjs eval/director
node tools/director.cjs score eval/director
node tools/director.cjs verify eval/director
node tools/director-breakdown.cjs eval/director
node --test tools/director*.test.cjs
```

- `check` 对照冻结契约与评审校准。原 40 道片段中的缺陷为正类，原始判断在 [calibration.json](calibration.json)。正式读稿只用通过的对话，每席试一次。相同片段不扩充样本数。
- `director-calibration` 用[两种表面线索](../../docs/director/calibration-astra.md)复核辨错题的难度，仅作事后观察。
- `score` 先用[原程序](../../tools/skill-cycle.cjs)单独复算 21 篇和 6 篇实图，再验新增组与偏好门槛。对照[选版决定](decision.json)。`prior` 是同一轮按原口径算的子集。`cinematic` 是后三项小计，和第三项换边偏好票意义不同。
- `verify` 校验选版、终验绑定、封存答卷指纹格式、分组算术和阈值。公开文件没有私题、原始终验票或原图，无法从公开文件重新阅卷。各组的 `axes` 依次为因果、动作、切口、表演、色光。终验汇总见 [exam.json](exam.json)。命令成功只表示记录自洽，是否过线看 `passed`。
- `director-breakdown` 重建逐篇对照表，分离平局、意见相反和净胜，补算整篇换标敏感性。不会修改选版。
- 在仓库外建一个空目录，执行 `node tools/director-reader.cjs eval/director 输出目录`，打开生成的网页可逐页对比 82 篇导演稿、7 组实图指令、50 次试剪、判据和证据。答案手动揭开。从「本轮结果」可直达几处关键页。点导演稿中的格号临时删一格，点「补回」还原，两版各自保留试剪。自愿导出的个人记录不回流此次评测。图片版需另有与摘要匹配的原件，不能从文字版恢复原图。

### 读者自己的票

可选。读完甲乙各六页，在揭晓和临时删格前选择导演、分镜、电影感，三项可分别平局。点击「导出我的记录」仅在本机下载。导出文件含自己的笔记和甲乙映射，请自行保管。用下面命令在本地汇总，文件名可换，每人只给一份。

```sh
node tools/director-feedback.cjs 试读甲.json 试读乙.json
```

只统计 20 个开放委托，交卷数见 files。各项分别给候选、主线、平局、投票时尚未看全或已揭晓或已试剪（skipped）、没有投票（missing）。改投按最后一次选择时的状态。按浏览器展示记录判断，无法确认读者是否认真看完、是否曾在其他页面看过答案或是否为同一人。重复文件报错，不自动识别改写的记录。没有用户笔记和姓名输出。正式选版和终验不读取这些文件。

## 一百怎样计数

| 用途 | 独立故事 | 入口 |
| --- | ---: | --- |
| 训练 | 50 | [委托和两剪](train.json) · [第三剪和反例](rehearsal.json)。承接原 28 个故事族，新增 22 个 |
| 开放验证 | 20 | [委托](cases.json) · [分层](strata.json) · [五问](criteria.json) · [试用要求](task.txt)。五类各四篇，只给事件，六页，turn 为空 |
| 一次性终验 | 30 | [双封印](seal.json)。原封 21 加新封 9，只有选定版本一次作答 |
| 另列压力对照 | +0 | [指定委托](../benchmark-v3/cases.json) 21 篇与百题分开。已公开，原封不动 |
| 另列图像诊断 | +0 | [六篇加返家](art.json)复用训练故事，合计每版 32 页 |
| 评审资格 | +0 | [原校准](../benchmark-v3/calibration.json)和[校准键](../benchmark-v3/calibration-key.json)，答题时只发洗牌后去标识的片段 |

7∶3 指 70 个开发故事与 30 个验收故事。所有稿次、页数、评审人数与图像变体均不增加故事数。规则锁定时还核对了 121 个故事族标签，标签不同不能保证情节绝对独立。[两组相近](overlap.json)在看见结果前已登记。

## 如何沿用流程

以下是本轮的操作记录。复核已有结果只用上面的只读命令。下一轮另起目录，重新立约、分工、封新题，不删旧锁。D 表示本轮的公开目录，U 是同级 `benchmark-v3`，H 是暂未公开的验证题，V 是保管人独占的库外目录，R 是按 [roles](roles.json) 分开的读稿目录，O 是库外原图清单和观察记录的工作目录。脚本不负责创建账号或设置机器隔离。

### 先定题和版本

1. V 下分 `upstream`、`open`，各有 cases 和 criteria 两个 JSON。保管人运行 `node tools/director.cjs seal "$V"`，仅将标准输出交为 D 下的 seal.json。旧题封印须与 U 相同。
2. 先做[校准](../../tools/benchmark-v3-cal.cjs)，冻结 [roles](roles.json)、[顺序](order.json)、公开约定和 H 中的 cases、criteria、strata、overlap。运行 `node tools/director.cjs freeze "$D" "$H"`。输入的完整清单由 [director-contract](../../tools/director-contract.cjs) 定义。原契约和校准分开核验。
3. 做训练，写候选，核对入口、连续页、全包字数及脚本摘要。记录 [基线](../benchmark-v3/base.json) 与[候选](trial.json)。封版后才把 H 四件逐字移到 D，运行 check。试用者每批只领一种包、任务书及 `{id,brief,pages,turn}`。每稿按题序拼回，`fixed-` 前缀表示指定委托。保留首稿。
4. 每个读者都用独立目录。下列命令中，issue 与 collect 之间由读者按各批顺序提交 votes-N.json，每项为 `{alias,binary,reasons}`，五位二元串和五条页格理由。只给各自的包，隐藏来源。固定题用 U 的读法，开放题用[独立读稿单](rubric.md)。

```sh
node tools/director-ballot.cjs issue "$D" "$R" open
node tools/director-ballot.cjs issue "$D" "$R" fixed
# 两组都收齐后
node tools/director-ballot.cjs collect "$D" "$R" open
node tools/director-ballot.cjs collect "$D" "$R" fixed
```

### 实图、初读与对照

1. 用 [art-task](art-task.txt) 分两版试写。对照 [prompts](prompts.json) 的 counts 和 prompts。每次请求用 [header](header.txt) 去首尾空白、两个换行、当页正文去首尾空白。P2 参照 P1，其后按上页、P1 的顺序。首个实际返回的文件留在库外。原画不得发布。
2. O 下 paths.json 依次以版本、故事号为键，值为逐页本机原件路径数组。visits.json 的键为版本、短横、故事号，值为逐页的 `[实际格数,观察]` 数组。原件在手时，使用 sharp 运行 `node tools/director-visual.cjs verify "$D" "$O"` 核实 [artifacts](artifacts.json) 与 [visual](visual.json)。首次写两份表使用 collect。像素描述只帮助定位。
3. `route` 分发路线。读者在自己的目录中以完整脚本路径调用 [director-read](../../tools/director-read.cjs)，不带参数看当前段，带一条已写好的复述锁定当前段并取得下一段。每篇依次记录开头、后段、结尾，先猜第一种读法和另一种可能。完成再发 `unseal`，交一份 votes.json，项目比文稿多一个 counts 实际格数数组。脚本核对段落与原件指纹，无法防止持有全盘读取权的人偷看。
4. 锁定绝对票才发开放题[匿名成对比较](pairs.md)。每项 `{alias,choice,reasons}`，choice 是三个字符，依次为导演、分镜、电影感，允许 L、R、=。逐轴写出两边的可见得失，换边、倒序。保留决定文件后仅交选定包。

```sh
node tools/director-ballot.cjs route "$D" "$R" art "$O/paths.json"
# 第一轮初读都已锁定
node tools/director-ballot.cjs unseal "$D" "$R" art
# 全篇判票收齐
node tools/director-ballot.cjs collect "$D" "$R" art
node tools/director.cjs absolute "$D"
node tools/director-ballot.cjs issue "$D" "$R" pair
# 对照票收齐
node tools/director-ballot.cjs collect "$D" "$R" pair
node tools/director.cjs score "$D"
```

### 仅一次验收

保管人收到选定的完整包，置入 V 的 skill 目录。V 的 task.txt、open-task.txt 分别与 U、D 的任务书字节一致。`node tools/director.cjs start "$D" "$V"` 排他写入启动记录。答稿先固定后开放，保留原序放入 result.json。两席匿名倒序独读，收齐后还原为 judge1.json 和 judge2.json，各为 `{id,rows}`，rows 每项 `{id,binary,reasons}`。保管人用 `node tools/director.cjs finish "$D" "$V"` 封卷，只有成功时的汇总可进入 exam.json。汇总中的三个摘要依次对应答稿、第一席、第二席。不要把失败日志、映射或原卷传给优化者。考过的题永久退出后续选版和新终验。
