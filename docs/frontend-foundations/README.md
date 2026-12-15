# 消息查找：扫描与索引

<span id="先回答三个问题"></span>

<div class="heading-alias" id="先回答两个问题" aria-hidden="true"></div>

## 核心问题

打开[数组与 Map 实验](../../site/src/pages/labs/lookup.astro)，把消息数量设为 10,000，分别查第一条和最后一条。

| 查找方式 | 准备 | 查第一条 | 查最后一条 |
| --- | --- | --- | --- |
| 顺序扫描 | 无 | 检查 1 条 | 检查 10,000 条 |
| 按 ID 建 Map | 遍历 10,000 条 | 1 次 `get` | 1 次 `get` |

`get` 的次数只表示调用次数。[建立索引](keys-and-maps.md)会消耗时间和内存，比较时要算上准备工作与后续查询的总成本。

<div class="heading-alias" id="分清我们在优化什么" aria-hidden="true"></div>

## 优化目标与工具

- [重复计算与数据保留](cache-cost.md)　检查缓存键、命中率和失效范围。模型里的前缀复用见 [KV Cache](../kv-cache/README.md)。
- [界面卡顿](../wasm/workers-and-memory.md)　用 Worker 转移长计算，核对消息传递与复制成本。
- [数值计算](../wasm/README.md)　用 TypedArray 组织数据，调用已有 Wasm 模块。
