# 第六轮固定读法

[规格](../../docs/transfer/spec-astra.md)和[验收](../../docs/transfer/ac-astra.md)先于本批判读。开发内 13 条训练、8 条独立验证，另有 9 条仅供终验。validation 与终验两组题均由独立测评对话准备。开发者在提交候选前不调阅验证题内容。

1. 每版各用一个新对话按 task.txt 交全部导演稿。评审另开两个对话，打乱版本、交换阅读顺序。五个问题均以能在页格定位的画面为据。[五问](judge.txt)的顺序固定。
2. 实图 [委托](commissions.json) 逐项拼接 [格数](layout-plan.json) 后连同 [绘制任务](draw.txt) 发给每版不同的新对话。每题四页，原画段填入 [页框](frame.txt)。每页保留首次成功返回的图，按委托顺序指定参考。缺图即不完整。
3. 实图另开两个对话，匿名编号、反向阅读。读者按 [分段读法](cold.txt) 逐篇留前两页、第三页、末页各一次首读记录。之后才看 [五问与具体条件](art.json)。再把匿名判断按版本复原。
4. 五项按二元判据逐项计票。约定的格数和图像对应的字节摘要逐页校验。实际格数以清楚分开的叙事格为单位，用程序数水平或垂直的白色格沟并人工核对。分镜与实图的分母分开。前三项按各组分别判不退，后三项同时作为叙事镜头与执行效果诊断。以程序判断选版。由保管人只对选定包完成一次新卷验收。

```
6190a0b151208fbb3e51a12def730f9c99de4cb9900f76aa6428132dbf5aebf4  order.json
dc336374ca534d181917dabec1bb68c6a5fbfd96d5656b09c701ba46d11f487f  draw.txt
1b6a1f462cad9a5f2ab24ae0f0d6f1ebcd8d18320ff29554d4d5a0020211306c  frame.txt
561d1c472aff67514f775d845100a9c6b8be3a97a8511a29b948186c7499a22b  judge.txt
1996e7103b30045bc5dea71599c9291b1e3caf1cafc25a2d8853f2bd9c2650de  commissions.json
af13cf95fb842202480a09ed0a8b1c6f5f7c112b938b279bf53f00b8e8ed232e  cold.txt
```
