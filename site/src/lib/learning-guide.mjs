// 每页展示一个具体操作和可观察的验收条件。
/** @type {Record<string, [string, string, string?]>} */
export const learningSteps = {
  'rag/01-freshness': ['打开合并章节的政策更新步骤。', '同一问题可以核对旧版 14 天与新版 7 天。'],
  'rag': ['运行检索，核对虚构导出政策的片段。', '能在 `policy.txt#1` 找到 14 天、版本和日期。', '1. 检索本地资料'],
  'guide': ['从一组字符预测入手，再沿同一条路线查看工具调用。', '能分别指出模型的预测和程序实际执行的操作。', '学习路线'],
  'ai-from-scaling': ['打开第一课，比较「小猫吃」和「小鸟吃」的下一字概率。', '能解释只看「吃」时，两组预测为什么相同。', '四小时跨专题路线'],
  'ai-from-scaling/00-codex-mcp': ['在一个会话保存记录，在新会话取回。', '`found=true`，原文里的「下一步」保持一致。', '保存与取回'],
  'ai-from-scaling/00-minimal-mcp': ['运行示例，观察服务重启前后的两次调用。', '同一份 Markdown 在新进程中读回。', '运行与结果'],
  'ai-from-scaling/01-understand-models': ['先比较三行概率，再切换到「看前两个字」。', '能解释三个输入为什么从共用一行分数变成各用一行。', '1. 模型能看见什么'],
  'ai-from-scaling/02-train-a-model': ['把滑块从第 0 轮拖到第 120 轮，对照损失和“鱼”的概率。', '能用命令复现第 120 轮，并区分训练和验证的用途。', '1. 观察未训练输出'],
  'ai-from-scaling/03-build-a-harness': ['运行离线脚本，找到计算和保存的两条回执。', '能用回执解释为什么余额是 20 元，摘要却没保存。', '沿着一次任务看循环'],
  'ai-from-scaling/04-experiments': ['切换到「参数损坏」，比较工具回执和最终状态。', '能指出两次 `answered` 分别完成了哪些工作。', '1. 比较两次回答'],
  'ai-from-scaling/05-blender-mcp': ['运行托盘示例，找到本次生成的文件。', '检查结果为 `80 × 50 × 12 mm`，产物有 `.blend`、PNG 和 STL。', '1. 运行：找到真正生成的文件'],
  'ai-from-scaling/06-github-lab-mcp': ['打开生成的 `report.md`，找三次检查。', '同一断言在基线失败，在候选和官方参考通过。', '1. 运行：先取得一份真实报告'],
  'ai-from-scaling/07-weatherkit-mcp': ['核对 Apple 配置，再查询配置里的一个地点。', '`source.mode=live`，能分别找到天气与获取时间。', '准备 Apple 配置'],
  'ai-from-scaling/07-music-space-mcp': ['打开排练台，定位第八小节并独听第二声部。', '`set_transport` 的回执、听到的声部和亮键对应。', '打开第一场实验'],
  'ai-from-scaling/08-music-photo-mcp': ['把音箱间距改为 8，切换到俯视机位。', '画面变化与 `update_scene` 的回执一致，并能打开导出的 PNG。', '打开剧场'],
  'ai-from-scaling/extra-mcp-typescript': ["追踪 `next: '   '` 从调用到校验的路径。", 'TypeScript 接受字符串，服务端去空白后拒绝空值。', 'Zod 与运行时校验'],
  'ai-from-scaling/extra-tool-use-story': ['用一次读文件请求区分动作、发现和执行。', '能解释 function calling、MCP 和 Harness 各负责哪一步。', '先记住五个零件'],
  'agent-engineering': ['从离线 Harness 跑通预算示例。', '终端能区分模型请求、工具结果和最终回答。', '入门：工具调用与模型接入'],
  'agent-engineering/01-mcp-tool-source': ['沿现有的 `read_file` 找到执行入口。', '能指出换成 MCP 调用的位置和断连结果的记录点。', '1. 定位：先找到现有工具执行入口'],
  'agent-engineering/02-mcp-policy': ['给只读服务增加一个模拟删除工具。', '它既不进入模型的可用清单，也不能通过执行检查。', '1. 配置：只允许两个已核对的只读工具'],
  'agent-engineering/03-skills-structure': ['在模板中标出 `description` 与一条验收步骤。', '能说明哪句决定何时加载、哪句决定何时完成。', '正文模板'],
  'agent-engineering/04-skills-validation': ['用两份只差一条链接的文档做对照。', '好样例通过，坏样例指出具体链接并返回失败。', '负例 fixture'],
  'agent-engineering/05-harness-vertical-slice': ['选取消场景，写出取消前后的运行状态。', '收到迟到结果后，运行仍保持取消终态。', '六个状态场景'],
  'agent-engineering/06-context-and-report': ['为一次模型请求分别找出清单和报告的一项证据。', '清单能解释发了什么，报告能解释本次用了多久或多少 token。', '历史与请求上下文'],
  'agent-engineering/07-scenario-regression': ['为取消后迟到的工具回执选择测试层。', '集成层能注入迟到回执并断言终态保持取消。', '三层测试'],
  'agent-engineering/08-a2a-runtime': ['选「断线重连」，对照第 5、7 步。', '只审查一次，重连后才收到报告。'],
  'agent-engineering/computer-use': ['沿标题修改示例找出动作后的观察。', '能指出哪个界面证据确认了修改完成。', '标题修改示例'],
  'agent-engineering/cua-repl': ['给有标签页和全新浏览器各选一个首次入口。', '能说明何时复用现有目标、何时新开标签页。', '首次调用与入口选择'],
  'agent-engineering/computer-use-ecosystem': ['为「在已有网页上选一个选项」对照两种工具。', '能指出用哪个入口观察页面，以及由谁执行动作。', '一张对照表'],
  'agent-engineering/computer-use-misconceptions': ['选一个界面场景，先写出完成的证据。', '能区分看见、可操作和确认完成所需的证据。', '用四个小场景检查理解'],
  'agent-engineering/hooks': ['用普通命令和带演示标记的命令对照输出。', '普通命令返回 `{}`，演示标记触发 `deny`。', '实验一：输入与输出'],
  'agent-engineering/openai-api': ['在组织账单核对余额、到期日和 Key 所属项目。', '能判断该项目是否可以使用当前组织的额度。', '官方入口与首次调用'],
  'agent-engineering/openai-api-projects': ['为「语音灵感箱」选一段输入和一个产物。', '能核对语音中的事项是否进入任务卡。', '1 · 语音灵感箱：录音转任务卡'],
  'ai-communication': ['打开第一课，运行读笔记示例。', '找到一对带相同 `id` 的请求和响应。', '入门实验'],
  'ai-communication/01-rpc': ['运行跨进程读取笔记的脚本。', '两端 PID 不同，往返使用同一个 `id`。', '先运行'],
  'ai-communication/02-json-rpc': ['同时发出一快一慢两条请求。', '快请求先返回，两条结果仍各自配对。', '先运行'],
  'ai-communication/03-sse': ['用三种字节分片运行同一份事件流。', '三次都拼出「你好，RPC」和 `completed`。', '先运行'],
  'ai-communication/03-sse-http': ['启动本地服务，点「模拟断流重连」。', '请求带 `Last-Event-ID: 2`，收到 `completed` 后才完成。', '运行与断流测试'],
  'ai-communication/04-mcp': ['运行最简示例，找出两种 MCP 方法。', '`tools/list` 列出工具，两个 `tools/call` 分别保存和读取。', '1. 运行：观察两种不同的请求'],
  'ai-communication/05-failure': ['运行延迟读取，观察客户端超时后的服务端计数。', '能解释为什么两次都没等到结果，服务端却读了两次。', '先运行'],
  'ai-communication/06-yuuki': ['从 `run()` 跟到 `completion()`，再回到工具调用。', '能指出工具结果进入下一轮模型请求的位置。', '三个代码入口'],
  'ai-communication/weather-mcp': ['沿连接图找出天气查询的两个接收方。', '用户令牌发给天气服务，Apple 令牌发给 WeatherKit。', '入门验收'],
  'ai-communication/weather-mcp/01-user-journey': ['沿四步走到授权页，先判断拒绝会停在哪里。', '拒绝后停在授权阶段，后端不会发起天气查询。', '用户看到的四步'],
  'ai-communication/weather-mcp/02-supabase-auth': ['写下项目地址、MCP 地址和登录同意页。', '令牌 `aud`、资源元数据和客户端配置指向同一个 MCP URL。', '1. 记下三个地址'],
  'ai-communication/weather-mcp/03-apple-weatherkit': ['核对 WeatherKit 的三项标识和私钥位置。', 'Services ID 对应 `sub`，私钥只存于后端。', '1. 准备四个值'],
  'ai-communication/weather-mcp/04-mcp-server': ['在项目树中找到鉴权和天气请求的文件。', '工具发起天气请求前能定位身份和额度检查。', '1. 项目目录'],
  'ai-communication/weather-mcp/05-connect-and-verify': ['对照目录准备独立工程，再做无令牌请求。', '未登录请求被拒绝后，才切换到真实授权路径。', '1. 准备独立天气工程'],
  'ai-ideas': ['给一个构想写下输入、产物和通过条件。', '用一条可重复的判断决定实验是否值得继续。', '实验定义：输入、交付物与判定标准'],
  'ai-ideas/01-ideas-map': ['跳到完整方案的独立审查段。', '能找到审查接收的提交和返修后重验条件。', '独立审查与返修'],
  'ai-ideas/02-five-new-directions': ['写三条阅读规格，对照眼前的页面。', '每条规格都有一个能观察到的通过或失败信号。', '实验选择'],
  'ai-practices': ['按手头的问题选一个案例，查看原始证据。', '能指出复现或核实意见的第一步。', '从复现与修复开始，或核实一次 PR 审查'],
  'ai-practices/your-workflow': ['选一个可复现的小问题，先记下失败证据。', '交付时用同一操作确认结果，并列明仍需人工判断的体验。', '单任务验证'],
  'ai-practices/01-coderabbit-review': ['挑一条有具体代码位置的 PR 意见。', '写下触发条件和验证结果，再决定是否采纳。', '验证练习：核实审查意见'],
  'ai-practices/02-issue-to-pr': ['为一条失效链接写出复现和预期页面。', 'PR 能按原步骤验证目标页与附近链接。', '从任务单到交付物'],
  'ai-practices/03-error-to-fix': ['从一条堆栈选出可检验的根因假设。', '能说清哪条日志支持它、哪一步可以推翻它。', '验证练习：检验根因假设'],
  'ai-practices/04-security-autofix': ['沿告警对照受影响的输入校验和补丁。', '补丁保留正常用例，复扫结果对应同一提交。', '告警怎样走到补丁'],
  'ai-practices/05-test-generation': ['拿候选测试比较修复前后的同一输入。', '旧版因目标断言失败，修复后通过。', '验证练习：已知错误回归'],
  'ai-practices/06-code-migration': ['只选一个依赖，记录版本和原有检查集。', '迁移前后各有同一组检查结果，可对应到版本和改动。', '把升级拆成一条能回查的路径'],
  'architecture/ai-and-speech-foundation': ['沿一段录音追到第一次模型请求。', '语音 helper 产出草稿，用户发送后才进入模型循环。', '1. 功能怎样形成闭环'],
  'architecture/mac-local-harness': ['沿首版范围列出一次本地任务的闭环。', '能从输入追到工具权限、回传结果和取消。', '1. 已确认目标与当前范围'],
  'architecture/technology-assessment': ['挑一个可重复的行为，固定输入与操作。', '对比的各应用回答同一问题，性能记录附环境与范围。', '4. 性能：先统一问题，再统一数字'],
  'appendix/openai-api-models': ['先按想交付的产物找对应能力。', '找到该类的候选模型、计费单位与可用性查询入口。', '类型速查'],
  'codex-cloud': ['选择 `for-safe` 开一条只读任务。', '收到带文件路径依据的摘要，再决定是否开始实现。', '起步：for-safe 只读任务'],
  'codex-cloud/cloud-machine': ['请求 CPU、内存、磁盘与 Git 状态的只读结果。', '区分 CPU 可见数与配额，并把缺失项记为未知。', '环境资源复查'],
  'codex-cloud/01-for-safe': ['准备已发布的环境，再发送只读任务。', '小结里的一个文件引用可和仓库原文对上。', '③ 复制这条任务'],
  'codex-cloud/02-community': ['挑一个公开案例，核对截图与作者结论。', '能区分已演示的交付物和仍需自己验证的条件。', '看两张真实界面截图'],
  'codex-cloud/03-for-job': ['在当前提交请求一份只读检查基线。', '返回的命令和结果能逐条对应，环境缺项有记录。', '第一条任务先取得基线'],
  'codex-cloud/04-agent-symphony': ['用样本事件检查时间线解释和回放。', '事件能对应界面状态，宿主接入和听感另留本机核对。', '第一条任务验证事件是否被正确解释'],
  'codex-cloud/05-issue-to-pr': ['先把三条路线的任务、基线和检查命令固定下来。', '每份交付、返修和耗用都能放进同一张结果表。', '先准备一份共同任务'],
  'deep/2026-09-26-simplicity-composition-complexity': ['从四个产品选一个操作，追它跨过哪些边界。', '能指出用户要记住什么，维护责任落在哪里。', '四种产品的组合单元'],
  'deep/2026-09-26-simplicity-composition-complexity/01-framework': ['选一个用户和任务，记录变化前后的操作。', '能说明变化少改了哪些地方，以及谁承担新职责。', '1. 简单性的评价主体与任务'],
  'deep/2026-09-26-simplicity-composition-complexity/02-raycast-warp': ['对照一次 Raycast 操作与一次 Warp 命令。', '能指出操作和输出各以什么单位复用。', '1. Raycast：小而稳定的操作语法'],
  'deep/2026-09-26-simplicity-composition-complexity/03-zed-grok': ['在 Zed 中找可组合的文本片段，再看 Grok 的定义。', '能分清可复用能力与宿主管理的运行实例。', '1. Zed：让一套编辑能力作用于不同文本组织方式'],
  'deep/2026-09-26-simplicity-composition-complexity/04-yuuki': ['选「加一个工具」，沿 UI 到共享 runtime 标出改动。', '能解释工具定义、权限、结果协议与取消分别在哪。', '变化链 A：加一个工具，再在不同阶段取消'],
  'deep/2026-09-26-zed-pi-rust': ['在关键结论里挑一条，找到对应的固定版本源码。', '能区分源码说明了什么、哪些收益仍要实测。', '关键结论'],
  'deep/2026-09-26-zed-pi-rust/01-why-rust': ['各找一处 Zed 与 PI-Desktop 的 Rust 职责。', '能指出编辑高频路径与宿主能力分别落在哪里。', '1. Rust 选型的实际范围'],
  'deep/2026-09-26-zed-pi-rust/02-zed-architecture': ['从打开本地文件开始沿调用链读到 Buffer。', '能区分运行时调用、模块依赖与进程通信。', '4. 源码调用链 A：打开本地文件'],
  'deep/2026-09-26-zed-pi-rust/03-pi-desktop': ['跟随一次 `prompt` 的启动和结束。', '能指出 Electron Main、Node Agent 与 Rust host 的交接。', '4. 源码链一：prompt 的启动与结束'],
  'deep/2026-09-26-zed-pi-rust/04-yuuki-box': ['选同一条文本流任务，对照现有宿主与候选边界。', '能写明固定的负载和实际要比较的行为。', '6. 用同一负载验证'],
  'frontend-foundations': ['用实验分别查第一条与最后一条消息。', '能对照数组的检查次数、建索引成本和一次 `get`。', '核心问题'],
  'frontend-foundations/keys-and-maps': ['在同一组消息里，用数组和 Map 找到 ID 为 2 的对象。', '两条路径返回同一对象，Map 先建立了索引。', '数组查找和索引各做什么'],
  'frontend-foundations/cache-cost': ['用示例区分 Map 引用和数值缓冲区。', 'Map 仍指向原对象，128 个 `Float32` 的数据是 512 字节。', '保存引用和复制内容分别发生了什么'],
  'issue-garden': ['用一条失效的 TTS 链接走一遍交接。', '能指出谁批准范围、哪里核对证据、谁决定合并。', '人如何参与'],
  'issue-garden/01-first-scan': ['手动运行一次只读的 Issue 扫描。', 'Actions 摘要中有候选列表或明确的空结果。', '2. 先手动运行一次'],
  'issue-garden/02-first-repair': ['为练习仓库的一处失效链接写三个复现要素。', '另一个人按同一步骤可核对修复前与修复后。', '1. 把“完成”写清楚'],
  'issue-garden/03-night-shift': ['给同一个练习 Issue 模拟第二次领取。', '已有候选 PR 时跳过，并能说明跳过原因。', '一次只领一个 Issue'],
  'issue-garden/04-dot-shift': ['选一个已批准的小 Issue，列出三方职责。', '能分清 Dot 协调、Codex 执行、GitHub 存交付的位置。', '角色与职责'],
  'issue-garden/05-codex-api': ['先检查手动示例的基线、范围与凭据入口。', '可定位执行、独立检查与草稿发布使用的各自条件。', '配置 API 与仓库'],
  'issue-garden/06-agentic-workflows': ['先编译 Markdown，审阅生成的工作流。', '能在输出中找到执行、凭据与草稿 PR 的限制。', '编译并核对生成物'],
  'issue-garden/07-automation-options': ['打开完整方案中的路线对照。', '同一项任务的执行者与费用来源可以逐条对应。'],
  'issue-garden/08-github-outlook': ['打开完整方案的通知章节。', '能区分 GitHub 邮件订阅与单独转发的用途。'],
  'issue-garden/09-multi-agent-event-bus': ['打开完整方案里的多 AI 协作章节。', '能指出哪份结果出现新版本时必须重验。'],
  'kv-cache': ['运行或对照前缀实验，改第二个输入。', '只复用第一项，后续累计结果重算。', '实验一：输入变化与缓存失效'],
  'kv-cache/00-first-request': ['对照两组 `messages`，找出第二轮多了什么。', '旧规则与问句保留，第二轮追加旧回答和新问题。', '1. 客户端消息数组'],
  'kv-cache/00-why-so-large': ['把假设配置的上下文从 4096 加倍。', '固定层数、头数与精度时，512 MiB 变成 1 GiB。', '从一个位置算到整段上下文'],
  'kv-cache/01-from-frontend': ['对照末尾追加和修改第 2 项。', '追加复用 3 项，修改第 2 项只复用 1 项。', '前缀复用实验'],
  'kv-cache/02-attention-and-kv': ['跑两层实验，核对加上 token D 的那一行。', '缓存路径只新算 2 组 K/V，仍有 8 次 QK 点积。', '用 JavaScript 比较两条计算路径'],
  'kv-cache/03-prefix-cache-and-yuuki': ['在两个请求数组中圈出最长共同前缀。', '只有末尾问题变化，共同部分仍是规则和固定资料。', '先用数组找到不变的部分'],
  'kv-cache/04-deepseek-harness': ['在 system 投影中找出文本相同的分支。', '原序列相同且文本未变时，无需重复追加更新。', '文本未变化时的投影分支'],
  'kv-cache/05-pi': ['用示例的一万输入 token 给 Pi 字段对账。', '`input` 2,000 加 `cacheRead` 8,000，输出另外计。', '输入用量对账'],
  'kv-cache/06-study-map': ['先选一个要回答的问题，例如前缀何时失效。', '写出对照输入与可观察的命中或重算证据。', '分阶段范围'],
  'learning/ai-frontend-intersections': ['选数组查找实验，只改目标的位置。', '能对照命中结果、扫描次数和索引准备。', '先选一个实验'],
  'learning/apple-reading-sync': ['沿图中的 `40% → 70%` 核对两台设备。', '同账号同文章取最高进度，匿名进度留在本地。', '使用者视角 · 如何跨设备同步'],
  'learning/harness-scenario-lab': ['选 W2 或 G2，在同负载切换两条路径。', '最终输出一致，历史解析次数有前后对照。', '实验步骤'],
  'learning/rendering-performance': ['选「流式输出时打字」做一次观测。', '能把输入到呈现的延迟和等待模型首字分开记。', '1. 界面响应指标'],
  'learning/ui-stability': ['对比 65 ms 和 395 ms 的界面。', '能解释为什么只延后显示取消按钮。'],
  'mcp-projects': ['从本地案例里选第一个尚未完成的产物。', '知道该跑的命令，以及成功后要找到什么。', '按难度排序'],
  'mcp-projects/pr-review': ['切换审查目标，再对照修复前后的运费。', '能解释谁发出 `resources/read`，为什么只有 100 元那一行变了。', '一次审查里的三种能力'],
  'mcp-projects/codex-cache-statusline': ['在页脚样例中找 `CH93.9%` 的分子和分母。', '用 `79,616 ÷ 84,756` 复算这次请求的命中率。', '先复算 CH'],
  'plan/first-mac-loop': ['从首轮清单找出输入、工具调用和回传。', '能分别圈出已构建项和还要运行验收的项。', '1. 首轮交付目标'],
  'research/zed-raycast-warp': ['为本地 Agent 选一个问题，例如如何保存一次执行。', '能指出可借鉴的产品机制与本项目仍待验证的假设。', '1. 结论与当前决策边界'],
  'side-by-side': ['打开完整方案并选一条执行路线。', '能从任务批准追到独立审查和草稿交付。'],
  'tts': ['从文字合成开始，定位 MP3 和字幕产物。', '能区分文本合成、录音转写和人声定位各自的输出。', '第一站 · edge-tts：先听见一句话'],
  'tts/让-Yuuki-开口说第一句话': ['在 Mac 终端合成并播放示例中文。', '`/tmp/hello.mp3` 能播放，读出的内容与输入一致。', '合成和播放'],
  'wasm': ['打开加法实验，先调用 `21 + 21`。', '返回 `42`，再试出 `i32` 边界的结果。', '先调用一个真实的小模块'],
  'wasm/workers-and-memory': ['对照复制、转移和共享三种发送方式。', '能指出发送方何时仍可使用原 `ArrayBuffer`。', '复制 转移 共享分别意味着什么'],
  'wasm/browser-ai': ['选一个小输入，画出模型文件与推理的去向。', '能写清下载在哪发生、CPU 或 GPU 在哪执行。', '最小验证任务'],
  'windows-local-ai': ['先核对显存、系统内存和硬盘剩余空间。', '能分别记录三项容量，再决定做出图或配乐。', '显存、系统内存与磁盘容量'],
  'windows-local-ai/01-qwen-image': ['检查独立显存、驱动和模型存放盘。', '能留出文中所需空间，并在下载权重前确认 GPU 可用。', '1 · 准备空间和显卡驱动'],
  'windows-local-ai/02-ace-step-music': ['复用上一课的 ComfyUI，确认 AIO 模型目录。', '可生成并试听一段 30 秒音频，留下 FLAC 和工作流。', '2 · 复用 ComfyUI，下载一个模型'],
  'labs/kv-memory': ['先让上下文翻倍，再将 K/V 头数减半。', '默认配置下，容量从 512 MiB 变为 1 GiB，再回到 512 MiB。'],
  'labs/lookup': ['保持 1000 条消息，分别查第一条和最后一条。', '数组检查次数从 1 变为 1000，Map 都要先建 1000 项索引。'],
  'labs/wasm-bridge': ['调用默认加法，再点「试 i32 上限」。', '两边先都得 42，越过上限时 Wasm 回绕成负数。'],
};

export const learningFocusKey = 'yuuki-learning-focus';
/** @typedef {{ id: string, label: string, anchor?: string }} LearningFocus */

export function learningStep(id) {
  const value = Object.hasOwn(learningSteps, id) ? learningSteps[id] : undefined;
  return value && { first: value[0], stop: value[1], section: value[2] };
}

export function learningUrl(id, anchor = 'learning-step-start') {
  return learningStep(id) ? `/${id.split('/').map(encodeURIComponent).join('/')}/#${encodeURIComponent(anchor)}` : '/';
}

/** @returns {LearningFocus | null} */
export function parseLearningFocus(raw) {
  try {
    const value = JSON.parse(raw);
    if (!value || !learningStep(value.id) || typeof value.label !== 'string'
      || !value.label.trim() || value.label.length > 180) return null;
    // 旧版只为进行中的任务保留续读入口。
    if (value.done !== undefined && value.done !== false) return null;
    if (value.anchor !== undefined && (typeof value.anchor !== 'string' || !value.anchor
      || value.anchor.length > 256 || /[\u0000-\u001f\u007f]/.test(value.anchor))) return null;
    return { id: value.id, label: value.label, anchor: value.anchor };
  } catch { return null; }
}

export function saveLearningFocus(storage, value) {
  try {
    if (!storage) return false;
    const raw = JSON.stringify(value);
    if (!parseLearningFocus(raw)) return false;
    storage.setItem(learningFocusKey, raw);
    return true;
  } catch { return false; }
}
