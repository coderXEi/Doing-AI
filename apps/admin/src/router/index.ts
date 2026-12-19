import { createWebHistory, createRouter } from 'vue-router'
/* Layout */
import Layout from '@/layout'

/**
 * Note: Router configuration reference
 *
 * hidden: true                     // Hide the route from the sidebar (e.g. login, 401, edit pages)
 * alwaysShow: true                 // Force showing the root menu even if it has a single child route
 *                                  // By default a single child replaces its parent in the sidebar
 *                                  // Setting alwaysShow keeps the parent visible regardless of child count
 * redirect: noRedirect             // Prevent breadcrumb navigation from redirecting when clicked
 * name:'router-name'               // Required for <keep-alive>; every route should have a unique name
 * query: '{"id": 1, "name": "ry"}' // Default query params when visiting this route
 * roles: ['admin', 'common']       // Role identifiers allowed to access the route
 * permissions: ['a:a:a', 'b:b:b']  // Button-level permission strings required for the route
 * meta : {
    noCache: true                   // Disable <keep-alive> caching when true (default false)
    title: 'title'                  // Sidebar and breadcrumb label
    icon: 'svg-name'                // Icon name from src/assets/icons/svg
    breadcrumb: false               // Hide from breadcrumb trail when false
    activeMenu: '/system/user'      // Highlight an alternate sidebar path when this route is active
  }
 */

// Static routes
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register'),
    hidden: true
  },
  {
    path: "/:pathMatch(.*)*",
    component: () => import('@/views/error/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401'),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/index'),
        name: 'Index',
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  }
]

// Static admin-only routes that do not depend on sys_menu seed data
export const aiAdminRoutes = [
  {
    path: '/ai',
    component: Layout,
    name: 'AiManage',
    roles: ['admin'],
    meta: { title: 'AI 管理', icon: 'skill' },
    children: [
      {
        path: 'provider',
        component: () => import('@/views/ai/provider/index.vue'),
        name: 'AiProvider',
        meta: { title: 'Provider 配置', icon: 'server' }
      }
    ]
  }
]

// Dynamic routes loaded according to user permissions
export const dynamicRoutes = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user' }
      }
    ]
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role' }
      }
    ]
  },
  {
    path: '/monitor/job-log',
    component: Layout,
    hidden: true,
    permissions: ['monitor:job:list'],
    children: [
      {
        path: 'index/:jobId(\\d+)',
        component: () => import('@/views/monitor/job/log'),
        name: 'JobLog',
        meta: { title: '调度日志', activeMenu: '/monitor/job' }
      }
    ]
  },
  {
    path: '/tool/gen-edit',
    component: Layout,
    hidden: true,
    permissions: ['tool:gen:edit'],
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable'),
        name: 'GenEdit',
        meta: { title: '修改生成配置', activeMenu: '/tool/gen' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
});

export default router;
