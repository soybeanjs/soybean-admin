import { HttpResponse } from 'msw';

/** 请求响应信封，与 Apifox 返回结构保持一致 */
export function mockSuccess<T>(data: T) {
  return HttpResponse.json({
    code: import.meta.env.VITE_SERVICE_SUCCESS_CODE || '0000',
    msg: '请求成功',
    data
  });
}

/** 错误响应信封 */
export function mockFail(code: string, msg: string) {
  return HttpResponse.json({
    code,
    msg,
    data: null
  });
}

/** 读取 JSON body，解析失败时返回空对象 */
export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();

    return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Mock 账号，数据取自 Apifox 实际响应 */
export interface MockAccount {
  loginName: string;
  password: string;
  userId: string;
  userName: string;
  roles: string[];
  buttons: string[];
}

export const mockAccounts: MockAccount[] = [
  {
    loginName: 'Soybean',
    password: '123456',
    userId: '0',
    userName: 'Soybean',
    roles: ['R_SUPER'],
    buttons: ['B_CODE1', 'B_CODE2', 'B_CODE3']
  },
  {
    loginName: 'Admin',
    password: '123456',
    userId: '2',
    userName: 'Admin',
    roles: ['R_ADMIN'],
    buttons: ['B_CODE2', 'B_CODE3']
  },
  {
    loginName: 'User',
    password: '123456',
    userId: '3',
    userName: 'User01',
    roles: ['R_USER_COMMON'],
    buttons: ['B_CODE3']
  }
];

const TOKEN_PREFIX = 'mock-token-';
const REFRESH_TOKEN_PREFIX = 'mock-refresh-token-';

export function findAccountByLoginName(loginName: string): MockAccount | undefined {
  return mockAccounts.find(account => account.loginName === loginName);
}

export function createLoginToken(account: MockAccount): Api.Auth.LoginToken {
  return {
    token: `${TOKEN_PREFIX}${account.loginName}`,
    refreshToken: `${REFRESH_TOKEN_PREFIX}${account.loginName}`
  };
}

/** 刷新 token 时带时间戳生成新 token，旧 token 仍可通过前缀解析出账号 */
export function createRefreshedToken(account: MockAccount): Api.Auth.LoginToken {
  const timestamp = Date.now();

  return {
    token: `${TOKEN_PREFIX}${account.loginName}-${timestamp}`,
    refreshToken: `${REFRESH_TOKEN_PREFIX}${account.loginName}-${timestamp}`
  };
}

function parseAccountName(value: string | null | undefined, prefix: string): string | undefined {
  if (!value?.startsWith(prefix)) return undefined;

  return value.slice(prefix.length).split('-')[0] || undefined;
}

export function findAccountByAuthorization(authorization: string | null): MockAccount | undefined {
  const token = authorization?.replace(/^Bearer\s+/i, '') ?? null;
  const loginName = parseAccountName(token, TOKEN_PREFIX);

  return loginName ? findAccountByLoginName(loginName) : undefined;
}

export function findAccountByRefreshToken(refreshToken: unknown): MockAccount | undefined {
  const loginName = typeof refreshToken === 'string' ? parseAccountName(refreshToken, REFRESH_TOKEN_PREFIX) : undefined;

  return loginName ? findAccountByLoginName(loginName) : undefined;
}

/** 常量路由，取自 Apifox getConstantRoutes 响应，按类型补充 id */
export const mockConstantRoutes: Api.Route.MenuRoute[] = [
  {
    id: 'login',
    name: 'login',
    path: '/login/:module(pwd-login|code-login|register|reset-pwd|bind-wechat)?',
    component: 'layout.blank$view.login',
    props: true,
    meta: {
      title: 'login',
      i18nKey: 'route.login',
      constant: true,
      hideInMenu: true
    }
  },
  {
    id: '403',
    name: '403',
    path: '/403',
    component: 'layout.blank$view.403',
    meta: {
      title: '403',
      i18nKey: 'route.403',
      constant: true,
      hideInMenu: true
    }
  },
  {
    id: '404',
    name: '404',
    path: '/404',
    component: 'layout.blank$view.404',
    meta: {
      title: '404',
      i18nKey: 'route.404',
      constant: true,
      hideInMenu: true
    }
  },
  {
    id: '500',
    name: '500',
    path: '/500',
    component: 'layout.blank$view.500',
    meta: {
      title: '500',
      i18nKey: 'route.500',
      constant: true,
      hideInMenu: true
    }
  }
];

/** 用户路由，仅保留当前仓库真实存在的页面（src/views/home） */
export const mockUserRoutes: Api.Route.MenuRoute[] = [
  {
    id: 'home',
    name: 'home',
    path: '/home',
    component: 'layout.base$view.home',
    meta: {
      title: 'home',
      i18nKey: 'route.home',
      icon: 'mdi:monitor-dashboard',
      order: 1
    }
  }
];

export const mockHomeRoute: Api.Route.UserRoute['home'] = 'home';

export const mockRouteNames: string[] = ['home'];
