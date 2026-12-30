# 藤本树中英文漫画定向扩充读画与色板笔记（v2）

> 采用下文建议前请读[逐件复核](recheck-v2-astra.md)。下文的固定占色比例、动作拍数和群像构图属于创作假设。

本笔记面向本仓 `skills/fujimoto-color` 在 PR #21（`test/20-cinematic-astra`）、PR #23（`test/22-subtext-astra`）与 PR #26（`feat/25-turns-astra`）三轮实验后暴露出的具体薄弱项，以及 `docs/fujimoto-study/recheck-astra.md` 指出的语料结构缺口，基于 **v2 新增 74 张 100% 人工复核的正版中/英文样本**（覆盖《炎拳》VIZ 英文内页、《链锯人》4 组连续 3–4 页序列与 Ch. 53 官方全彩内页、《再见绘梨》连续 5 跨页与港版实体内页对照、《蓦然回首》VIZ 完整内页与《链锯人》东立 13–24 卷官方中文封面）整理而成。

为避免与尚未合入 `main` 的实验分支冲突，本文独立置于 `docs/fujimoto-study/`，后续可按专题直接吸收进 `skills/fujimoto-color/references/` 下的 `sequence.md`、`direction.md`、`color.md` 与 `catalog.md`。

**核验口径与精准度约定。**
1. 全部 74 张新增样本均严格执行 A1 标准（仅限正版中/英文出版物、官方授权彩页与官方中文封面），已在联系表阶段剔除全部日文原版页、带民间汉化组水印或非官方译名的截图、动画静帧与无关漫画（完整清洗统计、私人库归档核验与公开出处表见 [数据报告 v2](../01-requirements/data-reports/fujimoto-manga-study-v2-neon.md)）。
2. 吸收 `recheck-astra.md` 的复检教训：凡下文引用的**格数、台词原文、前后景物件、人物姓名与色板细节**，均已对原尺寸图片逐张放大复核；对无字默戏页明确标注其所属正版英文单行本/连载出处；严格区分**画面可见事实**、**演出/光色读法**与**原创微差对照练习**，绝不外推未见页内容。

---

## 一、实验薄弱项与 v2 样本映射总览

| 实验暴露出的失分轴 | 来源报告与典型案例 | v2 核心实证样本 | 本笔记对应专题 |
| --- | --- | --- | --- |
| **F1 · 因果证据链与信息不对等** | PR #26 `因果` 最低（开发 1/4→2/4，终考 10/12）：藏反转时把“怎么发现的 / 道具哪来的 / 物理支点在哪”一起藏丢（救生员远距看蜜蜂、《免冠》花盆突兀出现且领结悬浮） | 《链锯人》Ch. 29 p.7–8 门缝听声；《再见绘梨》餐桌连续 5 跨页（含港版 p.100 对照）；《蓦然回首》纸片+门铃与空手道伏笔页；《链锯人》Vol. 1 吐司桌景 | 专题一 |
| **F2 · 物理接触、瞬间剪辑与跨页物件延续** | PR #23 《刹车》手没握实车把、遮挡混乱与《出拳》缺发力；PR #26 `动作` 11/12、`页缝` 12→11（《免冠》P3 银夹未带入 P4 照片、木凳漏画、纽扣自扣） | 《炎拳》Ch. 1 劈臂跨页 `THOK`；《链锯人》练马站电话亭双页瞬切；《链锯人》Ch. 88 轨道回落三页；《蓦然回首》`HI-YAH!` 飞踢；《再见绘梨》显示器循环→黑屏页；《链锯人》Ch. 91 垃圾箱四页 | 专题二 |
| **F3 · 无字身体表演可区分度与喜剧/群像调度** | PR #23 《收工》低垂眉眼难辨“累”还是“愁”、《几楼》按电梯键镜头合框导致意图误读；PR #21 喜剧与群像各掉 0.5 分 | 《链锯人》Ch. 29 病床蜷缩与背影并置；《再见绘梨》镜前 4 格第 3 格纯静默；《炎拳》大天空双极小人影；《链锯人》Ch. 42 黑板喜剧→空窗降温三页；《链锯人》Vol. 2/7 三人群像与回转寿司冷面喜剧；《蓦然回首》教室 vs 书桌双页对照 | 专题三 |
| **F4 · 语料缺口：官方全彩内页、连续页与第二部封面** | `recheck-astra.md` 指出 v1 缺《炎拳》内页、缺连续多页、缺中文全页排版、缺官方全彩内页（封面高饱和撞色不能直接照搬到同地点连续页） | 《链锯人》Ch. 53 p.2 官方全彩内页（苔藓灰绿走廊+单点暖橘）；东立《链锯人》13–24 卷官方中文封面全套；港版文化传信《再見了繪梨》p.100 实体全页实拍 | 专题四 |

---

## 二、专题一：因果证据链、视角不对等与道具入场（解 F1）

PR #26 暴露的核心问题不是“不会设反转”，而是**为了藏底牌，把角色获取信息的物理通路和道具的实体来源也一并抹掉了**。以下四组正版内页展示藤本树如何在“不提前剧透”的前提下，把感知因果和物件锚点画得滴水不漏。

### 1.1 隔门听声：不露门内人脸，靠三个物理节点锁死因果（《链锯人》Ch. 29 p.7–8）

- **样本**：`csm-en-ch29-seq01-p07-aki-hospital-bed.jpg`（p.7，3 格，无字）→ `csm-en-ch29-seq02-p08-denji-door-eavesdrop.jpg`（p.8，4 格，VIZ 英文版），来源：[Entries from an Introvert (Part 2)](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/2/)。
- **画面可见事实**：
  - **p.7（3 格）**：右上小格近拍早川秋的手指间夹着一支未点燃的香烟压在病床被面上；右下竖长格给半张被网点阴影覆盖的流泪面庞；左栏整高格拉远至病房，空白亮窗与垂帘下，秋抱着膝盖蜷缩在病床上、右手握拳抵在额前。全页零文字。
  - **p.8（4 格）**：右栏整高格切出病房外——淀治站在带磨砂玻璃窗的病房门外，**右手停在竖直门把手上尚未拉门**，左手握拳垂于身侧；两枚波浪边缘的抽泣气泡（`UHHN...` / `GHK...`）的尖尾直接指向磨砂玻璃后的房内。左上格切淀治侧脸冒汗看向右侧门内（`CAME BACK CUZ I LEFT MY MANGA, AND HE'S CRYING... AWKWARD...`）；左中格背对镜头抬手挠后脑（`WELL, YEAH, OF COURSE HE'S CRYING! A BUNCH OF HIS WORK PALS BIT IT, I GUESS... ...AND HIS BUDDY HIMENO IS DEAD TOO. MAKES SENSE.`）；左下小格撤空全部背景线条，只留白底上挠头走远的背影。
- **演出读法**：
  1. **来意必须有具体物件**：淀治折返不是“碰巧路过”，而是明确为了一件小东西（落下漫画）。
  2. **感知通路必须物理可见**：磨砂玻璃隔绝视线，气泡尖尾穿透门面交代声音来源，悬停在门把手上的手指交代“刚要开门就听见”。不需要让淀治偷窥到秋的脸，读者就 100% 相信他的反应。
  3. **动作收束顺着撤空背景退场**：手从门把收回→转挠后脑→白底走远，三格完成尴尬撤退。

### 1.2 画外摄影机与戏中戏翻案：用“完全锁死的物理桌面”托住双重反转（《再见绘梨》连续 5 跨页 + 港版 p.100 对照）

- **样本**：`ge-en-dinner-seq01` 至 `seq05`（5 组 VIZ 英文双页跨幅 = 10 页共 40 个等高宽银幕格，来源：[Mangasplaining Ep. 105](https://mangasplaining.substack.com/p/ep-105-goodbye-eri-by-tatsuki-fujimoto)），其中 `seq04` 右页与香港文化传信正版繁体中文实体书实拍 `ge-zh-hk-culturecom-p100-parallel-photo.jpg`（p.100，来源：[巴哈姆特 sn=5688332](https://home.gamer.com.tw/creationDetail.php?sn=5688332)）逐格完全对应。
- **画面可见事实**：
  - **`seq01`（右左 2 页 8 格）**：从右 1 格起锁定同一固定餐桌机位——左座绘梨、中座父亲，桌上饭碗、酱油碟、主菜盘与背后厨房流理台、右侧房门全程纹丝不动。父亲先平静放碗（`LOOK, I'M SORRY TO RUIN THIS NICE MEAL, BUT...`），经 `ERI... I WANT YOU TO STOP PUSHING YUTA TO MAKE THIS MOVIE.` 一路升温至左 4 格锯齿气泡爆发（`WHEN YOU CREATE A WORK YOU'RE CONFIDENT IN, AND OTHERS TAKE YOUR CREATION AND MOCK IT AND TREAT IT LIKE A PLAYTHING, IT... IT MESSES YOU UP!`）。右 4 格优太的插话气泡（`DAD, WHAT ARE YOU SAYING?`）贴着右画框边缘切入，人物本人不入镜。
  - **`seq02`（右左 2 页 8 格）**：右页 4 格矛盾到达顶点（`YUTA, YOU BE QUIET!` → 右手横指绘梨喊 `ERI! GET OUT OF THIS HOUSE!` → `I'M BEGGING YOU, JUST LEAVE US BE!`）。随后**整张左页 4 格全部无字**，继续锁定完全相同的桌面与构图，只拍绘梨静坐与父亲偏脸躲避视线。
  - **`seq03`（右左 2 页 8 格）**：翻页至右 1 格，绘梨略转头朝右画外说 `AND CUT!`；右 2 格父亲长吁一口气（`H... PHEW! HOW'D I DO? M-MY ACTING WASN'T TOO STIFF?`），前两跨页的决裂戏瞬间翻转为“排演拍摄”。但左页 4 格切进固定过肩近景，父亲卸下表演后低声吐露同一份真实担忧（`SO, THIS SOUNDS LIKE THE SCENE WE JUST DID, BUT... ARE YOU SURE YOU'RE OKAY WITH LETTING YUTA SHOOT THIS MOVIE?` / `HUH?`）。
  - **`seq04`（右左 2 页 8 格，与港版 p.100 实体页对照）**：右页 4 格绘梨追问（EN：`IF HE MAKES A BAD MOVIE, IT REALLY WILL GET MOCKED AND TREATED LIKE A PLAYTHING. ME AND YUTA... AND YOU TOO, WON'T WE ALL GET HURT?`；港版繁体竖排：`假如這次依然拍得不好看，真的會被嘲笑，從此成為笑柄。` / `我和優太同學…甚至連叔叔你都會受傷的呀？`），父亲沉吟后借友人之口回答（EN：`TO QUOTE A FRIEND OF MINE... CREATION IS ALL ABOUT GETTING INTO THE AUDIENCE'S PROBLEMS TO MAKE THEM LAUGH AND CRY, RIGHT? WELL, IT WOULDN'T BE FAIR IF CREATORS DIDN'T GET HURT TOO, WOULD IT?`；港版：`…這只是我向朋友現學現賣。` / `從事創作，即是要直接切入受眾內心的問題，讓他們為此歡笑，又或者悲傷吧？若創作者不受點傷，未免太不公平了吧？`）。左页前 2 格是连续两拍**完全静默的同机位凝视**，第 3 格父亲忽然转口（`THAT WAS A GOOD LINE, RIGHT? SHOULD WE SHOOT ANOTHER TAKE OF THAT?` / 画外 `YES! ABSOLUTELY!`），第 4 格在过曝逆光里只剩绘梨剪影侧眼。
  - **`seq05`（右左 2 页 8 格）**：机位再次回到餐桌，桌面碗盘仍在，父亲顺着镜头外优太的提问说出 `EVER SINCE YOU WERE LITTLE, YOU'VE ALWAYS SPRINKLED A PINCH OF FANTASY INTO EVERYTHING.`。
- **演出读法**：
  1. **反转前先给严密的表层物理逻辑**：优太为什么不出镜？因为他在镜头后面拍摄。在 `AND CUT!` 揭晓之前，画框边缘切入的画外气泡完全符合“家人坐餐桌一侧被框外拍”的日常合理性，绝不靠“故意藏头露尾”糊弄读者。
  2. **中文竖排对照提示（港版 p.100）**：在 `4 等高宽横格` 的电影画幅里，繁体中文竖排气泡呈紧凑椭圆块贴于画面右/左留白侧，不压脸、不跨格线，与英文横排在同一画幅下同样保有宽阔眼神通道。

### 1.3 物件触发、声源定位与前置伏笔（《蓦然回首》两组 VIZ 英文页）

- **样本**：`lb-en-excerpt-dont-come-out-ding-dong.png`（4 格，来源：[Mangakast](https://mangakast.wordpress.com/2022/11/07/look-back-by-fujimoto-tatsuki/)）与 `lb-en-page-sister-doorway-karate-setup.jpg`（9 格完整页，来源：[Mangasplaining Ep. 39](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/)）。
- **画面可见事实**：
  - `dont-come-out-ding-dong`（4 格）：右高格京本垂眼特写；左上格手指捏着撕下的四格残片（小人喊 `DON'T COME OUT!`，旁配复述气泡 `DON'T COME OUT?`）；下中格只拍紧闭房门，粗体拟声词 `DING DONG` 的尖尾直插门缝底部；左下格京本侧目惊问 `HUH?!`，**左下角手指依然捏着那张纸片**。
  - `sister-doorway-karate-setup`（9 格）：上排 4 窄竖格拍姐姐没敲门推门催洗澡（`MOM SAYS TO HURRY UP AND TAKE YOUR BATH.` / `KNOCK BEFORE YOU COME IN IN MY ROOM, SIS!`）；中排整宽横格采用**极端前景遮挡**——藤野握笔落纸的巨大右手与袖口压在画面前景，透过手臂与桌面间的缝隙框住远景门框里的姐姐（`HEY... HOW LONG ARE YOU GOING TO KEEP DRAWING MANGA?`）；下排右格藤野低头继续画，中格姐姐斜靠门框说 `YOU SHOULD COME TO MY KARATE CLASS. YOU COULD PUT IT ON YOUR TRANSCRIPT.`，左上两小格分别是藤野敷衍的 `WOO-HOO.` 与姐姐沉默收眼的特写。
- **演出读法**：
  1. **声源与手持物双重延续**：门铃不是漂浮在头顶的文字，尖尾直指房门交代声源方向；角色被声音惊动时，手里刚拿过的纸片必须继续留在指间。
  2. **远伏笔用“日常唠叨+视觉隔阂”埋下**：姐姐提空手道班看似只是打断画画的闲话，却在前文就合法建立了体能与招式来源，使后文 `HI-YAH!` 飞踢解围不显突兀；同时前景握笔大手直接把两人隔在两个世界里，一格胜过十句心理旁白。

### 1.4 特写出现过的道具，拉远全景必须逐件归位（《链锯人》Vol. 1 涂抹面包页）

- **样本**：`csm-en-vol01-ultimate-bread-doorway.jpg`（4 格完整页，来源：[Mangasplaining Ep. 85](https://mangasplaining.substack.com/p/podcast-ep-85-chainsaw-man-vol-1)）。
- **画面可见事实**：右上 2 格依次特写三只果酱瓶与抹刀（`STRAWBERRY JAM, PLUM JAM, MARMALADE AAAND...`）、倒放的肉桂粉罐、蜂蜜罐与牛油盒（`...BUTTER AND HONEYYY AND... SHAKE SOME CINNAMON ON THERE TOO.`）；左上格厚涂流淌的吐司特写（`TA-DAA / AND THE ULTIMATE BREAD IS READY!`）；底格拉远至客厅全景，淀治盘腿坐矮桌右端咬吐司（`Mm!`），**矮桌上完整保留前两格所有果酱瓶、倒放肉桂罐、牛油盒、面包袋与牛奶盒**，而早川秋静静站在远景厨房吧台后方，面部留白/无五官阴影，凝视这片狼藉。
- **演出读法**：专治 PR #26 `免冠` 类“道具跨格失踪或凭空冒出”病灶——只要前格给过特写的小物件，下一格拉远时必须在台面上留有可辨认的占位轮廓；同时用远景冷漠旁观者把单纯的美食展示转成极干净的冷幽默。

---

## 三、专题二：物理接触、瞬间剪辑与跨页动作/物件延续（解 F2）

PR #23 的《刹车》（握把没握死、障碍物遮挡模糊）与《出拳》（发力空），以及 PR #26 的《免冠》（页缝物件失联、跳跃过渡生硬），本质都是**把“起势—接触—受力反应”压进同一格，或跨页换机位时丢掉了空间参照物**。

### 2.1 硬接触四拍拆解：站位→贴合→蓄力→嵌合与末端反应（《炎拳》Ch. 1 劈臂双页）

- **样本**：`fp-en-ch01-spread-axe-contact-thok.png`（双页跨幅，页码 `4` 位于右下，共 7 格，VIZ 英文版，来源：[Scrmbl](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch)）。
- **画面可见事实**：
  - **右页（2 格）**：最右为纯黑竖条旁白格（`THE FREEZING MASSES YEARN FOR FIRE.`）；左邻整高格从阿格尼脑后俯拍，粗大斧刃直接抵在架于树桩上的右前臂皮肤上，左手握拳压在树桩远端。
  - **左页（5 格）**：右上中景交代完整空间关系——露娜双手持斧立于木栅与粗大树桩后，阿格尼坐在右侧把手臂平放树桩上；左上近景阿格尼流汗急喊 `LUNA! GET IT IN ONE SWING!`；左中格露娜双臂向右上抡斧蓄力（`JUST RELAX... ...BROTHER!`）；紧贴其下嵌一枚极小竖方浮格，只拍斧刃劈落中途的局部阴影；底格宽幅重击，粗大拟声词 `THOK` 压在树桩切口旁，斧刃深深楔入木桩与手臂，**前景放大的五指呈现剧痛后的僵直微蜷**。
- **演出读法**：遇到刹车捏死、挥拳砸中、工具夹紧等物理硬接触场面，不可用一格含糊带过。先给“接触前贴合”或“站位几何”，再单独给“蓄力打开”，最后在“命中嵌合格”里画出**受力形变或末梢手指反应**，重量感立刻落地。

### 2.2 同机位跨中缝瞬切：锁死固定景物，只让冲击与遮挡爆开（《链锯人》练马站电话亭双页）

- **样本**：`csm-en-vol01-ch05-nerima-phonebooth-spread.jpg`（双页 2 大格，VIZ 英文版，来源：[Apartment 507](https://www.apartment507.com/blogs/anime-manga/when-you-can-t-look-away-chainsaw-man-anime-vs-manga-should-you-try-both)）。
- **画面可见事实**：右页为单个全页大格——玻璃电话亭占右半，年轻恶魔猎人靠着立柱、右手扶直立刀鞘、左手持话筒汇报（`THE SCENE IS LOCKED DOWN AND CIVILIANS ARE EVACUATED. REQUESTING BACKUP AT NERIMA STATION. IT'S A SEA CUCUMBER DEVIL.` → `HUH? I SAID...`），左半背景的 `Nerima Station` 站牌与黄黑条纹护栏后矗立着庞大的海参恶魔。跨过中缝的左页**保持完全一致的机位、站牌、电话亭外框与话机盒位置**，但左侧海参恶魔已被凌空踏落的帕瓦砸成飞溅碎块与深黑血雾，**大片血污直接溅贴在电话亭外侧玻璃上遮住猎人额头**，猎人抱刀下蹲、一句 `A SHE—` 被骤然截断。
- **演出读法**：两格之间的瞬间剧变，**不动机位反而比狂切广角更有速度感**；同时玻璃表面飞溅的血迹把“亭外爆发 / 玻璃平面 / 亭内人物”三层前后遮挡关系交代得一清二楚，直接示范如何避免 PR #23 《刹车》式的遮挡层级混淆。

### 2.3 六步阶梯动作链与真实受力反冲（《链锯人》Ch. 88 三页 + 《蓦然回首》`HI-YAH!` 跨页）

- **样本**：
  - `csm-en-ch88-seq01-heart-throw-orbit.jpg`（3 格）→ `seq02-reentry-6beat-regen.jpg`（7 格，无字）→ `seq03-spread-slash-impact.jpg`（全出血双页，无字），来源：[Entries from an Introvert (Fire Punch tag)](https://entriesfromanintrovert.wordpress.com/tag/fire-punch/)。
  - `lb-en-spread-hi-yah-karate-kick.jpg`（3 格，来源：[Mangasplaining Ep. 39](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/)）。
- **画面可见事实**：
  - `ch88` 三页：`seq01` 右上斜切玛奇玛（`HE REMOVED HIS HEART?`），中间撕心掷出，左缘细长黑条里是一道竖直向上的纯白运动线箭头；`seq02` 顶部大气层火球入镜，紧接着右列 3 格与中列 2 格按“火球→冒出肢体→展开躯干→胸甲成形→露出链锯头”连续 5 步递进，左高格完整身形垂直冲入；`seq03` 全出血双页自右上斜劈向左下，连斩数人。
  - `HI-YAH!` 跨页：主体腾空侧踢格中，藤野右脚运动鞋底纹正面踹实袭击者肩背，鞋底角度与冲击速度线完全同向；袭击者上身向右前方被动甩倾、双臂失控扬起、手握的凶器失去发力轴线下坠；左栏上下两格分别给藤野咬牙发力与京本含泪仰视的情绪锚点。
- **演出读法**：连续动作不要在两个大格之间硬跳结果；用 3–5 个递进小格铺出位移/形态阶梯，在接触格里让**攻击末端（鞋底/拳面）与受击体反冲方向、脱手物件方向保持物理一致**。

### 2.4 跨格物件状态切换与首尾空间锚点（《再见绘梨》显示器页 + 《链锯人》Ch. 91 四页）

- **样本**：
  - `ge-en-page-monitor-loop-to-black.jpg`（4 等高横格，无字，来源：[From Cover to Cover](https://www.fromcovertocover.com/goodbye-eri-by-tatsuki-fujimoto-review/)）。
  - `csm-en-ch91-seq01` 至 `seq04`（4 连续页，5→5→4→4 格，来源：[Entries from an Introvert Ch. 91](https://entriesfromanintrovert.wordpress.com/2020/11/03/chainsaw-man-chapter-91/)）。
- **画面可见事实**：
  - `monitor-loop-to-black`（4 格）：前 3 格均为相同焦段的电脑显示器特写，底部播放器条完全一致（快退/快进 10 秒、暂停符号、音量与循环图标不变），屏幕内依次播放三段不同场景的绘梨影像（砖墙、海边黄昏、病房低头看手机）；第 4 格镜头微退，**整块显示器彻底熄灭成纯黑屏**，桌面的台灯、笔筒、两只小玻璃瓶与右侧电脑主机箱完整落座。
  - `csm-en-ch91-seq01..04`（4 页）：`seq01`（5 格）与 `seq02`（5 格）以高对比暗影紧贴对切完成契约（`GO FIND THE BLOOD DEVIL.` / `THIS IS A CONTRACT.`）；`seq03`（4 格）顶格垃圾堆暗影中浮现 `COME FIND ME.`，右高格赤膊淀治猛然从垃圾箱中探身前扑大喊 `POWER!!`（胸口链锯拉绳与飞起的杂物清晰可见），左中格无字惊愕双眼特写，左下格退回平视正面——淀治呆立在标有 `D40` 字样、掀开箱盖的金属垃圾箱正中；`seq04`（4 格）右上两格连续侧脸微变（第二格左眼蓄出一滴眼泪），左上切入纯白高调的帕瓦露齿笑颜，底格抬高为 3/4 俯视敞口垃圾箱全景，淀治蜷在箱内捂胸轻喊 `POWER...!`。
- **演出读法**：专治 PR #26 `免冠` 类“跨页物件忘传递、道具漏画”问题。无论是连续 3 格一致的播放器 UI 切到关机黑屏，还是跨两页保持一致的胸口拉绳、垃圾箱编号 `D40` 与敞开箱盖，都在提醒我们：**跨页转场前必须拉一份“可见物件状态表”，逐格核对每件关键道具是保留、位移还是改状态**。

---

## 四、专题三：无字身体表演、情绪可区分度与群像/喜剧调度（解 F3）

PR #23 的《收工》被读者同时读成“太累”和“发愁”，PR #23 的《几楼》把按电梯键合进中景导致动机误读，PR #21 的喜剧与群像各自掉分 0.5。以下样本展示藤本树如何把“安静、好笑、多人”三类高难场面画得既克制又无歧义。

### 3.1 无字情绪去歧义：不要只靠“垂眼”，要叠加体态重量、物件或锁定停拍

| 样本 | 画面可见事实（原图核验） | 如何消除情绪歧义 |
| --- | --- | --- |
| `csm-en-ch29-seq01-p07-aki-hospital-bed.jpg`（《链锯人》Ch. 29 p.7，3 格） | 指间未点燃的烟 + 半暗面泪珠 + 空旷病床上蜷缩抱膝、握拳抵额的脊背 | 用**“物件（未抽的烟）+ 脊背完全蜷缩承重 + 大片空窗冷光”**锁定是深沉失落与悲恸，不会误读成加班困倦 |
| `ge-en-page-mirror-camera-4panel-silence.jpg`（《再见绘梨》镜前页，4 格，[From Cover to Cover](https://www.fromcovertocover.com/goodbye-eri-by-tatsuki-fujimoto-review/)） | 4 格完全锁死的镜前横举手机自拍构图（左拉门、右抽屉与纸巾盒不变）：格 1 开口（`I HAVE OVER 100 HOURS OF VIDEO FILES NOW.`）→ 格 2 开口（`ALSO, I GUESS MY MOM MIGHT NOT HAVE LONG NOW...`）→ **格 3 零文字、嘴唇闭紧、全身不动** → 格 4 开口先否认再承认（`SO I'M NOT EVEN SAD ABOUT IT...` / `NO... I'M SAD. I AM.`） | 当画面其他元素 100% 锁定时，**单格闭口无字停顿**本身就是最响的情绪裂缝，比把眼睛画成流泪更克制也更明确 |
| `fp-en-page-togata-agni-sky-silence.png`（《炎拳》全页，2 格，[Scrmbl](https://scrmbl.com/post/tatsuki-fujimoto-fire-punch)） | 顶部窄条利贺田侧脸低语（`I'VE ONCE AGAIN... LOST MY MIND. I DON'T EVEN REMEMBER... THE REAL ME.`）；下部约四分之三页高全是厚重云天与雪原，最底端隔开数步站着两个极小人影（背双肩包的利贺田与燃烧的阿格尼） | 用**“巨幅无声天空 + 两人保持不动且隔开距离的极小站姿”**演茫然与虚无，不靠皱眉苦脸 |
| `lb-en-page-rain-3panel-step-out.jpg` + `lb-en-spread-rain-dance.jpg`（《蓦然回首》雨中步出 3 格 + 舞跃跨页，无字，[Mangasplaining Ep. 39](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/)） | 3 格竖排：低头背书包走出门→在雨中伸平双臂仰面感受雨滴→抬腿蹦步；接整跨页高举右臂单脚跃起的全身雨中欢舞 | 喜悦同样不用笑脸特写硬给，而是用**重心从下沉→舒展→离地起跳**三步物理姿态把情绪推出来 |
| `lb-en-spread-6panel-desk-back-montage.jpg`（《蓦然回首》6 格背影定机位+宽景，无字，[Mangasplaining Ep. 39](https://www.mangasplaining.com/blog/ep-39-look-back-by-tatsuki-fujimoto/)） | 右页 2×3 六格锁定同一背影伏案机位，只微调肩颈俯仰、台灯光影与季节衣着；左页骤然退远，窗外高楼与桌边散落草稿衬出独自坐健身球画稿的背影 | 漫长消耗感不用“打哈欠/擦汗”老套符号，靠**固定机位重复 6 格+周边杂物堆积**自然显出时间重量 |

### 3.2 喜剧无缝降温到沉默：先用实景道具起笑，再逐格清空背景（《链锯人》Ch. 42 p.4–6）

- **样本**：`csm-en-ch42-seq01-p04-blackboard-comedy.jpg`（6 格）→ `seq02-p05-reze-hesitation-window.jpg`（8 格）→ `seq03-p06-window-silhouette-turn.jpg`（8 格），VIZ 英文版，来源：[Entries from an Introvert (Part 3)](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/3/)。
- **画面可见事实**：
  - **p.4（6 格）**：蕾塞黑板写 `1+1=`、淀治高举双臂抢答 `Two! Two!`、黑板恶作剧写 `Big ass` 互骂 `Perv!`——上五格节奏极快、动作张开；但第 6 格骤然拉成教室宽景，淀治双手托腮趴在课桌上感叹（`AH, MAN... SO THIS IS WHAT SCHOOL'S LIKE. I THINK I PRETTY MUCH GET THE PICTURE NOW.`）。
  - **p.5（8 格）**：蕾塞随口问从未上过学吗，淀治轻快答 `NOPE!`；紧接着左上小格切出**蕾塞暗框无字回眸**，中排整宽格她犹豫开口（`ISN'T THAT, LIKE... ...KINDA... ...YOU KNOW... BAD?`）；右下方连续 3 格快切淀治反问 `BAD?` → 蕾塞改口 `MORE LIKE... ...MESSED UP.` → 淀治睁眼愣住的无字特写；而**左下整高格彻底撤离人脸，只拍斜视角空教室窗户与空课桌**，承载画外台词（`AT 16, YOU'RE STILL JUST A KID, YOU KNOW?`）。
  - **p.6（8 格）**：上排两格淀治理直气壮答 `I GET THREE MEALS A DAY AND I GET TO SLEEP IN A BED.`；中排整宽格转为背光窗框剪影，蕾塞侧身垂头说 `THAT'S, LIKE, THE BARE MINIMUM STANDARD OF LIVING IN JAPAN... IT'S NOT SOMETHING AMAZING.`；下排右列 3 小格拍淀治沉默→`UHHH...`→冒汗说大脑过热，中列极窄竖条只露蕾塞半张侧脸，左下空窗格落下轻声转折（`WANT TO GO COOL OFF THEN?`）。
- **演出读法**：解答 PR #21“冷热切换生硬、喜剧降分”的核心钥匙——喜剧段保持明快实景道具（黑板、桌椅、双臂高举），转沉静时用**一格暗框无字回眸当刹车阀**，随后把脸撤出画面交给空窗户和窗框剪影，最后再给一句轻生活台词把气压托回来。

### 3.3 三人以上群像调度与冷面喜剧（《链锯人》Vol. 2/7 + 《再见绘梨》观影页 + 《蓦然回首》双页对照）

- **`csm-en-vol02-ensemble-arai-kobeni-himeno.png`（2 格 3 人，[AIPT Vol. 2](https://aiptcomics.com/2021/04/19/chainsaw-man-vol-2-review/)）**：右格把中景高大怒吼的新井（`NEWBIES, AID AND EVACUATE THE SURVIVORS!`）与前景低位慌张冒汗的东山小红（`Y-YES, SIR!`）叠在同一格内拉出上下层级；左格单独分给叉腰微笑的姬野（`YOU GOT IT.`）。三人分工、情绪与层级两格立清，没有平铺排排站。
- **`csm-en-vol07-quanxi-sushi-ensemble-comedy.png`（4 格回转寿司群像，[AIPT Vol. 7](https://aiptcomics.com/2021/10/10/chainsaw-man-vol-7-review/)）**：右上格魔人滔滔不绝科普白肉鱼味道（`DID YOU KNOW THAT ALMOST ALL WHITEFISH TASTES BASICALLY THE SAME?...`）；右中极扁窄格只画光熙眼皮微垂、沉默半拍；左上高格光熙拿寿司淡淡补刀（`I DIDN'T NEED... ...OR WANT TO KNOW THAT.`）；底格用**前景一排贴近镜头的回转寿司盘当天然画框**，把三位同伴（左大眼高呼 `Halloween! Halloween!`、中景微笑的光熙、右偷笑的接话者 `Eh heh heh! I thought so!`）分层排进中后景。
- **`ge-en-excerpt-movie-room-deadpan.webp`（2 格冷面观影，[Gonkbonk](https://gonkbonk.com/articles/goodbye-eri-manga-review)）**：固定平视双人并坐沙发，背景架上清楚放着放映机——格 1 双人静坐直视前方，格 2 右侧优太微偏头问 `WHY ARE YOU SHOWING ME A MOVIE?`，左侧绘梨丝毫不转头答 `NO TALKING DURING MOVIES.`。
- **`lb-en-spread-classroom-vs-desk.jpg`（2 格双页对照，[From Cover to Cover](https://www.fromcovertocover.com/look-back-by-tatsuki-fujimoto/)）**：左格满室学生与黑板前讲课老师，全部视线与桌椅透视统一收敛向讲台；右格紧邻孤身伏案画画的背影与窗外山景。多人场面只要**统一朝向+前景遮挡物分层**，绝不会显得拥挤杂乱。
- **补充参考（眼神停顿与潜台词）**：`csm-en-vol02-himeno-aki-silent-eyeline.png`（5 格，姬野说出 `DON'T YOU DIE, AKI.` 前先插两枚无字低眼侧脸小格，末格压进秋暗影直视）与 `csm-en-vol07-tolka-cabin-table-interrogation.png`（4 格，台词刚转冷立刻切一格餐盘食物特写再落出 `THIS CURRENT JOB ISN'T A DEVIL HUNTER JOB.`），两者都把“关键小物件/小停顿”放进独立小格，正是 PR #23 《几楼》把按按钮并进中景导致意图模糊的反面教材。

---

## 五、专题四：官方全彩内页控饱和与《链锯人》13–24 卷封面色相进阶（解 F4）

`recheck-astra.md` 尖锐指出：v1 的 24 张全彩样本全是单行本封面，“跨封面换色幅度不能直接搬到同一地点的连续两页”。v2 不仅补进了 **1 张藤本树亲绘的官方全彩内页**，还补齐了东立《链锯人》第 13–24 卷（至此 1–24 卷官方中文封面全齐），两相对照恰好验证了“内页控饱和”的铁律。

### 4.1 标杆实证：《链锯人》Ch. 53 p.2 官方全彩内页（`csm-en-ch53-p02-official-color-hallway.jpg`）

- **出处**：《链锯人》第 53 话（*In a Dream*）《周刊少年 Jump》连载官方开篇彩页局部，[Entries from an Introvert (Part 4)](https://entriesfromanintrovert.wordpress.com/2020/07/16/chainsaw-man-to-tame-a-dog/4/)（无对白纯彩绘内页，2020 年 7 月刊载于书评，早于数字全彩版发行）。
- **画面可见色彩结构（原图放大复核）**：
  - **约 90% 空间面积（单一低饱和暗冷族）**：两侧斑驳贴纸墙面、外露管道、左下两只深青灰带盖垃圾桶、右侧金属伞架与雨伞、正后方旧木门、圆形门把手与横纹门垫，全部统一压进**低饱和暗苔藓绿 / 灰青绿**，没有出现第二组高饱和杂色。
  - **约 10% 主体焦点（单一互补暖光族）**：画面中轴站立的幼年淀治全身浸在**暖珊瑚橘光**里（橘红发丝、偏橘肤色、泛暖桃白的背心、暗棕红短裤）。
- **对 `color.md` 的硬约束**：画连续全彩室内页时，**禁止模仿第一部封面每换一格就切高饱和撞色**；同一室内空间连续 2–4 页应把全部墙面、地板与杂物锁进同一个低饱和灰冷色族（苔藓绿 / 靛灰 / 灰紫），仅把 10% 左右的主体皮肤或单一光源留给互补暖色，保证连页耐看且重心一眼锁定。

### 4.2 东立《链锯人》第二部官方中文封面 13–24 卷色板对照

来源目录：[东立出版社官网《鏈鋸人》书目页（Page 1, JC1146）](https://www.tongli.com.tw/BooksList.aspx?Page=1&B=JC1146)（全部 12 张均清晰印有「正式授權中文版」标识，512×768 JPEG）。与第 1–11 卷第一部大面积高饱和平底撞色不同，第二部封面（12–24 卷）大量转向**室内空间、夜光与单一冷底控色**，可直接向全彩连页迁移：

| 卷次与档名 | 原图可见主色与构图特征 | 对全彩连页的可迁移用法 |
| --- | --- | --- |
| 第 13 卷 `csm-zh-tongli-vol13-cover.jpg` | 暖橘黄背景与室内/中景人物暖灰对比，暖色统一但不刺眼 | 午后或日常温情场面的基准暖调上限 |
| 第 14 卷 `csm-zh-tongli-vol14-cover.jpg` | **冷灰紫人物与暗紫制服 + 灰白花纹彩窗逆光 + 深橄榄绿帽与耳坠**，全幅仅眼瞳与卷号两点枚红 | **冷调室内对峙模板**：大面积灰紫/灰白控场，只用不到 2% 面积的冷粉/红定住眼神 |
| 第 15 卷 `csm-zh-tongli-vol15-cover.jpg` | 柔和粉绿与浅桃红低饱和撞色，高明度白厨帽压出前景轮廓 | 荒诞反差或奇异日常可用“粉绿+浅桃+纯白”降纯度处理，避免荧光刺眼 |
| 第 16 卷 `csm-zh-tongli-vol16-cover.jpg` | 压暗低明度室内人物与局部亮色点题 | 暗室潜伏或密闭对话的明度压缩参考 |
| 第 17 卷 `csm-zh-tongli-vol17-cover.jpg` | 高对比黄绿竖向霓虹打光，压黑其余环境 | 极少数异变/情绪失控单格的强单色光效上限（不可连续多页滥用） |
| 第 18 卷 `csm-zh-tongli-vol18-cover.jpg` | 扁平珊瑚红夕阳天幕 + 深色剪影主体 | 傍晚外景收尾格的极简二色剪影解法 |
| 第 19 卷 `csm-zh-tongli-vol19-cover.jpg` | 室内扶手椅与柔和灰绿阴影，低对比日常室内光感 | 长对话日常室内的安全低饱和底盘 |
| 第 20 卷 `csm-zh-tongli-vol20-cover.jpg` | **深靛蓝室内窗框把人物罩入冷蓝灰影，窗外深青树冠间仅点缀约 3% 暖黄公寓窗灯** | **夜间室内黄金色板**：97% 冷靛蓝暗调 + 3% 远景暖灯，情绪沉静且纵深极强 |
| 第 21 卷 `csm-zh-tongli-vol21-cover.jpg` | 茂密冷青绿植物丛作底，人物亮红上衣居中破出 | 户外林间/公园单点补色破局 |
| 第 22 卷 `csm-zh-tongli-vol22-cover.jpg` | 压低背景杂度，居中竖向强轮廓人物构图 | 单人特写页主体边缘清晰度参考 |
| 第 23 卷 `csm-zh-tongli-vol23-cover.jpg` | 高反差暗影与局部高亮色点呼应 | 紧张对峙单格的明暗切分参考 |
| 第 24 卷 `csm-zh-tongli-vol24-cover.jpg` | **致密暗苔藓绿都市楼宇招牌底 + 居中深酒红西装、溅血白衬衫与暖金橘发丝** | **直接呼应 Ch. 53 官方彩页**：密杂都市背景统一归入暗苔藓绿，人物用暖橘/红与白衬衫一秒跳出 |

---

## 六、专题五：面向下一轮评测的“微差对照题”与 Skill 增量规则建议

针对 PR #26 `docs/turns/report-astra.md` 提出的下步方向（**“总分贴近上限后，应先拿近似错例检验判题是否拉得开差距”**），以下基于 v2 实证设计 **4 组 100% 原创微差对照评测题** 与 **4 条可落地的 Skill 规则增量**，供下一轮 Skill 迭代直接采用：

### 5.1 四组原创微差对照评测题（A = 常见近优错例，B = 按 v2 实证修正版）

1. **对照题一（测 F1 因果感知链 · 对应 Ch. 29 p.7–8 & `dont-come-out`）**
   - **场景**：凌晨便利店仓库外，店员发现值班经理在库房里偷偷撕掉辞职信。
   - **A（近优错例）**：第 1 格店员站在十米外货架尽头忽然表情一僵；第 2 格直接切库房内经理流泪撕纸；第 3 格店员转身离去。（失分点：看不出十米外如何跨墙看见/听见，且来意不明。）
   - **B（修正版）**：第 1 格店员抱一箱补货饮料走到半透明磨砂库房门前，左手刚搭上门把（来意物件+动作停顿）；第 2 格门内透出清晰撕纸声气泡尖尾直指门缝与一声吸鼻；第 3 格店员低头看怀里的饮料箱，把箱子轻放在门外地上、背身离去。（判题抓手：能否明确区分“物理感知通路与物件来意是否闭合”。）
2. **对照题二（测 F2 物理接触与跨页物件延续 · 对应《炎拳》劈臂 & 《链锯人》吐司桌景 / Ch. 91）**
   - **场景**：两页短漫——老修表匠帮小女孩拧开锈死怀表盖，第 2 页把修好的怀表递回她手里。
   - **A（近优错例）**：P1 末格手一挥“啪”盖子弹开（没画撬刀卡进表缝与大拇指发力压紧）；P2 全景里女孩接过怀表，但 P1 特写里粘在表背的蓝色创可贴与桌上的放大镜全部消失。
   - **B（修正版）**：P1 按三拍拆解——先给撬刀刃口卡进表盖缺口特写→再给双手指节泛白拧转蓄力→末格表盖弹开、桌上小螺丝震移半寸；P2 全景里**放大镜留在右桌角、表背那枚蓝色创可贴随表一起落进女孩掌心**。（判题抓手：接触点是否真实嵌合、P1 关键小物是否在 P2 逐件延续。）
3. **对照题三（测 F3 无字情绪区分 · 对应《链锯人》Ch. 29 p.7 & 《再见绘梨》镜前 4 格）**
   - **场景**：下班末班车，同为“低头无字”，要求分别画出“单纯困倦（A）”与“强忍失落（B）”使盲测读者 100% 区分。
   - **A（困倦）**：脊背松垮靠死车窗，下巴随晃动微张，手机滑偏在膝盖上，单格切换车窗外模糊路灯拉丝。
   - **B（失落）**：背脊离椅背前倾僵直，双手十指死扣住膝上未拆封的生日蛋糕盒提绳（物件+握力），连续两格锁定完全相同的车厢机位，仅第二格紧抿的嘴角微颤且全格留白无字。（判题抓手：盲测读者能否不靠旁白零歧义说出两种不同情绪。）
4. **对照题四（测 F3/F4 群像冷面喜剧 + 同室全彩控饱和 · 对应《链锯人》回转寿司 & Ch. 53 彩页 / Vol. 20 封面）**
   - **场景**：雨夜四人合租屋餐桌，三人围绕“锅里最后一只虾饺该归谁”激烈辩论，第四人默默夹走吃掉。
   - **A（近优错例）**：四人一字排开平视角大喊大叫，配高饱和黄墙+亮蓝桌布+粉红灯罩+大红衣服四色混战。
   - **B（修正版）**：整室压入单一低饱和暗靛灰/苔藓灰绿雨夜色板（效仿 Ch. 53 彩页与 Vol. 20 封面），仅一盏暖黄小吊灯把桌心砂锅与热气打亮成全页唯一暖色孤岛；构图用**前景砂锅与碗筷作遮挡框架**把争吵三人分层在中后景，先插一枚极扁无字静默格拍第四人眼皮都不抬地伸筷，末格冷面嚼完答一句“凉了”。

### 5.2 给 `skills/fujimoto-color/references/` 的四条增量吸收建议

1. **`sequence.md`（因果与跨页核对）**：新增硬检查项——① **感知通路必画**：角色发现隐藏信息时，必须画清视线/门缝声源/触发物件与来意道具，禁止超视距感应；② **跨页物件台账**：凡在前格/前页特写出现过的核心道具（餐具、夹子、贴纸、纸片、伤痕、家具），翻页或拉远时必须显式注明保留位置或状态变化。
2. **`direction.md`（硬接触、喜剧降温与群像分层）**：① 硬接触动作拆成“接触前贴合→蓄力打开→嵌合与末梢反应”三至四拍，重大瞬变优先锁死参考景物跨格爆开；② 喜剧转沉静用“一格暗框无字停顿→抽离人脸给空窗/空桌配画外音”做缓冲；③ 三人以上群像必须通过前景静物（餐盘、扶手、门框）与高低位纵深分层，禁止平面一字排开。
3. **`color.md`（同室连页控饱和硬约束）**：引入 Ch. 53 官方全彩内页与第二部第 14/20/24 卷实证——**同场景连续全彩页必须执行“85%–95% 单一低饱和冷/灰底色 + 5%–15% 单一暖焦点/局部色点”**，将高饱和跨色相大跳变严格限定在章节转场、梦境异变或封面级单幅。
4. **`catalog.md`（索引增量）**：本批 74 张已全部按 `v2-01` 至 `v2-04` 四个非覆盖子目录归档至作者私人原图库并完成 100% 字节校验，可直接按需挑入核心索引目录（优先收录 `fp-en-ch01-spread-axe-contact-thok.png`、`csm-en-ch29-seq01/02`、`csm-en-ch42-seq01..03`、`csm-en-ch53-p02-official-color-hallway.jpg`、`ge-en-dinner-seq01..04` + 港版 p.100 实体对照、`lb-en-page-sister-doorway-karate-setup.jpg` + `hi-yah` 伏笔回收对）。
