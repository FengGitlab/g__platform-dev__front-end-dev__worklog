import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)
export default new Router({
  routes: [
    {
      path: '/',
      name: 'index',
      redirect: '/account',
      component: () => import('@/components/index'),
      children: [
        {
          path: '/account',
          name: 'account',
          component: () => import('@/views/account')
        },
        {
          path: '/role',
          name: 'role',
          component: () => import('@/views/role')
        },
        {
          path: '/user',
          name: 'user',
          component: () => import('@/views/user')
        },
        {
          path: '/department',
          name: 'department',
          component: () => import('@/views/department')
        },
        {
          path: '/permission',
          name: 'permission',
          component: () => import('@/views/permission')
        },
        {
          path: '/projectInfo',
          name: 'projectInfo',
          component: () => import('@/views/projectInfo')
        },
        {
          path: '/workLog',
          name: 'workLog',
          component: () => import('@/views/workLog')
        },
        {
          path: '/workPlan',
          name: 'workPlan',
          component: () => import('@/views/workPlan')
        }
      ]
    }
  ]
})
