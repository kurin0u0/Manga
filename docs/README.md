# 彩色分镜 · 从一句话到一页漫画

[Skill 入口](../skills/fujimoto-color/SKILL.md) · [六页剧作练习](../skills/fujimoto-color/references/direction.md#从一场扩成一回) · [查阅了哪些漫画](../skills/fujimoto-color/references/catalog.md) · [看画笔记](../skills/fujimoto-color/references/readings.md) · [任务单 #16](https://github.com/kurin0u0/Manga/issues/16)

## 试一次

> 用 $fujimoto-color 画分镜。女儿第一次开车带父亲出门，父亲说“挺稳的”。两页全彩，第二页才让人发现他的右脚在干什么。请给逐页原画提示词，台词另列，先不出图。

对照[《开得挺稳》](../skills/fujimoto-color/examples/ride.md)看两种剪法、两页导演稿和单图压缩。只想把背景画得有重点，可看[伞架、冰雕和局部返修](../skills/fujimoto-color/examples/variations.md)。

想看英文漫画内页的观察如何落到一个新故事，可以先读[车厢末页](../skills/fujimoto-color/references/readings.md)，再看[《散伙》](../skills/fujimoto-color/examples/line.md)。两位修车师傅划线分家，打气筒的软管却还横在中间。

## 使用与安装

- **在本仓库**　用支持 Agent Skills 的客户端打开包含本次改动的目录。项目入口 `.agents/skills/fujimoto-color` 指向同一份 [skills/fujimoto-color](../skills/fujimoto-color/)。若检出环境不保留符号链接，可直接让 Agent 读取 SKILL.md。
- **独立使用**　将整个 `fujimoto-color` 文件夹复制到目标项目的 `.agents/skills/` 下，保持 `SKILL.md` 在该文件夹第一层。已有同名版本先比较差异。支持其他技能目录的客户端按其规定放置完整文件夹。重新加载后用 `$fujimoto-color` 调用。没有技能加载器时，把整包交给能读文件的 Agent，指定入口即可。
- **只想拿提示词**　直接复制示例的原画段落。也可在本仓库根目录用下面第二条命令提取第二页。创作说明无需 Node.js。可选检查和提取使用 Node.js 18 以上，无需网络或第三方包。

```sh
node skills/fujimoto-color/scripts/check.cjs
node skills/fujimoto-color/scripts/check.cjs --print ride/2
node skills/fujimoto-color/scripts/check.cjs --print line/1
node skills/fujimoto-color/scripts/check.cjs --print ticket/3
node --test tools/color-skill.test.cjs
```

在本项目延续作品时，先核对原有分镜手记和角色参考。

| 已有作品 | 需要保留的处理 | 可用的检查 |
| --- | --- | --- |
| [《第一课》](../works/2026-12-28-education-is-fair/DIRECTION.md) | 两边都提书包，右侧包底仍贴着椅面 | 缩小时先看到人物动作，放大后仍能分辨接触边。减繁不删包底投影 |
| [《并非私人恩怨哦》](../works/2026-12-26-nothing-personal/) | 牵手之后，翻页换到推人者的位置 | 前页交代手的归属，后页延续袖口和运动方向，标题不提前揭露动作 |

## 维护这套工具

[核心区](core/README.md) · [立项模板](core/template-astra.md) · [冻结与选版](core/evaluation-astra.md) · [资料复核](fujimoto-study/recheck-v2-astra.md)

[单 Agent 工作流](00-workflow/solo-astra.md) · [自查记录](color-storyboard/review-astra.md) · [变更记录](../CHANGELOG.md)

| 要决定的事 | 去哪里看 |
| --- | --- |
| 解决谁的问题，做到哪一步 | [需求与规格](color-storyboard/spec-astra.md) · [验收表](color-storyboard/ac-astra.md) |
| 如何组织工具，为什么这样分 | [概要设计](color-storyboard/hld-astra.md) · [决策记录](adr/0001-portable-storyboard-astra.md) |
| 如何处理一条委托 | [详细设计](color-storyboard/lld-astra.md) · [输入输出](color-storyboard/api-astra.md) |
| 如何证明改动有效 | [测试设计](color-storyboard/tdd-astra.md) · [发布前检查](../tools/README.md) |

## 第七轮 · 导演、分镜和电影感

从[第七轮报告](director/report-astra.md)看一格空蛋糕盒为什么值得留。按[离线试读和复算](../eval/director/README.md)切换两版导演稿，试删一格，再核对读者证据。百题按 50 个训练、20 个开放验证、30 个封存终验计数。另有 21 道指定压力题和 7 个故事的实图复核。

[逐篇对照](director/by-story-astra.md) · [训练试剪](director/training-astra.md) · [成图误读](director/pictures-astra.md) · [第三批复核](fujimoto-study/recheck-v3-astra.md) · [采集补件卡](01-requirements/v3-intake-astra.md)

## 独立对话与实图评测

[首轮自评](color-eval/first-astra.md) · [修订与复测报告](color-eval/report-astra.md) · [Spec](color-eval/spec-astra.md) · [验收](color-eval/ac-astra.md) · [题目、判分与重跑](../eval/color/README.md)

## 连续页与新一轮评测

[从中英文漫画补进了什么](fujimoto-study/recheck-astra.md) · [《末班》四页示例](../skills/fujimoto-color/examples/ticket.md) · [《当班》《免冠》实测报告](turns/report-astra.md)

[规格](turns/spec-astra.md) · [验收条件](turns/ac-astra.md) · [隔离、验证和回滚](turns/selection-astra.md) · [可复算的试验目录](../eval/turns/README.md)
