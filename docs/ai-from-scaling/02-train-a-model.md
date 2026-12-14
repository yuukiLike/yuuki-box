# 训练一个字符语言模型

[上一课](01-understand-models.md)看到“猫吃”和“鸟吃”能选中不同的分数行。这一课先固定行数，只增加训练轮数。再换一张更大的表，检查模型能学到什么。

使用 Node.js ≥22.22 和 pnpm 11.14，在仓库根目录运行。[实验源码](labs/tiny-model.mjs)

<div class="heading-alias" id="前五分钟-先看训练之前" aria-hidden="true"></div>

## 1. 观察未训练输出

<div class="example-pair">

```bash title="运行命令" frame="code" wrap
pnpm model:train-character-model --epochs 0
```

```text title="未训练的基线" wrap
epoch 0: train=3.1781, validation=3.1781
```

</div>

词表有 24 项，含一个边界标记。27 句用于训练，另留 9 句验证。初始分数均为 0，字符概率为 `1/24`，训练与验证 loss 均约 `ln(24) = 3.1781`。

此时生成可能立刻停止，也可能输出杂乱字符。

记录“鱼”的初始概率，约 4.2%。此时 24 项并列，终端只显示排在前面的 3 项。

<div class="heading-alias" id="第二十五到三十五分钟-真正训练并检查结果" aria-hidden="true"></div>

## 2. 训练并核对结果

执行默认的 120 个 epoch（每轮遍历训练样本）：

```bash
pnpm model:train-character-model --context 1
```

每 30 轮核对一次损失。训练句用于更新分数，验证句用来检查这些分数在别的句子上是否也有用。两组句子共享短片段，这里只能检查相似的输入。

先核对第一行。第二行留到下一个实验。

| 配置 | 初始训练 loss | 第 120 个 epoch 训练 loss | 第 120 个 epoch 验证 loss |
| --- | --- | --- | --- |
| 看前一个字 | 3.1781 | 0.6448 | 0.6771 |
| 看前两个字 | 3.1781 | 0.4839 | 0.5023 |

“吃”后面是“鱼”的概率从 4.2% 升到 24.9%。训练损失已经很低，为什么仍会生成“小狗吃鱼”？

<details class="qa">
<summary>对照三个输入，找出模型缺少的信息</summary>

模型只看“吃”，所以猫、鸟、狗都可能接“鱼”。再训练 120 轮也无法从这一行判断前面是哪种动物。可以改变模型能看到的范围，再检验这个解释。

</details>

<div class="heading-alias" id="第三十五到四十五分钟-改变上下文再生成" aria-hidden="true"></div>

## 3. 改变上下文再生成

```bash
pnpm model:train-character-model --context 2
```

现在三种上下文对应不同分数行。固定配置下，“猫吃”后“鱼”约占 96.9%，“鸟吃”后“虫”约占 98.0%；先核对终端概率，再读生成文本。

生成时先取上下文，算出概率，再抽一个字符并追加到历史。遇边界结束，最多生成 50 字。<mark class="key">生成不调用训练</mark>。

固定种子便于对照，仍可能抽中低概率错误字符。

上下文从一字扩到两字时，参数从 576 个增加到 13,824 个。两个模型的损失差异同时受到可见范围和参数量影响。要单独观察训练轮数的作用，保持模型结构和数据不变。

<details id="training-epochs">
<summary>固定上下文，比较训练轮数</summary>

```bash
pnpm model:train-character-model --context 2 --epochs 30
```

与上面的默认 120 轮对照，比较训练 loss、验证 loss 和“猫吃”后“鱼”的概率。

</details>

<div class="heading-alias" id="最后五分钟-保存模型再加载" aria-hidden="true"></div>

## 4. 保存模型再加载

创建一个临时目录，在同一终端继续```bash
AI_LAB_DIR=$(mktemp -d)
pnpm model:train-character-model --context 2 --save "$AI_LAB_DIR/model.json"
pnpm model:train-character-model --load "$AI_LAB_DIR/model.json"
```

第二条训练并保存词表、上下文长度和分数表；第三条加载后只报告 loss、生成文本。已有文件拒绝覆盖。

打开 JSON 指出参数，再在源码中找到语料。参数支持生成，不能按原句检索训练资料。

<details>
<summary>选读：样本构造与参数更新</summary>

跟改参考实现，或新建 `tiny-model.mjs`。按 `createCorpus → createExamples → softmax → trainStep → generate` 读写，其余先复用。

<div class="heading-alias" id="第五到十五分钟-把文本变成样本" aria-hidden="true"></div>

## 5. 把文本变成样本

`createCorpus()` 用动物、动作与前缀生成 36 句教学文本，按完整句子分成训练 27 句、验证 9 句；验证句不更新参数。

两组共享短片段，<mark class="caution">验证仅覆盖相似分布</mark>。

`encode()` 将字符编号，0 表示边界：句首补齐上下文，句末预测边界，让模型学会结束。

先写样本构造，再对照实现：

```js
export function createExamples(model, sentences) {
  return sentences.flatMap((sentence) => {
    const history = [];
    return [...encode(model, sentence), 0].map((target) => {
      const example = { row: contextRow(model, history), target };
      history.push(target);
      return example;
    });
  });
}
```

先构造输入，再加入当前答案；顺序反过来会泄漏答案。

`contextRow()` 用最近一或两字选择 `weights[row]`，行内是候选字符分数；参数量分别为 `24² = 576` 和 `24³ = 13824`。

这个模型用 one-hot 上下文选分数行，再接 softmax。

<div class="heading-alias" id="第十五到二十五分钟-从分数走到学习" aria-hidden="true"></div>

## 6. 从分数走到学习

先写 softmax：减去最大值可防指数溢出，不改变概率比例。

```js
export function softmax(scores) {
  const maximum = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - maximum));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}
```

再写一次参数更新：

```js
export function trainStep(model, { row, target }, rate) {
  const probabilities = softmax(model.weights[row]);
  for (let id = 0; id < probabilities.length; id += 1) {
    const gradient = probabilities[id] - Number(id === target);
    model.weights[row][id] -= rate * gradient;
  }
}
```

<details class="qa">
<summary>为什么这样更新分数？rate 和 epoch 是什么？</summary>

正确答案概率为 0.1 时，梯度为 `0.1 - 1 = -0.9`。减去它会提高正确答案分数，其他候选分数则降低。

`rate` 控制调整幅度；一个 epoch 遍历训练样本，本例固定顺序更新 207 次。

</details>

</details>

<details class="qa">
<summary>把“猫吃”改成“狗吃”，分数表里的参数变了吗？</summary>

加载同一份模型后，改变输入只会选中另一行。要改变参数，需要运行更新步骤。可以在源码里对照 `generate()` 与 `trainStep()`。

</details>

推理机制可选读 [Attention 与 KV Cache](../kv-cache/README.md)；沿[四小时路线](README.md)联读，则进入 [Agent 入门：搭建 Harness](03-build-a-harness.md)。
