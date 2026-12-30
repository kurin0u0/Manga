# 如何选一次版本

这里的训练指从误读归纳可迁移的创作规则、试写、比稿并压缩 Skill。没有模型权重更新。以下命令适用于 4 至 6 页、含一次翻页揭示的分镜试验。只改安装说明可直接跑回归，不必虚构实图。

## 分故事，再分工

按独立故事族计数，开发与终验恰好 7 比 3。开发内部再隔出验证。先写出故事的关键机关，用统一的 family 标识登记。对照稿、改名、重画、多页、读者和同一情节的变体只能占同一个位置。派生样本标来源，不能算真实用户访谈。

- **开发者**只从训练集提炼原则。验证只做选版，同一轮不根据验证输出调第二次。每次加规则要能举出另一类委托，禁止把题面专名、解法清单或评分口令塞进创作包。
- **保管人**另起对话准备未见的题面和逐题判据，核对题材与机关无重复。只返回封条与最后的聚合结果。保管人与优化者分离。共享机器只提供流程隔离。条件允许时使用独立账号和工作区。
- **试用者**各拿一份冻结的创作包、同一任务和题面，独立交第一稿。**判读者**先读匿名稿，再按每题五个二元问题写出页格证据。两位判读者逆序看稿。实图用另外两位读者，先只给揭示之前的页面，记录复述后才交后页与判据。不能用作者预期补画面。

## 目录和命令

从项目根目录运行。下文公开目录记作 `$D`，保管人的库外目录记作 `$V`。不得把私有路径和题目放在 Git 或 CI 日志中。所有 JSON 是 UTF-8。以下每张表里的对象数组按题面排序。

| 冻结文件 | 每项格式与用途 |
| --- | --- |
| train.json | `{id,family,lesson}` 写出错误和可以迁移的处理 |
| cases.json | `{id,brief,pages,turn}` 共 4–6 页，第一次可见的页为第 3 或 4 页，在末页之前 |
| criteria.json | `{id,family,tests}` 同序，tests 是五个不同的可证伪问题 |
| art.json | `{id,pages,tests}` 取自训练组的实图任务，五问同序 |
| task.txt、rubric.md | 调用者指令与评审标准分开。可从[指令](../../eval/turns/task.txt)和[五问](../../eval/turns/binary.md)开始 |
| base.json、seal.json | 下列命令产出的基线包预算与终验封条 |

保管人准备自己的 cases.json 和 criteria.json。封条含文件摘要、故事数与经规范化的故事族摘要。标识可用不透露情节的随机代号，经人工查重后分配。摘要只能识别相同标识，不能识别改写，也不能保密可猜的短语。

```sh
node tools/skill-cycle.cjs seal "$V"
```

开发者把收到的封条保存成 seal.json。先从最新主线独立取出基线包。将冻结文件连同 freeze.sha256 提交后才开始试验。

```sh
node tools/turns-select.cjs budget skills/fujimoto-color > "$D/base.json"
node tools/skill-cycle.cjs freeze "$D"
```

| 新增文件 | 需要记录的内容 |
| --- | --- |
| trial.json | 对候选目录执行同一 budget 命令。入口最多 2500、连续页指南 1500、全部 Markdown 33000 Unicode 码点，含空白。包摘要含脚本 |
| base-pages.json、trial-pages.json | 各为同序的 `{id,pages}` 数组。每页 `{page,color,panels}`，2–5 格，色光与格文合计最多 300 码点 |
| judges.json、images.json | 各为两个 `{id,base,trial}` 对象。两版各自为 `{id,binary,reasons}` 数组。binary 为五位 0 或 1 组成的字符串，reasons 为五条证据。四个评审标识互异 |
| artifacts.json | 每个实图任务一个 `{id,base,trial}`，各版按页记录原始文件 SHA-256。这个流程比较两套首稿，不能复用图或漏页 |

```sh
node tools/turns-select.cjs budget "$CANDIDATE" > "$D/trial.json"
node tools/skill-cycle.cjs score "$D"
```

五项依次为感知因果、动作接触、翻页揭示、身体与节奏、色光和疏密。审核证据靠判读，脚本检查结构和计票。导演稿总票必须严格提高，实图总票至少打平，前两组各自的前三轴均不得下降。未过预算或候选格式失误回退，资料不齐停止选版。额外质量门槛要在规格中预先写明，不能放宽程序结果。保留候选的独立提交，回退时只恢复创作包。

## 可选的逐页格数约定

委托已明确格数时，可在 freeze 前提供 layout-plan.json。按 art.json 顺序写 `{id,counts}` 数组，counts 是每页预定格数的正整数数组。评完增加同序 layouts.json，每项为 `{id,base,trial}`。每版逐页填 `{sha256,count}`，指纹须与 artifacts.json 对应原图一致。应按图片实有的独立叙事画格填数。检查器核对指纹、计数和目标，图片观察方法另在实验中约定。候选需逐页完全符合。未冻结格数时不接受事后添加的 layouts.json。旧轮的其他附加诊断不参与选择。

## 一次验收

私有目录加上公开 task.txt 的相同副本，把选定的整个包放在 skill/。保管人执行 start，成功后才派发试卷。调用者只能接触该包、指令和题面。把答案存成 result.json。两位未见者各留一份 judge1.json、judge2.json，格式为 `{id,rows}`，rows 与上面的单版判票格式相同。

```sh
node tools/skill-cycle.cjs start "$D" "$V"
node tools/skill-cycle.cjs finish "$D" "$V"
```

仅将 finish 的汇总 JSON 保存为公开目录的 exam.json。任何一项硬错误、总分低于 80% 或前三项中任一低于 75% 均不推荐试用。不得换包复刷。出错先保留现场，不能删除记录重新开考。

```sh
node tools/skill-cycle.cjs verify "$D"
```

verify 复算公开判定、分母、分歧数的可行范围和选定包绑定。原卷、判读内容、读者身份、图像真伪和同一剧情换名仍须保管人核验。公布首稿缺陷和分歧。只有预先标好正负样本的辨错任务才报准确率、精确率、召回率。创作通过率和判断一致率另列，不以其推断作者身份或画风相似概率。
