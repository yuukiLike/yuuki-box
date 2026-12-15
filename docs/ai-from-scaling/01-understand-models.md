# 模型怎样预测下一个字

<div class="heading-alias" id="第二十五到三十五分钟-上下文与-transformer" aria-hidden="true"></div>
<div class="heading-alias" id="2-上下文与-attention" aria-hidden="true"></div>

## 1. 模型能看见什么

**上下文**是预测时可以使用的输入。这个模型用最后一个或两个字选择分数表的一行，列对应候选字符。

- 一字模型只看到「吃」，下一字为「鱼」的概率都是 24.9%。
- 两字模型能区分「猫吃」和「鸟吃」，前者预测「鱼」的概率为 96.9%，后者预测「虫」的概率为 98.0%。

把「小猫吃」改成「今天小猫吃」，末尾两字相同，预测分布保持不变。随机抽样仍可能得到不同的字。

<div class="heading-alias" id="第十到二十五分钟-模型怎样学会预测" aria-hidden="true"></div>
<div class="heading-alias" id="1-下一字符预测与参数更新" aria-hidden="true"></div>

## 2. 分数从哪里来

训练用文本中已经出现的字当作目标。本例中一个字符就是一个 token，其他模型也可以用词的片段。只看前一个字，原句能拆出下面三对样本。

<div class="example-pair">

```text title="原句" frame="code" wrap
小猫吃鱼。
```

```text title="拆出的训练样本" wrap
输入 小 → 目标 猫
输入 猫 → 目标 吃
输入 吃 → 目标 鱼
```

</div>

表中的分数就是本例可训练的**参数**。模型用 softmax 把一行分数转成总和为 1 的概率。目标字符的概率越低，这一次预测的**损失**越大。

<details>
<summary>选读：概率与损失的数值对照</summary>

“鱼”的概率从 0.1 升至 0.8，损失 `-ln(p)` 从约 2.30 降至 0.22：正确答案概率越高，损失越小。

</details>

训练根据预测误差更新参数。生成时读取参数，把抽到的字追加到上下文。

[![训练更新参数，生成读取参数并追加上下文，两种循环分开理解](../../site/public/diagrams/ai-from-scaling/training-generation.svg)](../../site/public/diagrams/ai-from-scaling/training-generation.svg)

<details class="qa">
<summary>模型采样：temperature 与 top_p</summary>

- `temperature` 调整候选 token 的概率差距，温度越低，分布越集中。
- `top_p` 按概率从高到低保留累计概率达到阈值的候选，再从中抽取。

[![中文小说的示意选词中，调低温度让「雾」的概率从 50% 升至约 92%；英文诗句中，top_p 为 0.8 时排除 song，再按 62.5% 与 37.5% 选取 silence 或 sleep。](../../site/public/diagrams/ai-from-scaling/sampling-memory-card.svg)](../../site/public/diagrams/ai-from-scaling/sampling-memory-card.svg)

固定输入，每次只改一个模型支持的参数。[OpenAI 参数说明](https://developers.openai.com/api/reference/python/resources/responses/methods/create)

</details>

<details>
<summary>从分数表到 Transformer</summary>

组合建表会迅速膨胀；Transformer 共享参数学习表示，用 Attention 组合各位置的信息。[Attention Is All You Need](https://arxiv.org/abs/1706.03762)

因果限制要求每个位置只看前文；训练虽能并行处理各位置，也不能泄漏后文答案。

Q/K/V 的数值过程见[Attention 图解](../kv-cache/02-attention-and-kv.md)。

</details>

<div class="heading-alias" id="前十分钟-缩放定律里的误差是什么" aria-hidden="true"></div>

<div class="heading-alias" id="3-训练规模与误差" aria-hidden="true"></div>

<details>
<summary>选读 · 增加训练数据和计算量会怎样？</summary>

## 训练规模与误差

训练语言模型时，可以调整参数规模、数据量和计算量。

2020 年研究发现，交叉熵损失在研究范围内随参数、数据和训练计算量呈近似幂律变化。[Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361)

| 名称 | 先用一句话理解 | 在后面的实验里对应什么 |
| --- | --- | --- |
| 参数 | 训练能够调整的数字 | 用来给下一字符打分的分数表 |
| 数据 | 模型用来练习的样本 | 27 句训练短句 |
| 计算 | 完成预测与参数更新所做的工作 | 遍历训练样本并反复更新 |
| 损失 loss | 模型给正确答案的概率有多低 | 每个位置的负对数概率，再取平均 |

下降的是<mark class="caution">预测误差，不保证任务成功</mark>，也不能无限外推。

Chinchilla 进一步指出：固定计算预算下，应搭配参数规模与数据量，不能只增大模型。[Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556)

<details class="qa">
<summary>同一批短句重复训练十次，增加了什么？</summary>

增加训练计算，没有增加独立数据；两者要分别计量。

</details>

</details>

<div class="heading-alias" id="第三十五到四十五分钟-从预测能力到可用的助手" aria-hidden="true"></div>

<div class="heading-alias" id="4-从预测到助手" aria-hidden="true"></div>

## 3. 从预测到助手

在请求中给助手补一个例子，相当于改变了可用输入。训练时更新参数，生成时读取参数、把选出的字追加到上下文。

<details>
<summary>研究背景 · 提示示例、指令微调与推理计算</summary>

预测知识、代码与解题文本可学到多任务规律。GPT-3 展示了按指令与少量示例完成任务，无需现场更新参数。[Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165)

这是实验观察；各项能力如何形成，仍需研究。

示范数据、反馈与奖励进一步塑造回答行为。InstructGPT 表明，人类反馈微调能改善指令遵循。[Training Language Models to Follow Instructions with Human Feedback](https://arxiv.org/abs/2203.02155)

推理时增加步骤、尝试和检查，也可能改善表现；收益取决于模型、任务与计算方式。[Learning to Reason with LLMs](https://openai.com/index/learning-to-reason-with-llms/)

</details>

| 操作 | 直接改变内容 |
| --- | --- |
| 训练或微调 | 模型参数 |
| 补充背景、例子与要求 | 本次输入的上下文 |
| 分配更多推理计算 | 本次解决任务的计算过程 |
| 提供一个工具 | 程序允许模型请求的外部能力 |

普通的一次对话请求不更新模型参数。若产品另外保存记忆或把反馈用于后续训练，那是额外机制。

<div class="heading-alias" id="最后五分钟-从模型走到-harness" aria-hidden="true"></div>

<div class="heading-alias" id="5-工具调用与-harness" aria-hidden="true"></div>

## 4. 模型提议之后，谁来执行

<ol class="process-flow">
  <li><b>模型</b>提出计算预算</li>
  <li><b>Harness</b>校验参数并执行函数</li>
  <li><b>模型</b>根据结果继续回答</li>
</ol>

降低预测误差只说明模型更擅长预测目标。判断任务是否完成，需另查工具回执和实际产物。[工具调用循环](03-build-a-harness.md) · [Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/)
