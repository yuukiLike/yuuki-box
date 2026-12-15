# KV Cache 与前缀复用

## 实验一：输入变化与缓存失效

**前缀**是从开头起连续相同的部分。累计和依赖之前的输入。中间一项改变，后续即使输入相同，也要重新计算。

[前缀复用实验](01-from-frontend.md#前缀复用实验)用数组说明依赖关系。模型推理时，KV Cache 保存的是每层已计算的 Key 和 Value。

## 阅读路线

1. [消息与模型输入](00-first-request.md) → [前缀复用](01-from-frontend.md) → [Attention 与 KV Cache](02-attention-and-kv.md)
2. [DeepSeek 的命中统计](03-prefix-cache-and-yuuki.md) → [Harness 请求构造](04-deepseek-harness.md) → [Pi 用量转换](05-pi.md)

<details>
<summary>容量、计算量与观测</summary>

- [KV 内存](00-why-so-large.md)与[容量计算器](../../site/src/pages/labs/kv-memory.astro)估算存储成本。
- [两层模型](02-attention-and-kv.md#用-javascript-比较两条计算路径)对照从头计算与缓存路径，检查新算的 K/V 组数和 QK 点积。
- [知识地图](06-study-map.md)汇总实验。真实 API 的命中、费用和延迟需另测。

</details>
