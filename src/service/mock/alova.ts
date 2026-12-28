import { http } from 'msw';
import { mockSuccess } from './data';

/** alova 示例页在 build+preview 下使用 fetch 适配器，由 MSW 兜底 */
export const alovaHandlers = [
  http.get('*/mock/getLastTime', () => mockSuccess({ time: new Date().toLocaleTimeString() })),
  http.post('*/auth/sendCaptcha', () => mockSuccess(null)),
  http.post('*/auth/verifyCaptcha', () => mockSuccess(null))
];
