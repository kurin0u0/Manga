# 怎样重算

[审计表](ledger-astra.md) · [脚本](ledger-astra.py) · [验收反例](ac-astra.md)

## 固定输入

在已有这些提交对象的 Manga 仓库根目录执行。只读 58 个公开文本对象，Python 3.10+ 标准库与 Git 2.45+。首轮至第三轮分别取 #19、#21、#23。第四轮取已合主线。第五、六轮取 #31、#33。研究清单与百题分别取 #34、#37。具体提交号见脚本开头 REV，打开分支之后的新改动不自动纳入。

```sh
python3 docs/inventory/ledger-astra.py --test
python3 docs/inventory/ledger-astra.py
```

如副本缺历史对象，可在有读权限且允许联网的环境按需取回。此命令只取证据，脚本本身不做拉取。若 PR 后续移动，按 REV 的完整提交号取对应快照。遇到缺失对象或不匹配时停止。

```sh
git fetch --no-tags origin main refs/pull/19/head refs/pull/21/head refs/pull/23/head refs/pull/31/head refs/pull/33/head refs/pull/34/head refs/pull/37/head
```

## 看哪里

- `batches` 和 `byWork` 交叉核对同一批文件。`other` 表示去掉封面、文字后记和单独标题框的剩余数。它包括局部材料。原始逐行依据见 [V1](https://github.com/kurin0u0/Manga/blob/e961dcd88a98d770d0d005c610c0e4493da76f2b/docs/01-requirements/data-reports/fujimoto-manga-study-v1-neon.md)、[V2](https://github.com/kurin0u0/Manga/blob/e961dcd88a98d770d0d005c610c0e4493da76f2b/docs/01-requirements/data-reports/fujimoto-manga-study-v2-neon.md)、[V3](https://github.com/kurin0u0/Manga/blob/e961dcd88a98d770d0d005c610c0e4493da76f2b/docs/01-requirements/data-reports/fujimoto-manga-study-v3-neon.md)。文件名分类规则只适用这三个固定清单。
- `artNew` 以七轮实验新增图件计数。前三轮按试读登记和对应出图记录，第四轮跳过重用、加两批修图，后续按摘要和页数。只有最后三轮的 101 张可从公开完整摘要复查字节去重。不能由此核对所有原图内容。
- `history.rounds` 给出使用次数、两版主验证总票、封存题数和出分数。四轮终验的受验包摘要相同，难度不同，不合算成功率。`distinctText` 只去空白。`distinctTags` 只比较后三轮的公开题族标识摘要。封存题面、原始答稿、人工查重和独立性无法从这里验证。
- `r7.risks` 采用原作者的[事后风险归类](https://github.com/kurin0u0/Manga/blob/8846c457aeb68ec40adda24d556d1ef2b0dd3944/docs/director/training-astra.md)。`available` 只表示未参加第七轮两版实画。实画两人各一票，动作项分母为 2 × 7。
- `r7.doublePerfect` 对每篇检查两套稿各两人五问。左右偏好按故事编号关联并根据左右顺序还原版本，`opposite` 要求两人都选同一版分镜、都选另一版电影感。`overlap` 是这两组的交集。三票独立统计，不合成相似度。
- `--test` 在内存复制后分别重复一个题号、删一份试写、漏一画页、跨版本复用图片、重复计封条、错报已用终验、删一张票、让两个席位看同一左右顺序。任何一个未拒绝都会失败。冻结数据不改写。

历史出版来源、跨版相同事件和哪条表演要求超过题面，依赖作者的读画记录。脚本只能检查清单与票据。

## 按篇复查分差

`discrimination` 对每个题号分别汇总两版在五项上各自的两张读票。wins 和 loss 比较五项合计。changed 按轴数有差异的题，bothPerfect 和 bothZero 分别数双满、双零。cancel 列出分项有变而总分相同的题号。三组顺序为开放稿、指定稿与实画。仅适用于这批每版每项两人判读的分母。
