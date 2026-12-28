import type { RouteMeta } from 'vue-router';
import { http } from 'msw';
import { mockAccounts, mockSuccess, mockUserRoutes } from './data';

interface MenuBuildResult {
  menu: Api.SystemManage.Menu;
  nextId: number;
}

function createMenuNode(route: Api.Route.MenuRoute, parentId: number, id: number): MenuBuildResult {
  const meta: Partial<RouteMeta> = route.meta ?? {};
  const { menus: children, nextId } = (route.children ?? []).reduce<{
    menus: Api.SystemManage.Menu[];
    nextId: number;
  }>(
    (acc, child) => {
      const result = createMenuNode(child as Api.Route.MenuRoute, id, acc.nextId);

      return { menus: [...acc.menus, result.menu], nextId: result.nextId };
    },
    { menus: [], nextId: id + 1 }
  );

  const menu: Api.SystemManage.Menu = {
    id,
    createBy: '',
    createTime: '',
    updateBy: '',
    updateTime: '',
    status: '1',
    parentId,
    menuType: children.length ? '1' : '2',
    menuName: meta.title ?? String(route.name ?? route.path),
    routeName: route.name ?? String(route.path),
    routePath: route.path,
    ...(route.component ? { component: route.component } : {}),
    order: meta.order ?? 0,
    i18nKey: meta.i18nKey ?? null,
    icon: meta.icon ?? meta.localIcon ?? '',
    iconType: meta.icon ? '1' : '2',
    ...(meta.constant !== undefined ? { constant: meta.constant } : {}),
    ...(meta.href !== undefined ? { href: meta.href } : {}),
    ...(meta.hideInMenu !== undefined ? { hideInMenu: meta.hideInMenu } : {}),
    ...(meta.activeMenu !== undefined ? { activeMenu: meta.activeMenu } : {}),
    ...(meta.multiTab !== undefined ? { multiTab: meta.multiTab } : {}),
    ...(meta.fixedIndexInTab !== undefined ? { fixedIndexInTab: meta.fixedIndexInTab } : {}),
    ...(meta.query !== undefined ? { query: meta.query } : {}),
    ...(children.length ? { children } : {})
  };

  return { menu, nextId };
}

/** 菜单列表直接从 mock 路由派生，避免菜单数据与路由数据两套维护 */
function buildMockMenuList(): Api.SystemManage.Menu[] {
  const { menus } = mockUserRoutes.reduce<{ menus: Api.SystemManage.Menu[]; nextId: number }>(
    (acc, route) => {
      const result = createMenuNode(route, 0, acc.nextId);

      return { menus: [...acc.menus, result.menu], nextId: result.nextId };
    },
    { menus: [], nextId: 1 }
  );

  return menus;
}

export const mockMenus = buildMockMenuList();

function buildMenuTree(menus: Api.SystemManage.Menu[]): Api.SystemManage.MenuTree[] {
  return menus.map(menu => {
    const children = menu.children?.length ? buildMenuTree(menu.children) : undefined;

    return {
      id: menu.id,
      label: menu.menuName,
      pId: menu.parentId,
      ...(children ? { children } : {})
    };
  });
}

export const mockMenuTree = buildMenuTree(mockMenus);

function collectLeafRouteNames(menus: Api.SystemManage.Menu[]): string[] {
  return menus.flatMap(menu => (menu.children?.length ? collectLeafRouteNames(menu.children) : [menu.routeName]));
}

export const mockAllPages = Array.from(new Set(collectLeafRouteNames(mockMenus)));

export const mockRoles: Api.SystemManage.Role[] = [
  {
    id: 1,
    createBy: 'Soybean',
    createTime: '2024-01-01 09:00:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-01 09:00:00',
    status: '1',
    roleName: '超级管理员',
    roleCode: 'R_SUPER',
    roleDesc: '拥有全部权限'
  },
  {
    id: 2,
    createBy: 'Soybean',
    createTime: '2024-01-01 09:00:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-01 09:00:00',
    status: '1',
    roleName: '管理员',
    roleCode: 'R_ADMIN',
    roleDesc: '拥有系统管理权限'
  },
  {
    id: 3,
    createBy: 'Soybean',
    createTime: '2024-01-01 09:00:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-01 09:00:00',
    status: '1',
    roleName: '普通用户',
    roleCode: 'R_USER_COMMON',
    roleDesc: '拥有基础页面权限'
  },
  {
    id: 4,
    createBy: 'Soybean',
    createTime: '2024-01-02 10:00:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-02 10:00:00',
    status: '1',
    roleName: '运营人员',
    roleCode: 'R_OPERATOR',
    roleDesc: '负责日常运营配置'
  },
  {
    id: 5,
    createBy: 'Soybean',
    createTime: '2024-01-02 10:00:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-02 10:00:00',
    status: '2',
    roleName: '审计员',
    roleCode: 'R_AUDITOR',
    roleDesc: '查看操作审计日志'
  }
];

export const mockAllRoles: Api.SystemManage.AllRole[] = mockRoles
  .filter(role => role.status === '1')
  .map(role => ({ id: role.id, roleName: role.roleName, roleCode: role.roleCode }));

const accountUserRecords: Api.SystemManage.User[] = mockAccounts.map((account, index) => ({
  id: index + 1,
  createBy: 'Soybean',
  createTime: '2024-01-01 09:00:00',
  updateBy: 'Soybean',
  updateTime: '2024-01-01 09:00:00',
  status: '1',
  userName: account.loginName,
  userGender: '1',
  nickName: account.userName,
  userPhone: `1380000000${index}`,
  userEmail: `${account.loginName.toLowerCase()}@example.com`,
  userRoles: account.roles
}));

const extraUsers: Api.SystemManage.User[] = [
  {
    id: 4,
    createBy: 'Soybean',
    createTime: '2024-01-03 09:30:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-03 09:30:00',
    status: '1',
    userName: 'zhangsan',
    userGender: '2',
    nickName: '张三',
    userPhone: '13800000004',
    userEmail: 'zhangsan@example.com',
    userRoles: ['R_USER_COMMON']
  },
  {
    id: 5,
    createBy: 'Admin',
    createTime: '2024-01-04 14:20:00',
    updateBy: 'Admin',
    updateTime: '2024-01-04 14:20:00',
    status: '2',
    userName: 'lisi',
    userGender: '2',
    nickName: '李四',
    userPhone: '13800000005',
    userEmail: 'lisi@example.com',
    userRoles: ['R_ADMIN']
  },
  {
    id: 6,
    createBy: 'Soybean',
    createTime: '2024-01-05 08:15:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-05 08:15:00',
    status: '1',
    userName: 'wangwu',
    userGender: '1',
    nickName: '王五',
    userPhone: '13800000006',
    userEmail: 'wangwu@example.com',
    userRoles: ['R_USER_COMMON', 'R_OPERATOR']
  },
  {
    id: 7,
    createBy: 'Soybean',
    createTime: '2024-01-06 11:45:00',
    updateBy: 'Soybean',
    updateTime: '2024-01-06 11:45:00',
    status: '1',
    userName: 'zhaoliu',
    userGender: '2',
    nickName: '赵六',
    userPhone: '13800000007',
    userEmail: 'zhaoliu@example.com',
    userRoles: ['R_AUDITOR']
  },
  {
    id: 8,
    createBy: 'Admin',
    createTime: '2024-01-07 16:10:00',
    updateBy: 'Admin',
    updateTime: '2024-01-07 16:10:00',
    status: '2',
    userName: 'sunqi',
    userGender: '1',
    nickName: '孙七',
    userPhone: '13800000008',
    userEmail: 'sunqi@example.com',
    userRoles: ['R_OPERATOR']
  }
];

export const mockUsers: Api.SystemManage.User[] = [...accountUserRecords, ...extraUsers];

function parsePagination(params: URLSearchParams): { current: number; size: number } {
  const current = Math.max(1, Number(params.get('current')) || 1);
  const size = Math.max(1, Number(params.get('size')) || 10);

  return { current, size };
}

function matchesText(value: string, keyword: string | null): boolean {
  const normalized = keyword?.trim().toLowerCase();

  return !normalized || value.toLowerCase().includes(normalized);
}

function matchesExact(value: string | null, filter: string | null): boolean {
  const normalized = filter?.trim();

  return !normalized || value === normalized;
}

function paginateRecords<T>(records: T[], current: number, size: number): Api.Common.PaginatingQueryRecord<T> {
  const start = (current - 1) * size;

  return {
    records: records.slice(start, start + size),
    current,
    size,
    total: records.length
  };
}

export const systemManageHandlers = [
  http.get('*/systemManage/getUserList', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const { current, size } = parsePagination(params);
    const records = mockUsers.filter(
      user =>
        matchesText(user.userName, params.get('userName')) &&
        matchesText(user.nickName, params.get('nickName')) &&
        matchesText(user.userPhone, params.get('userPhone')) &&
        matchesText(user.userEmail, params.get('userEmail')) &&
        matchesExact(user.userGender, params.get('userGender')) &&
        matchesExact(user.status, params.get('status'))
    );

    return mockSuccess(paginateRecords(records, current, size));
  }),
  http.get('*/systemManage/getRoleList', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const { current, size } = parsePagination(params);
    const records = mockRoles.filter(
      role =>
        matchesText(role.roleName, params.get('roleName')) &&
        matchesText(role.roleCode, params.get('roleCode')) &&
        matchesExact(role.status, params.get('status'))
    );

    return mockSuccess(paginateRecords(records, current, size));
  }),
  http.get('*/systemManage/getAllRoles', () => mockSuccess(mockAllRoles)),
  http.get('*/systemManage/getMenuList/v2', () =>
    mockSuccess({
      records: mockMenus,
      current: 1,
      size: 10,
      total: mockMenus.length
    })
  ),
  http.get('*/systemManage/getMenuTree', () => mockSuccess(mockMenuTree)),
  http.get('*/systemManage/getAllPages', () => mockSuccess(mockAllPages)),
  http.post('*/systemManage/addUser', () => mockSuccess(null)),
  http.post('*/systemManage/updateUser', () => mockSuccess(null)),
  http.delete('*/systemManage/deleteUser', () => mockSuccess(null)),
  http.delete('*/systemManage/batchDeleteUser', () => mockSuccess(null))
];
