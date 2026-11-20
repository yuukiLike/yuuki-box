# OpenAI API：额度、图片与语音

Pro / Business 的 API 赠额可用于文字、图片和语音：<mark class="key">先领取到 API 组织，再用该组织的项目 Key</mark>。其他活动按各自条款判断。[官方范围](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

核对：**2026-10-31**。`$40` 是费用抵扣额，调用量取决于模型与实际用量。

<div class="heading-alias" id="官方入口领取后先试一次" aria-hidden="true"></div>

## 官方入口与首次调用

| 操作 | 官方入口 |
| --- | --- |
| 登录 API 平台 | [OpenAI Platform](https://platform.openai.com/) |
| 领取订阅赠额、查看余额 | [Billing](https://platform.openai.com/settings/organization/billing/) |
| 在网页里试文字与看图请求 | [Responses Playground](https://platform.openai.com/chat/) |
| 查看模型与调用方式 | [模型目录](https://developers.openai.com/api/docs/models/all)、[API 入门](https://developers.openai.com/api/docs/quickstart) |

1. 用订阅对应的邮箱登录 API 平台，选择有所有权的 API 组织。
2. 在 Billing 找到 API credits 福利，选择符合资格的订阅或 Business 工作区，确认关联。
3. 核对余额与到期时间，在该组织试一次 Playground；应用使用该组织的项目 Key。

资格、模型权限与速率限制以所选组织为准。[领取说明](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

<div class="heading-alias" id="本期没用完下期还有吗" aria-hidden="true"></div>

## 赠额有效期与续发

月度赠额在账单周期结束时失效、不结转；首次激活后，福利与订阅资格仍有效时随续费自动发放，无需重领。[到期与续发](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

| 情况 | 怎么理解 |
| --- | --- |
| 月底还有余额 | 看账单周期截止时间，不直接按自然月月底判断 |
| 首次显示 `$40` | 首次赠额按本期剩余时间折算，不能据此认定以后每期都是 `$40` |
| 取消订阅 | 后续赠额停止；已发放额度仍可用到其到期时间 |
| Business 年付 | 按年预付的工作区一次获得全年赠额，在年度账单周期结束时到期 |

后台显示 11 月 12 日到期，就按该日期使用，不按自然月末推算。[赠额规则](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)。

<details class="qa">
<summary>哪些账号可以领取？为什么有订阅却看不到入口？</summary>

付费 Pro / Business 须生效至少 7 天；领取人拥有订阅或工作区及 API 组织，并用同一邮箱关联。试用、赠送订阅不符合资格，以领取页为准。[资格条件](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

</details>

<div class="heading-alias" id="可以调用哪些模型" aria-hidden="true"></div>

## 可用模型与接口

分类、选型与停用计划见[模型附录](../appendix/openai-api-models.md)。

图片、TTS、转写与实时语音可使用同一笔赠额，费用随模型和用量变化。[覆盖范围](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

| 用途 | 模型示例 | 调用入口 |
| --- | --- | --- |
| 聊天、写代码、理解图片 | `gpt-6-astra`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-luna` | Responses API |
| 生成或修改图片 | `gpt-image-2.5-sunburst`、`gpt-image-2.5-flare` | Images API，或 Responses 的图片生成工具 |
| 文字转语音（TTS） | `gpt-realtime-2.1-mini` | Realtime API |
| 录音转文字 | `gpt-transcribe` | 音频转写 API |
| 实时语音对话 | `gpt-live-1`、`gpt-realtime-2.1` | 分别使用 GPT-Live 与 Realtime API |

查[模型目录](https://developers.openai.com/api/docs/models/all)、[TTS 接入](https://developers.openai.com/api/docs/guides/text-to-speech)和[定价](https://developers.openai.com/api/docs/pricing)；可用模型取决于组织权限。

精细编辑选 Sunburst，快速出图选 Flare；两者均可生成、编辑图片。[图片指南](https://developers.openai.com/api/docs/guides/image-generation)

<details class="qa">
<summary>教程里的 tts-1、tts-1-hd、gpt-4o-mini-tts 还能用吗？</summary>

核对时 `/v1/audio/speech` 仍可用，但三款模型已弃用，计划 **2027-01-06 停用**。新项目采用 `gpt-realtime-2.1-mini` 与 Realtime API。

迁移需改接口流程：`gpt-realtime-2.1-mini` 不支持 `/v1/audio/speech`。[迁移说明](https://developers.openai.com/api/docs/guides/text-to-speech)

</details>

<div class="heading-alias" id="使用时确认三件事" aria-hidden="true"></div>

## 费用核对

- **组织：** 仅抵扣关联组织的 API，用其项目 Key。
- **Codex：** <mark class="caution">不支持 API Key 调用 Codex</mark>，也不增加 ChatGPT / 登录态 Codex 限额。
- **用完后：** 先赠额、后购买余额；无余额返回 `429 / credit_balance_exhausted`。[计费说明](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)

<div class="heading-alias" id="community-ideas" aria-hidden="true"></div>
<div class="heading-alias" id="社区里的六个妙用" aria-hidden="true"></div>
<div class="heading-alias" id="六类社区案例" aria-hidden="true"></div>
<div class="heading-alias" id="接着试什么" aria-hidden="true"></div>

## 实验入口

语音、图片、配乐方案和社区案例统一见[多模态实验](openai-api-projects.md)。

本页只核对资料，未付费调用；金额、到期与权限以后台为准。
