import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      name: 'info',
      redirect: '/index',
    },
    {
      path: '/index',
      name: 'index',
      //redirect: '/daily',
      component: () => import('@/components/index'),
      children:[
        {
          path:'/project',
          name:'project',
          component: () => import('@/views/pc/project')
        },
        {
          path:'/message',
          name:'message',
          component: () => import('@/views/pc/message')
        },
        {
          path:'/daily',
          name:'daily',
          component: () => import('@/views/pc/daily')
        },{
          path:'/weeky',
          name:'weeky',
          component: () => import('@/views/pc/weeky')
        },{
          path:'/month',
          name:'month',
          component: () => import('@/views/pc/month')
        },
        {
          path:'/workPlan',
          name:'workPlan',
          component: () => import('@/views/pc/workPlan')
        }
      ]
    },{
      path: '/mobile',
      name: 'mobile',
      //redirect: '/daily_m',
      component: () => import('@/components/mobile'),
      children:[
        {
          path:'/project_m',
          name:'project_m',
          component: () => import('@/views/mobile/project')
        },
        {
          path:'/message_m',
          name:'message_m',
          component: () => import('@/views/mobile/message')
        },
        {
          path:'/daily_m',
          name:'daily_m',
          component: () => import('@/views/mobile/daily')
        },{
          path:'/weeky_m',
          name:'weeky_m',
          component: () => import('@/views/mobile/weeky')
        },{
          path:'/month_m',
          name:'month_m',
          component: () => import('@/views/mobile/month')
        },
        {
          path:'/workPlan_m',
          name:'workPlan_m',
          component: () => import('@/views/mobile/workPlan')
        },{
          path:'/write_m',
          name:'write',
          component:()=> import('@/views/mobile/write')
        }
      ]
    }
  ]
})
