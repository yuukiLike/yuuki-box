# 训练一个字符语言模型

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

初始「鱼」与其他字符并列，概率约 4.2%。终端只列前三项。

<div class="heading-alias" id="第二十五到三十五分钟-真正训练并检查结果" aria-hidden="true"></div>

## 2. 训练并核对结果

```sh
pnpm model:train-character-model --context 1
```

每轮（epoch）遍历一次训练样本。训练句用于调整分数，验证句只测效果。两组句子共享短片段，结果只反映相似输入。

| 上下文 | 120 轮训练损失 | 验证损失 |
| --- | ---: | ---: |
| 一个字 | 0.6448 | 0.6771 |
| 两个字 | 0.4839 | 0.5023 |

训练后，「吃」接「鱼」的概率升到 24.9%。一字模型仍看不到动物名。

<div class="heading-alias" id="第三十五到四十五分钟-改变上下文再生成" aria-hidden="true"></div>

## 3. 改变上下文再生成

```bash
pnpm model:train-character-model --context 2
```

「猫吃」接「鱼」的概率为 96.9%。可见范围扩大时，参数也从 576 个增加到 13,824 个。要单独观察训练轮数的作用，保持上下文长度不变。

生成时按概率抽取字符，遇边界或达到 50 字时停止。固定种子便于复现。

<details id="training-epochs">
<summary>固定上下文，比较训练轮数</summary>

```bash
pnpm model:train-character-model --context 2 --epochs 30
```

与上面的默认 120 轮对照，比较训练 loss、验证 loss 和“猫吃”后“鱼”的概率。

</details>

<div class="heading-alias" id="最后五分钟-保存模型再加载" aria-hidden="true"></div>

## 4. 保存模型再加载

```bash
AI_LAB_DIR=$(mktemp -d)
pnpm model:train-character-model --context 2 --save "$AI_LAB_DIR/model.json"
pnpm model:train-character-model --load "$AI_LAB_DIR/model.json"
```

保存内容包括词表、上下文长度与分数表。已有文件会拒绝覆盖。加载后只计算损失并生成文本。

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

[Attention 与 KV Cache](../kv-cache/README.md)
