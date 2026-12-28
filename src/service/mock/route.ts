import { http } from 'msw';
import {
  findAccountByAuthorization,
  mockConstantRoutes,
  mockFail,
  mockHomeRoute,
  mockRouteNames,
  mockSuccess,
  mockUserRoutes
} from './data';

export const routeHandlers = [
  http.get('*/route/getConstantRoutes', () => mockSuccess(mockConstantRoutes)),
  http.get('*/route/getUserRoutes', ({ request }) => {
    const account = findAccountByAuthorization(request.headers.get('Authorization'));

    if (!account) {
      return mockFail('3333', '用户已失效或不存在');
    }

    return mockSuccess({
      routes: mockUserRoutes,
      home: mockHomeRoute
    });
  }),
  http.get('*/route/isRouteExist', ({ request }) => {
    const routeName = new URL(request.url).searchParams.get('routeName') ?? '';

    return mockSuccess(mockRouteNames.includes(routeName));
  })
];
