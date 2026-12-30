# 先看故事，再看画格

40e847a 的原画指令与题面从 [4c803ef](https://github.com/kurin0u0/Manga/tree/4c803ef54fca849b835b67b7512f2b89c02f35b1/eval/cinematic) 取 old 组。文件逐一核对。指令去首尾空白，加两个换行和[模板](../../templates/default-prompt.txt)第二行。图像生成默认设置，透明背景关闭。长篇只计尾页画面。镜头时间参照[英文漫画图例](../../skills/fujimoto-color/references/readings.md)的蛋糕页、连续近脸，接触细节另看合作漫画，报告区别署名。

命中数按两人相加，主观五轴评分先逐人加到十分，再对同一组的故事和读者取均值。两人任一轴相差 2 或总分相差至少 3，列为分歧。画面逐位按实际可见为 1，预期 111100。累加混淆矩阵，精确率 TP/(TP+FP)，召回率 TP/(TP+FN)，准确率 (TP+TN)/总数，F1 为 2TP/(2TP+FP+FN)。零分母为 null。
