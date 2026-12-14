// LabX 的 390 px 视口采样。发送前用负时间表示，完成优先于等待提示。
/** @param {number} elapsed @param {number} duration @param {boolean} fixed */
export function requestFrame(elapsed, duration, fixed) {
  const pending = elapsed >= 0 && elapsed < duration;
  const cancel = pending && (!fixed || elapsed >= 200);
  return {
    pending, cancel,
    width: fixed ? 108 : cancel ? 93 : 128,
    wire: fixed || elapsed < 0,
    body: elapsed >= duration ? 'pulse' : pending && !fixed ? null : 'echo',
  };
}

// 同一个 echo 请求的编辑区尺寸，单位为 CSS px。lines 记录每个显示行的字符数。
export const editors = [
  { screen: 360, before: 330, after: 338, lines: [27, 32, 32, 32, 15] },
  { screen: 390, before: 360, after: 360, lines: [27, 34, 34, 34, 9] },
  { screen: 700, before: 328, after: 670, lines: [27, 66, 45] },
];
export const unwrappedWidth = 1089;

// 手机菜单的垂直截面示意。所有坐标都以布局视口为原点。
/** @param {number} triggerTop @param {number} visibleBottom @param {boolean} adapt */
export function placeMenu(triggerTop, visibleBottom, adapt) {
  const gap = 6, margin = 10, preferred = 391;
  const belowTop = triggerTop + 38 + gap;
  const above = triggerTop - gap - margin;
  const below = visibleBottom - belowTop - margin;
  const up = adapt && below < preferred && above > below;
  const height = adapt ? Math.max(0, Math.min(preferred, up ? above : below)) : preferred;
  const top = up ? triggerTop - gap - height : belowTop;
  return { top, height, up, covered: Math.max(0, top + height - visibleBottom) };
}
