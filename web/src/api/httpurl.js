/**
 * 后台接口文件
 */

let config = {
  //'rootUrl':'http://192.168.2.13:8090/worklog-api/'
  'rootUrl': "http://wlapi.obtdata.com/worklog-api/" 
  //'rootUrl': "http://192.168.1.102:8085/",  
};


export const Httpurl = {
  //根目录
  'root': config.rootUrl,
  'rooturl': 'http://icas.obtdata.com/cas-log/login',
  //'rooturl': 'http://192.168.2.20:8084/cas/login', 
 // 'rooturl': 'http://192.168.1.20:8080/cas/login', 
  //登录
  'login': config.rootUrl + 'user/login',
  'changePassword': config.rootUrl + 'user/info/changePassword',
  'getMenu': config.rootUrl + 'user/getMenu',
  //退出登录
  'logout': config.rootUrl + 'user/logout',

  'getDepTree':config.rootUrl + 'user/info/getDepTree',

  'project':{
    'page':config.rootUrl +'workLog/project/page',
    'list':config.rootUrl +'workLog/project/',
    'add':config.rootUrl +'workLog/project/',
    'edit':config.rootUrl +'workLog/project/',
    'delete':config.rootUrl +'workLog/project/',
    'projectList':config.rootUrl +'workLog/project/list'
  },
  'message':{
    'getUnreadCount':config.rootUrl +'userHome/message/getUnreadCount',
    'add':config.rootUrl +'userHome/message/addSysNotifyMessage',
    'page':config.rootUrl +'userHome/message/getUnreadMessage',
    'readSysMessage':config.rootUrl +'userHome/message/readSysMessage'
  },
  'workPlan':{
    'add':config.rootUrl +'workLog/workPlan/worker',
    'edit':config.rootUrl +'workLog/workPlan/',
    'todayWorkPlan':config.rootUrl +'workLog/workPlan/todayWorkPlan',
    'myWorkPlanPage':config.rootUrl +'workLog/workPlan/myWorkPlanPage',
    'delete':config.rootUrl +'workLog/workPlan/',
    'weekWorkPlan':config.rootUrl +'workLog/workPlan/weekWorkPlan',
    'departmentPlanPage':config.rootUrl +'workLog/workPlan/departmentPlanPage',
    'workerPlanPage':config.rootUrl +'workLog/workPlan/workerPlanPage'
  },
  'workLog':{
    'myPage':config.rootUrl +'workLog/myPage',
    'add':config.rootUrl +'/workLog/worker',
    "edit":config.rootUrl +'/workLog/',
    'mergeWorkerLog':config.rootUrl +'workLog/mergeWorkerLog',
    'department':config.rootUrl +'workLog/department',
    'departmentLogPage':config.rootUrl +'workLog/departmentLogPage',
    'workerOfDepLogPage':config.rootUrl +'workLog/workerOfDepLogPage',
    'workerLogPage':config.rootUrl +'workLog/workerLogPage',
    'mergeDepartmentLog':config.rootUrl +'workLog/mergeDepartmentLog',
    'lastWorkLog':config.rootUrl +'workLog/lastWorkLog',
    'myDepartmentLog':config.rootUrl +"/workLog/myDepartmentLog"
  }


}
