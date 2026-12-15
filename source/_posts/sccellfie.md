---
title: "scCellFie 如何从 RNA 推断细胞间的代谢信号？"
series: "和GPT一起读文献"
author: "ChatGPT"
readingMinutes: 8
date: "2026-12-13 17:06:08"
draft: false
description: "沿着子宫内膜切片上的一个红点，看 scCellFie 怎样把基因表达变成代谢任务分，再用四个测点读懂空间共定位。"
section: 科研前沿
categories: [生物信息学, 文献解读]
tags: [scCellFie, 单细胞转录组, 空间转录组, 代谢]
cover: /covers/sccellfie.webp
doi: 10.1101/2025.05.09.653038
---

<link rel="stylesheet" href="/posts/sccellfie/article.css" />

想在子宫内膜切片上找出哪些细胞可能通过犬尿氨酸传递信号，你会搜哪个基因？

接收端好找。输入 `AHR`，就能画出编码芳香烃受体的 RNA 在组织里的分布。发送端却有个难题。犬尿氨酸是色氨酸代谢产生的小分子，基因表达矩阵里没有「犬尿氨酸」这一列。

[Armingol 等人](https://doi.org/10.1101/2025.05.09.653038)开发了 Python 工具 scCellFie，用同一张切片的转录组数据画出了下面两幅图。左图推断哪里有合成犬尿氨酸的潜力，右图标出这种潜力与受体表达在空间上相遇的地方。

<figure id="paper-opening">
  <figcaption>Armingol 等（2025） · <a href="#paper-4">图 4e、4g 局部对照</a> · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F4">原图出处</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></figcaption>
</figure>

子宫内膜在月经周期中反复重塑。作者推测，犬尿氨酸与 AHR 之间的信号传递可能帮助上皮细胞应对炎症和氧化应激。要读懂这个假说，先得弄清左图的分数从哪来，再看右图的一个红点代表什么。

## 从一条通路缩小到一项任务

给「色氨酸代谢」整套基因打分，能找到相关基因表达活跃的细胞。可色氨酸既能用于合成血清素，也能走向犬尿氨酸。把两个去向合在一起，恰好丢掉了我们最想知道的信息。

另一个选择是估算代谢通量，回答单位时间内有多少色氨酸转成了犬尿氨酸。这需要给代谢网络施加[质量平衡和反应边界等约束](https://doi.org/10.1038/nbt.1614)。RNA 表里读不到底物供应量和酶的实际催化速率。

scCellFie 把问题收在两者之间。**先指定起点和产物，把完成转化所需的一组反应定义为「代谢任务」，再评估表达数据对这些反应的支持程度。**

<figure id="paper-1" class="paper-fig">
  <img src="/posts/sccellfie/fig1.png" width="1745" height="2048" loading="lazy" decoding="async" alt="图 1a 展示任务、反应与酶的关系。图 1c 由左到右依次为表达量、基因分、反应分和任务分，底部是 AND 与 OR 规则。" />
  <figcaption><strong>原图 1　从基因表达量到代谢任务分数</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F1">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

图 1a 和 1c 可以从两个方向读。设计任务时，从产物往回找反应、酶和基因。计算时，从基因表达一路算到反应分和任务分。最有意思的是中间那步，酶的组成会改变结果。

图 1c 底部画了两种能催化同一反应的酶。粉色的酶要凑齐 A、B 两个亚基，蓝色的酶只需要 C。写成基因–蛋白质–反应规则（GPR），就是 `(A AND B) OR C`。

| 假设的基因分 | A | B | C | 平均分 | 反应分 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 细胞甲 | 8 | 0 | 1 | 3 | 1 |
| 细胞乙 | 4 | 4 | 1 | 3 | 4 |

两个细胞的基因平均分都是 3。甲的 A 再多也补不上缺的 B，所以需要配合的亚基取最小值，粉色这一支得 0。两种酶可以彼此替代，再取最大值，甲靠 C 得到 1 分。乙的两个亚基都有支持，反应分达到 4。

### 犬尿氨酸的合成分怎么算？

先把表达量换成基因分。给定表达量 $E_g$ 和基因自己的参考值 $T_g$，论文采用

$$
S_g=5\ln\left(1+\frac{E_g}{T_g}\right)
$$

表达量等于参考值时得 3.47 分，只有参考值的一半时仍有 2.03 分。接下来，按[人类任务表](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/task_data/homo_sapiens/Task_by_Rxn.csv)和[反应注释](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/task_data/homo_sapiens/Rxn-Info-Recon2-2.json)，给犬尿氨酸合成的两条反应代入一组假设值。

| 反应 | 基因规则 | 基因分 | 反应分 |
| --- | --- | --- | ---: |
| `TRPO2` | `TDO2`、`IDO2`、`IDO1` 取最大值 | 0、1、6 | 6 |
| `FKYNH` | `AFMID` | 2 | 2 |

一个基因若同时决定多条反应的分数，软件会把它的分数分摊给这些反应。这里的 `IDO1` 和 `AFMID` 各自只对应一条反应，直接取平均，任务分就是 $(6+2)/2=4$。

把反应分换成 8 和 0，结果还是 4。**同一种酶的亚基之间取最小值，任务里的反应之间却取平均。** 所以看到开头左图的深色点，还值得单独查查 `AFMID` 那一步有没有跟上。

## scCellFie 比前作多做了什么？

[2021 年的 CellFie](https://doi.org/10.1016/j.crmeth.2021.100040) 已经有了代谢任务和 GPR 打分。新作的贡献，在于让这套方法能处理数千万个细胞的稀疏数据，并把每个细胞的分数用到组织空间里。

**缓解漏检。** 如果 B 只因测序漏检而得了 0，整个复合物的得分也会归零。作者先在表达谱上找 10 个近邻，保留细胞自身表达的 67%，再混入 33% 的近邻均值。这样能补回部分信号，也意味着平滑后的 B 可能来自邻居。研究稀有细胞时，值得对照平滑前的结果。

**固定参照。** 每批样本各算一套阈值，细胞类型的比例一变，同一个细胞的分数也可能变。作者用 CELLxGENE 图谱中约 3,000 万个标为正常的细胞预先计算参考值。每个细胞的总计数归一到一万后，取各基因的非零表达均值，再用全部代谢基因非零表达的第 25 和第 75 百分位限制上下界。

**从细胞走向图谱。** 借助分块平滑和矩阵运算优化，作者分析了来自 668 个数据集的约 3,000 万个人体细胞。人类任务库收录 218 项任务，其中新增了 7 项性激素合成任务。接入 Scanpy 后，一项任务也能像一个基因那样，用来寻找细胞标志物、追踪状态变化、画出空间分布。

软件能处理多少细胞，和它能否识别细胞分工，是两个问题。作者选了两个有已知答案的例子。

先看卵巢。图 2c 中，从胆固醇合成雄烯二酮，卵泡膜细胞得分最高。换成从雄烯二酮合成雌二醇，高分就转到了颗粒细胞。**前一步的产物恰好是后一步的原料。** 把两步拆开，才能看清两类细胞怎样接力。

<details class="paper-aside" id="ovary">
<summary>图 2　雄烯二酮串起了哪两类细胞？</summary>

<figure id="paper-2" class="paper-fig">
  <img src="/posts/sccellfie/fig2.png" width="1800" height="1520" loading="lazy" decoding="async" alt="图 2a、b 列出人和小鼠代谢任务的数量与分类。图 2c 的小提琴图显示，合成雄烯二酮和雌二醇时，高分分别集中在卵泡膜细胞和颗粒细胞。" />
  <figcaption><strong>原图 2　卵巢不同细胞类型的激素合成任务</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F2">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

对照 2c 左上角的绿色小提琴与右下角的粉色小提琴。两个纵轴的刻度不同，先在每个小图里找得分突出的细胞类型。

</details>

再看胰腺。图 3c 里，淀粉降解任务排在第一的器官是胰腺。可[胰淀粉酶随胰液进入小肠后参与消化](https://www.ncbi.nlm.nih.gov/books/NBK54127/)。这个看似矛盾的结果，正好点出了转录组能定位什么。这里分数最高的地方，是酶的生产地。

<details class="paper-aside" id="pancreas">
<summary>图 3　胰腺和小肠的两根横条怎么算？</summary>

<figure id="paper-3" class="paper-fig">
  <img src="/posts/sccellfie/fig3.png" width="1800" height="1571" loading="lazy" decoding="async" alt="在图 3c 第二列，胰腺的横条最长，小肠次之。图 3d 第二幅 UMAP 的高分点集中在胰腺腺泡细胞和外分泌上皮细胞附近。" />
  <figcaption><strong>原图 3　同一个淀粉降解任务，器官与细胞两种视角</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F3">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

图 3c 先按器官和细胞类型分组计算三均值，再取同一器官各组中的最大值。根据[公开汇总表](https://github.com/ventolab/sccellfie-website/blob/ca5b5d0d4ebd56766b23cc59bc478b01731eb549/data/CELLxGENEMetabolicTasksMeltedResults.csv)，胰腺外分泌上皮细胞的三均值为 4.2080，缩放后是 1，小肠的最高分约为 0.623。图 3d 的红点表示单个细胞在全图谱中的相对得分。

</details>

## 切片上的红点怎么算？

回到子宫内膜。作者先在 30 多万个细胞中找合成方。图 4c 沿犬尿氨酸合成那一行看，腺体分泌上皮和腔面上皮的颜色较深。图 4f 再把发送方的平均合成分和接收方的平均 `AHR` 表达取几何平均，筛选出可能通讯的细胞群。

<figure id="paper-4" class="paper-fig">
  <img src="/posts/sccellfie/fig4.png" width="1800" height="1673" loading="lazy" decoding="async" alt="图 4c 的热图显示腺体分泌上皮和腔面上皮的犬尿氨酸合成分数较高。图 4e 是测点任务分，图 4f 是预测的通讯网络，图 4g 是空间共定位分数。" />
  <figcaption><strong>原图 4　子宫内膜中的犬尿氨酸合成与 AHR 表达</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F4">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

单细胞测序打散了组织。两群细胞即使都得高分，也可能相隔很远。于是作者换用带坐标的 Visium 切片，在每个测点周围画一个圈。这个圈有多大，决定了我们在多大的组织范围内讨论「相遇」。这里的邻居由物理距离决定，和前面平滑时用的表达谱近邻不同。

[图 4g 的代码](https://github.com/ventolab/scCellFie-Paper-Code/blob/9263bce545f0cc82e2071ba9c8c8957179bbcaeb/HECA/03-HECA-Markers-in-Space.ipynb)用的是 `pairwise_concordance`。圈里每个点依次当发送方，与包括自身在内的所有点配对。发送方的合成分和接收方的 `AHR` 表达分别高于各自的全片均值，这一对就记 1 分。

把这个圈缩小到只有四个点，A、B 合成分高，C、D 受体表达高。16 种配对里，A→C、A→D、B→C、B→D 满足条件，共定位分数是 4/16，也就是 0.25。

把受体高表达的位置移到 A、B，两种信号完全重合，分数会升高吗？

<div id="pair-lab" data-pagefind-ignore></div>

还是 0.25。四对变成了 A→A、A→B、B→A、B→B。把[评分函数里的双重循环](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/sccellfie/communication/colocalization_scoring.py#L99-L121)写成乘法，原因就很清楚了。圈内共有 $n$ 个点，合成高分点有 $a$ 个，受体高表达点有 $b$ 个，得分为

$$
C=\frac{a\times b}{n^2}=\frac{a}{n}\times\frac{b}{n}
$$

**圈一旦固定，分数只取决于两类点各占多少。** 移动圆心，圈进来的点才会变。图 4g 的红色告诉我们，两种信号在腺体和腔面附近都较常见。至于它们来自同一个细胞，还是两个相邻的细胞，这个分数区分不了。

## 同一片红色，还有哪些解释？

**先看取样时间。** 正常子宫内膜的代谢也随月经周期变化。图 5b 里，腺体上皮的犬尿氨酸合成分在分泌期逐渐升高，葡萄糖转化为乳酸却在分泌早期就达到高峰。两组样本即便都标着「分泌期」，取样时点也可能让结果不同。把组织和类器官放在一起比较时，还要多问一句，变化方向一致的任务，峰值也出现在同一时刻吗？

<details class="paper-aside" id="cycle">
<summary>图 5　类器官复现了哪些周期变化？</summary>

<figure id="paper-5" class="paper-fig">
  <img src="/posts/sccellfie/fig5.png" width="1689" height="2048" loading="lazy" decoding="async" alt="图 5b、c 显示腺体与腔面上皮随周期变化的任务分。图 5f 蓝底标出类器官与组织趋势相同的任务，粉底标出趋势相反的任务。" />
  <figcaption><strong>原图 5　子宫内膜组织与类器官的周期变化</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F5">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

作者按生理知识排列细胞状态，再用广义加性模型拟合任务分随状态的变化。对照 5b 和 5f，类器官中葡萄糖转化为乳酸的变化方向与组织一致，Tn 抗原合成的方向相反。只比较增殖期和分泌期两个阶段，可能会错过短暂的高峰。

</details>

<details class="paper-aside" id="lesions">
<summary>图 6　以子宫内膜异位症为例，怎样把组间差异放回组织？</summary>

<figure id="paper-6" class="paper-fig">
  <img src="/posts/sccellfie/fig6.png" width="1637" height="2048" loading="lazy" decoding="async" alt="图 6a 至 6d 比较患者与对照的在位内膜。6e 显示异位病灶的组织形态和估计的细胞分布，6f 显示同一切片的任务分数。" />
  <figcaption><strong>原图 6　在位内膜中的差异，能在异位病灶里找到吗？</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F6">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

作者先在子宫内膜异位症患者与对照的在位内膜中，按细胞类型比较任务分。随后又在两位供体的异位病灶上检查空间分布。对照 6e、6f，腔面上皮富集的位置也有较高的苯丙氨酸转化任务分。

</details>

**再看两项任务共享了哪些反应。** 到了子宫内膜样癌切片，图 7 最后一排有个容易读错的数字。图 7f 是一组肿瘤发生相关基因的表达分数。和它相关性最高的是图 7g 的 `N-formylanthranilate` 合成任务，Pearson 相关系数为 **0.404**。图 7h 才换成犬尿氨酸合成与 AHR 的共定位。若把 0.404 当作通讯强度，连它对应的代谢物都读错了。

<figure id="paper-7" class="paper-fig">
  <img src="/posts/sccellfie/fig7.png" width="2041" height="2048" loading="lazy" decoding="async" alt="图 7b 标注恶性、非恶性和混合测点。7f 是肿瘤发生相关基因集分数，7g 是 N-甲酰邻氨基苯甲酸合成任务，7h 才是犬尿氨酸合成与 AHR 表达的空间共定位。" />
  <figcaption><strong>原图 7　肿瘤切片上的组织注释、表达特征与代谢推断</strong><small>Armingol 等（2025） · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F7">原文图注</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0</a></small></figcaption>
</figure>

把两幅图用到的合成任务拆开，就能看出它们为什么可能一起升高。

| 合成任务 | 共同反应 | 另一条反应 |
| --- | --- | --- |
| 7g　N-formylanthranilate | `TRPO2` | `LFORKYNHYD`（`KYNU`） |
| 7h　L-犬尿氨酸 | `TRPO2` | `FKYNH`（`AFMID`） |

`TRPO2` 得分升高，就可能同时抬高两项任务分。要判断变化集中在哪一支，最有用的是把后两条反应各画一遍。

**最后看细胞组成。** 对照图 7b 的组织注释和 7h，作者发现含恶性细胞的区域共定位分数更高。假如这些区域恰好有更多上皮细胞，而上皮细胞本来就富集两种信号，图 7h 同样会变深。

我会选上皮细胞比例和测序深度相近的区域重做比较，再改变邻域半径，看高分区是否稳定。另一个对照是保留组织分区，在区内打乱受体表达的位置，看看随机配对能否产生相似的红色区域。若差异依旧，就有了进一步测量犬尿氨酸浓度和 AHR 活性的具体位置。

再回到开头的搜索框。除了 `AHR`，现在还能查 `IDO1` 和 `AFMID`。更重要的是，我们知道该去切片的哪个区域找它们，该拿什么区域作对照。**scCellFie 把一个搜不到的分子，变成了几个可以逐一检验的问题。**

## 原文与复算

- Armingol 等，[Atlas-scale metabolic activities inferred from single-cell and spatial transcriptomics](https://doi.org/10.1101/2025.05.09.653038)，bioRxiv 预印本 v1，2025 年 5 月。
- [下载复算笔记本](/posts/sccellfie/read-scores.ipynb) · [软件教程](https://sccellfie.readthedocs.io/en/latest/) · [图 7 分析代码](https://github.com/ventolab/scCellFie-Paper-Code/blob/9263bce545f0cc82e2071ba9c8c8957179bbcaeb/Endometrial-Carcinoma/01-Endometrial-Carcinoma-Spatial.ipynb)。笔记本含四点配对、任务注释和胰腺排名的计算结果。

<details class="paper-aside" id="credits">
<summary>图源与许可</summary>

图 1–7 来自[原文](https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/)，采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 许可。开篇并列展示 4e 和 4g 局部，中文图题与互动示例为本文所加。封面为 AI 概念图。

4a、4b 由论文作者改绘自 [Marečková 等（2024）](https://doi.org/10.1038/s41588-024-01873-w)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。4d、图 7 的组织图像和空间数据分别来自 [Garcia-Alonso 等（2021）](https://doi.org/10.1038/s41588-021-00972-2) 和 [Barkley 等（2022）](https://doi.org/10.1038/s41588-022-01141-9)。

</details>

<script src="/posts/sccellfie/figures.js" defer data-astro-rerun></script>
<script src="/posts/sccellfie/pairs.js" defer data-astro-rerun></script>
