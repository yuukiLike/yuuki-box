// 同一份登录代码的四次独立推演。构建时逐条处理事件，保留当时的状态。
/** @typedef {keyof typeof messages} EventId */
/** @type {EventId[]} */
const start = ['submit', 'ack', 'dispatch'];
/** @type {{ id: string, label: string, events: EventId[] }[]} */
export const scenarios = [
  { id: 'normal', label: '正常完成', events: [...start, 'report', 'query', 'deliver'] },
  { id: 'input', label: '补充输入', events: [...start, 'ask', 'forward', 'answer', 'resume', 'report', 'deliver'] },
  { id: 'reconnect', label: '断线重连', events: [...start, 'disconnect', 'report', 'reconnect', 'deliver'] },
  { id: 'cancel', label: '取消任务', events: [...start, 'cancel', 'stop', 'stopped', 'late'] },
];

const messages = {
  submit: ['Codex', '运行时', '委托审查', 'Codex 请 Claude 检查登录重试逻辑。运行时核对只读权限，保存任务和代码版本。'],
  ack: ['运行时', 'Codex', '返回 T17', 'Codex 拿到任务号，可以继续写测试。此时运行时还没派发审查。'],
  dispatch: ['运行时', 'Claude', '开始审查', '运行时通过适配器启动 Claude，只传代码差异和审查要求。'],
  report: ['Claude', '运行时', '交回报告', 'Claude 发现代码允许第 4 次重试。运行时保存报告并记为完成，Codex 还没读到它。'],
  query: ['Codex', '运行时', '查询 T17', 'Codex 的宿主按任务号查询。运行时核对调用方身份，读取已保存的结果。'],
  deliver: ['运行时', 'Codex', '送达报告', '需求只允许重试 3 次。Codex 读到报告后，可以补一条测试，验证第 4 次重试会被拒绝。'],
  ask: ['Claude', '运行时', '缺少上限', 'Claude 看到了重试代码，但缺少允许重试的次数。运行时暂停任务，保留执行会话。'],
  forward: ['运行时', 'Codex', '转达问题', '运行时把“最多允许重试几次？”带回正在等待结果的 Codex 宿主。'],
  answer: ['Codex', '运行时', '最多 3 次', 'Codex 从需求中查到上限是 3 次，带着原任务号回复。'],
  resume: ['运行时', 'Claude', '继续审查', '适配器把补充信息交给原会话。T17 恢复执行，无需另派一次审查。'],
  disconnect: ['Codex', '运行时', '连接中断', 'Codex 与运行时失去连接。独立运行的调度进程和 Claude 仍在工作。'],
  reconnect: ['Codex', '运行时', '重查 T17', '宿主重连后用原任务号查询。运行时找到已保存的报告，审查次数保持不变。'],
  cancel: ['Codex', '运行时', '请求取消', '运行时收到取消请求。执行端还没有确认停止，暂时保留执行中的状态。'],
  stop: ['运行时', 'Claude', '转发取消', '适配器请求 Claude 停止执行。已经发生的调用和费用仍需记录。'],
  stopped: ['Claude', '运行时', '确认停止', '执行端确认停止，运行时将 T17 记为已取消。'],
  late: ['Claude', '运行时', '迟到片段', '取消前发出的片段现在才到。运行时记录这条迟到事件，保留取消终态，不交付残缺报告。'],
};

/** @param {EventId[]} events */
export function reviewTrace(events) {
  let state = '已受理';
  let runs = 0;
  let receipt = '暂无报告';
  return events.map((event) => {
    const [from, to, label, note] = messages[event];
    if (event === 'dispatch') runs++;
    if (event === 'dispatch' || event === 'resume') state = '审查中';
    if (event === 'ask') state = '待补充';
    if (event === 'stopped') state = '已取消';
    if (event === 'report' && state === '审查中') {
      state = '已完成';
      receipt = '报告已保存';
    }
    if (event === 'deliver' && receipt === '报告已保存') receipt = '报告已送达';
    return { event, from, to, label, note, state, runs, receipt };
  });
}
