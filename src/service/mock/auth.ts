import { http } from 'msw';
import {
  createLoginToken,
  createRefreshedToken,
  findAccountByAuthorization,
  findAccountByLoginName,
  findAccountByRefreshToken,
  mockFail,
  mockSuccess,
  readJsonBody
} from './data';

export const authHandlers = [
  http.post('*/auth/login', async ({ request }) => {
    const body = await readJsonBody(request);
    const account = typeof body.userName === 'string' ? findAccountByLoginName(body.userName) : undefined;

    if (!account || account.password !== body.password) {
      return mockFail('1000', '用户名或密码错误');
    }

    return mockSuccess(createLoginToken(account));
  }),
  http.get('*/auth/getUserInfo', ({ request }) => {
    const account = findAccountByAuthorization(request.headers.get('Authorization'));

    if (!account) {
      return mockFail('3333', '用户已失效或不存在');
    }

    return mockSuccess({
      userId: account.userId,
      userName: account.userName,
      roles: account.roles,
      buttons: account.buttons
    });
  }),
  http.post('*/auth/refreshToken', async ({ request }) => {
    const body = await readJsonBody(request);
    const account = findAccountByRefreshToken(body.refreshToken);

    if (!account) {
      return mockFail('8888', '用户状态失效，请重新登录');
    }

    return mockSuccess(createRefreshedToken(account));
  }),
  http.get('*/auth/error', ({ request }) => {
    const url = new URL(request.url);

    return mockFail(url.searchParams.get('code') ?? '', url.searchParams.get('msg') ?? '');
  })
];
