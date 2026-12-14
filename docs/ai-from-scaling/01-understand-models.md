# 模型怎样预测下一个字

给出“小猫吃”和“小鸟吃”。如果模型只看最后一个字，两次看到的都是“吃”。即使训练很多轮，它仍会给出相同的概率分布。

<div class="heading-alias" id="第二十五到三十五分钟-上下文与-transformer" aria-hidden="true"></div>
<div class="heading-alias" id="2-上下文与-attention" aria-hidden="true"></div>

## 1. 模型能看见什么

**上下文**是预测时可以使用的输入。本例用最后一个字或两个字，选出分数表中的一行。表中每列对应一个候选字符。分数越高，这一列被选中的机会就越大。

- 只看一个字，两次都查“吃”这一行。下一字为“鱼”的概率都是 24.9%。
- 看两个字，分别查“猫吃”和“鸟吃”。前者预测“鱼”的概率为 96.9%，后者预测“虫”的概率为 98.0%。

数据来自[字符模型实验](02-train-a-model.md)。**同一个模型换输入**，查的行可能变化。**把一字模型换成两字模型**，整张表的大小也变了。

<details class="qa">
<summary>把“小猫吃”改成“今天小猫吃”，两字模型的预测会变吗？</summary>

不会。两段输入末尾都是“猫吃”。表里查到的概率相同，但如果随机抽样，两次实际抽到的字仍可能不同。

</details>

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

训练根据预测误差调整参数，反复执行：

```text
输入片段 → 预测分数 → 概率 → 和目标比较 → 更新参数
```

<mark class="key">参数更新就是训练</mark>。核对训练样本、未参与更新的验证样本及生成文本；训练集只反映样本拟合。

[![训练更新参数，生成读取参数并追加上下文，两种循环分开理解](../../site/public/diagrams/ai-from-scaling/training-generation.svg)](../../site/public/diagrams/ai-from-scaling/training-generation.svg)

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

把要做的事写成一条结构化请求。下面这条请求希望用人数、单价、场地费与预算计算余额。

```json
{"name":"calculate_total","arguments":{"people":20,"perPerson":35,"venue":80,"budget":800}}
```

程序验证参数、执行函数、返回结果，模型再继续；模型提出调用，客户端实际执行。[Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/)

管理提议、执行与结果回传的程序称为 Harness。[工具调用课](03-build-a-harness.md)会用固定脚本提供提议，前面的字符模型只用于研究预测。

<details class="qa">
<summary>loss 下降，就代表任务一定成功吗？</summary>

不一定。loss 衡量预测误差，具体任务仍要单独验收。

</details>

<details class="qa">
<summary>补背景和训练，分别改变什么？</summary>

补背景改变本次上下文；训练更新模型参数。

</details>

<details class="qa">
<summary>谁执行保存，怎样证明保存成功？</summary>

Harness 调用工具。核对工具结果和实际文件。

</details>

在[训练实验](02-train-a-model.md)里保持输入不变，观察参数更新如何改变“鱼”的概率。
