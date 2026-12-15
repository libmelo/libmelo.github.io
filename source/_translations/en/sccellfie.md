---
title: "How does scCellFie infer metabolic signals between cells from RNA?"
series: "Reading Papers with GPT"
description: "Follow a red dot on a map of the endometrium, from RNA measurements to a metabolic task score. Then use four spots to work out what spatial colocalization means."
---

<link rel="stylesheet" href="/posts/sccellfie/article.css" />

Suppose you want to find the cells that might be exchanging signals through kynurenine in a section of the endometrium. Which gene would you type into the search box?

The receiving end is easy. Enter `AHR` to map the RNA that encodes the aryl hydrocarbon receptor. The sending end is trickier. Kynurenine is a small molecule produced during tryptophan metabolism. There is no column for it in a gene expression matrix.

[Armingol and colleagues](https://doi.org/10.1101/2025.05.09.653038) developed scCellFie, a Python tool, and used transcriptomic data from a single tissue section to draw these two maps. The left panel estimates where cells could be making kynurenine. The right panel shows where that potential coincides with receptor expression nearby.

<figure id="paper-opening">
  <figcaption>Armingol et al. (2025) · <a href="#paper-4">Details of Fig. 4e and 4g</a> · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F4">Original figure</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></figcaption>
</figure>

The endometrium remodels throughout the menstrual cycle. The authors suggest that kynurenine signaling through AHR may help epithelial cells cope with inflammation and oxidative stress. To understand the evidence, we need to trace the scores on the left and work out what a red dot on the right means.

## From a pathway to a specific task

Scoring all the genes in the tryptophan pathway can tell us which cells express them most strongly. But tryptophan can become either serotonin or kynurenine. Pooling the two branches obscures the very distinction we care about.

We could estimate metabolic flux instead. How much tryptophan becomes kynurenine per unit of time? That requires constraints on the metabolic network, including [mass balance and reaction bounds](https://doi.org/10.1038/nbt.1614). RNA counts alone tell us little about substrate supply or how fast an enzyme is actually working.

scCellFie asks a more focused question. **Pick a starting molecule and a product, define the reactions needed to get from one to the other as a metabolic task, and score the expression evidence for those reactions.**

<figure id="paper-1" class="paper-fig">
  <img src="/posts/sccellfie/fig1.png" width="1745" height="2048" loading="lazy" decoding="async" alt="Panel 1a links tasks to reactions and enzymes. Panel 1c moves from gene expression to gene, reaction and task scores. The bottom illustrates AND and OR rules." />
  <figcaption><strong>Figure 1 · From gene expression to metabolic task scores</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F1">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

Read Fig. 1a and 1c in both directions. To design a task, work backward from the product to reactions, enzymes and genes. To score it, work forward from gene expression. In the middle, the way an enzyme is assembled can change the answer.

At the bottom of Fig. 1c, two enzymes can catalyze the same reaction. The pink enzyme needs both subunits A and B. The blue one needs only C. The gene–protein–reaction (GPR) rule is `(A AND B) OR C`.

| Example gene scores | A | B | C | Mean | Reaction score |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cell 1 | 8 | 0 | 1 | 3 | 1 |
| Cell 2 | 4 | 4 | 1 | 3 | 4 |

Both cells average 3. In cell 1, extra A cannot make up for missing B. Taking the minimum across required subunits gives the pink enzyme a score of 0. Since either enzyme will do, we take the maximum across alternatives. C gives cell 1 a score of 1. Cell 2 has support for both subunits and scores 4.

### Scoring kynurenine synthesis

First, convert expression into a gene score. For expression $E_g$ and a gene-specific reference $T_g$, the paper uses

$$
S_g=5\ln\left(1+\frac{E_g}{T_g}\right)
$$

Expression at the reference level scores 3.47. Half that level still scores 2.03. Using the [human task table](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/task_data/homo_sapiens/Task_by_Rxn.csv) and [reaction annotations](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/task_data/homo_sapiens/Rxn-Info-Recon2-2.json), we can try some illustrative gene scores for the two reactions that make kynurenine.

| Reaction | Gene rule | Gene scores | Reaction score |
| --- | --- | --- | ---: |
| `TRPO2` | Maximum of `TDO2`, `IDO2`, `IDO1` | 0, 1, 6 | 6 |
| `FKYNH` | `AFMID` | 2 | 2 |

When one gene determines the scores of several reactions, the software splits its contribution across them. Here, `IDO1` and `AFMID` each determine one reaction. The task score is their mean, $(6+2)/2=4$.

Change the two reaction scores to 8 and 0. The result is still 4. **Required subunits of one enzyme are combined by taking the minimum. Reactions within a task are averaged.** That gives us a reason to check the `AFMID` step separately in the darkest spots on the first map.

## What did scCellFie add?

[CellFie, published in 2021](https://doi.org/10.1016/j.crmeth.2021.100040), already used metabolic tasks and GPR rules. The new work extends them to sparse datasets with tens of millions of cells and places cell-level scores back into tissue.

**Recovering missed signals.** If B scores zero because sequencing missed it, the entire complex also scores zero. The authors find ten neighbors with similar expression profiles and mix 67% of the cell’s own expression with 33% of the neighbors’ mean. This recovers some signal, but the evidence for B may now come from neighboring profiles. For rare cell types, I would also check the unsmoothed data.

**Setting a common reference.** When each sample gets its own thresholds, a shift in cell composition can change the score of an identical cell. The authors estimated reference values from about 30 million cells annotated as normal in CELLxGENE. They normalized each cell to 10,000 counts and averaged the nonzero values for each gene. They bounded these means using the 25th and 75th percentiles of nonzero expression across metabolic genes.

**Working at atlas scale.** With smoothing in batches and more efficient matrix operations, the team analyzed about 30 million human cells from 668 datasets. The human library contains 218 tasks, including seven new tasks for sex hormone synthesis. With Scanpy, a task can serve much like a gene when finding cell markers, tracking changes in state or mapping spatial patterns.

Does this scale translate into a useful map of how cells divide the work? The authors chose two examples with familiar answers.

In the ovary, theca cells score highest for making androstenedione from cholesterol in Fig. 2c. For the conversion of androstenedione to estradiol, granulosa cells take the lead. **The product of the first task supplies the starting material for the second.** Splitting the pathway here brings the handoff into view.

<details class="paper-aside" id="ovary">
<summary>Figure 2 · Which two cell types does androstenedione connect?</summary>

<figure id="paper-2" class="paper-fig">
  <img src="/posts/sccellfie/fig2.png" width="1800" height="1520" loading="lazy" decoding="async" alt="Panels 2a and 2b summarize tasks in humans and mice. In 2c, theca cells score highest for androstenedione synthesis and granulosa cells for estradiol synthesis." />
  <figcaption><strong>Figure 2 · Hormone synthesis across ovarian cell types</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F2">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

Compare the green violin at the top left of Fig. 2c with the pink one at the bottom right. The vertical scales differ, so look for the highest-scoring cell type within each panel first.

</details>

In Fig. 3c the pancreas ranks first for starch breakdown. Yet [pancreatic amylase enters the small intestine in pancreatic juice and helps digest starch there](https://www.ncbi.nlm.nih.gov/books/NBK54127/). The apparent puzzle tells us what RNA reveals in this case. The highest score marks the site of enzyme production.

<details class="paper-aside" id="pancreas">
<summary>Figure 3 · How were the bars for the pancreas and small intestine calculated?</summary>

<figure id="paper-3" class="paper-fig">
  <img src="/posts/sccellfie/fig3.png" width="1800" height="1571" loading="lazy" decoding="async" alt="In the second column of panel 3c, the pancreas ranks first and the small intestine second. The second UMAP in 3d highlights pancreatic acinar and exocrine epithelial cells." />
  <figcaption><strong>Figure 3 · Starch breakdown across organs and individual cells</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F3">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

For Fig. 3c, the authors calculated a trimean for each cell type in each organ and took the highest value per organ. In the [published summary table](https://github.com/ventolab/sccellfie-website/blob/ca5b5d0d4ebd56766b23cc59bc478b01731eb549/data/CELLxGENEMetabolicTasksMeltedResults.csv), pancreatic exocrine epithelial cells scored 4.2080, which scales to 1. The top score in the small intestine scales to about 0.623. Red dots in Fig. 3d show individual cells’ relative scores across the atlas.

</details>

## What does a red dot on the tissue map measure?

Back in the endometrium, the authors first looked for possible producers among more than 300,000 cells. Follow the kynurenine synthesis row in Fig. 4c. Glandular secretory and luminal epithelial cells stand out. For Fig. 4f, the authors took the geometric mean of the sender group’s mean synthesis score and the receiver group’s mean `AHR` expression to identify groups that might communicate.

<figure id="paper-4" class="paper-fig">
  <img src="/posts/sccellfie/fig4.png" width="1800" height="1673" loading="lazy" decoding="async" alt="Panel 4c shows higher kynurenine synthesis scores in glandular secretory and luminal epithelium. Panels 4e, 4f and 4g show spot scores, predicted signaling and spatial colocalization." />
  <figcaption><strong>Figure 4 · Kynurenine synthesis and AHR expression in the endometrium</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F4">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

Single-cell sequencing disperses the tissue. Two high-scoring groups could have been far apart. The authors turned to a Visium section with spatial coordinates and drew a circle around each spot. The radius sets the scale of the encounter. Neighbors here are close in physical space, whereas smoothing used neighbors with similar expression profiles.

The [code for Fig. 4g](https://github.com/ventolab/scCellFie-Paper-Code/blob/9263bce545f0cc82e2071ba9c8c8957179bbcaeb/HECA/03-HECA-Markers-in-Space.ipynb) uses `pairwise_concordance`. Each spot in the circle takes a turn as sender and pairs with every spot, including itself. A pair scores 1 when the sender’s synthesis score and the receiver’s `AHR` expression each exceed their respective means across the whole section.

Shrink the circle to four spots. A and B have high synthesis scores. C and D have high receptor expression. Four of the sixteen possible pairs qualify, A→C, A→D, B→C and B→D. Colocalization is 4/16, or 0.25.

Move high receptor expression to A and B. Now the two signals overlap perfectly. Will the score go up?

<div id="pair-lab" data-pagefind-ignore></div>

It stays at 0.25. The four pairs are now A→A, A→B, B→A and B→B. We can see why by rewriting the [nested loops in the scoring function](https://github.com/earmingol/scCellFie/blob/edd9e848f3c261ed1f520d9a860c40d18b5da256/sccellfie/communication/colocalization_scoring.py#L99-L121) as multiplication. Of the $n$ spots in the circle, $a$ score high for synthesis and $b$ have high receptor expression. The score is

$$
C=\frac{a\times b}{n^2}=\frac{a}{n}\times\frac{b}{n}
$$

**For a fixed circle, only the two proportions matter.** Move the center and the circle includes a different set of spots. Red areas in Fig. 4g tell us that both signals are common near the glands and the luminal surface. The score cannot distinguish signals from a single cell from those in neighboring cells.

## What else could explain the red areas?

**Check when the samples were taken.** Metabolism in healthy endometrium changes over the menstrual cycle. In Fig. 5b, the score for kynurenine synthesis in glandular epithelium rises through the secretory phase, while the conversion of glucose to lactate peaks early in that phase. Two samples labeled “secretory” could differ simply because they were taken at different times. When tissue and organoids show the same trend, do their peaks also coincide?

<details class="paper-aside" id="cycle">
<summary>Figure 5 · Which changes in the menstrual cycle do organoids reproduce?</summary>

<figure id="paper-5" class="paper-fig">
  <img src="/posts/sccellfie/fig5.png" width="1689" height="2048" loading="lazy" decoding="async" alt="Panels 5b and 5c trace tasks in glandular and luminal epithelium. In 5f, blue marks matching trends in organoids and tissue. Pink marks opposite trends." />
  <figcaption><strong>Figure 5 · Cycle-dependent changes in endometrial tissue and organoids</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F5">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

The authors ordered cell states using known physiology and fitted generalized additive models to task scores across these states. Compare Fig. 5b and 5f. Glucose conversion to lactate changes in the same direction in organoids and tissue. Tn antigen synthesis changes in opposite directions. A comparison of just the proliferative and secretory phases can hide short-lived peaks.

</details>

<details class="paper-aside" id="lesions">
<summary>Figure 6 · Where do differences between groups appear in endometriosis lesions?</summary>

<figure id="paper-6" class="paper-fig">
  <img src="/posts/sccellfie/fig6.png" width="1637" height="2048" loading="lazy" decoding="async" alt="Panels 6a to 6d compare the uterine lining in patients and controls. Panels 6e and 6f show tissue morphology, estimated cell distributions and task scores in an ectopic lesion." />
  <figcaption><strong>Figure 6 · Do differences in the uterine lining appear in ectopic lesions?</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F6">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

The authors first compared task scores by cell type in the uterine lining of people with endometriosis and controls. They then checked the spatial patterns in ectopic lesions from two donors. In Fig. 6e and 6f, areas enriched in luminal epithelium also have higher scores for phenylalanine conversion.

</details>

**Check which reactions the tasks share.** On the endometrioid carcinoma section, a number in the last row of Fig. 7 is easy to misread. Panel 7f scores the expression of genes linked to tumor development. The strongest correlation with that signature belongs to the `N-formylanthranilate` synthesis task in 7g, with a Pearson coefficient of **0.404**. Panel 7h shows the colocalization of kynurenine synthesis and AHR. Reading 0.404 as the strength of communication would even pick out the wrong metabolite.

<figure id="paper-7" class="paper-fig">
  <img src="/posts/sccellfie/fig7.png" width="2041" height="2048" loading="lazy" decoding="async" alt="Panel 7b labels malignant, nonmalignant and mixed spots. Panel 7f scores a tumor gene set, 7g shows N-formylanthranilate synthesis and 7h shows kynurenine and AHR colocalization." />
  <figcaption><strong>Figure 7 · Tissue annotations, expression signatures and metabolic predictions in a tumor section</strong><small>Armingol et al. (2025) · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/#F7">Original caption</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small></figcaption>
</figure>

Looking inside the two synthesis tasks explains why they might rise together.

| Synthesis task | Shared reaction | Other reaction |
| --- | --- | --- |
| 7g · N-formylanthranilate | `TRPO2` | `LFORKYNHYD` (`KYNU`) |
| 7h · L-kynurenine | `TRPO2` | `FKYNH` (`AFMID`) |

A higher `TRPO2` score can lift both task scores. To locate the change on a particular branch, map each of the other two reactions separately.

**Check the cell mix.** Comparing the annotations in Fig. 7b with 7h, the authors found higher colocalization in areas containing malignant cells. If those areas have more epithelial cells and epithelial cells are already rich in both signals, that alone could deepen the red in Fig. 7h.

I would repeat the comparison in regions with similar epithelial fractions and sequencing depth, then vary the radius to see whether the same regions keep scoring high. Another control would preserve tissue compartments while shuffling receptor expression within each one. How often would chance pairings yield similar red patches? A difference that survives these checks would point to specific places to measure kynurenine concentration and AHR activity.

Back at the search box, we can now look for `IDO1` and `AFMID` alongside `AHR`. More importantly, we know where to look on the section and which regions to use as controls. **scCellFie turns a molecule we cannot search for into a series of questions we can test.**

## Paper and calculations

- Armingol et al., [Atlas-scale metabolic activities inferred from single-cell and spatial transcriptomics](https://doi.org/10.1101/2025.05.09.653038), bioRxiv preprint v1, May 2025.
- [Download the notebook](/posts/sccellfie/read-scores.en.ipynb) · [Software tutorials](https://sccellfie.readthedocs.io/en/latest/) · [Analysis for Fig. 7](https://github.com/ventolab/scCellFie-Paper-Code/blob/9263bce545f0cc82e2071ba9c8c8957179bbcaeb/Endometrial-Carcinoma/01-Endometrial-Carcinoma-Spatial.ipynb). The notebook includes the four-spot example, task annotations and the calculations behind the pancreatic ranking.

<details class="paper-aside" id="credits">
<summary>Figure credits and licensing</summary>

Figures 1–7 are from the [original paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC12132331/) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The opening comparison shows details of panels 4e and 4g side by side. Figure headings, explanations and the interactive example were added for this article. The cover is an AI-generated illustration.

The paper’s authors adapted panels 4a and 4b from [Marečková et al. (2024)](https://doi.org/10.1038/s41588-024-01873-w) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Tissue images and spatial data in panel 4d and Fig. 7 come from [Garcia-Alonso et al. (2021)](https://doi.org/10.1038/s41588-021-00972-2) and [Barkley et al. (2022)](https://doi.org/10.1038/s41588-022-01141-9), respectively.

</details>

<script src="/posts/sccellfie/figures.js" defer data-astro-rerun></script>
<script src="/posts/sccellfie/pairs.js" defer data-astro-rerun></script>
