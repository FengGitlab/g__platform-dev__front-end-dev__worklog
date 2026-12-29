/**
 * 后台接口文件
 */

let config = {
  //'rootUrl': "http://192.168.1.183:9001/"
  'rootUrl': "http://192.168.1.102:8088/"
  //'rootUrl': "http://192.168.2.13:8090/worklog-admin/"
};


export const Httpurl = {
  //根目录
  'root': config.rootUrl,
  'rooturl': 'http://192.168.2.13:8080/cas-log/login',
  //'rooturl': 'http://192.168.1.20:8080/cas/login', 
  //登录
  'login': config.rootUrl + 'admin/login',
  //退出登录
  'logout': config.rootUrl + 'user/logout',

  //帐号
  'account': {
    'page': config.rootUrl + 'admin/account/page',
    'edit': config.rootUrl + 'admin/account/edit',
    'delete': config.rootUrl + 'admin/account/delete'
  },
  'role': {
    'page': config.rootUrl + 'admin/role/page',
    'edit': config.rootUrl + 'admin/role/edit',
    'delete': config.rootUrl + 'admin/role/delete',
    'setPermission': config.rootUrl +'admin/role/permission'
  },
  'user':{
    'page': config.rootUrl + 'admin/user/page',
    'edit': config.rootUrl + 'admin/user/edit',
    'delete': config.rootUrl + 'admin/user/delete',
    'setRole':config.rootUrl +'admin/user/role',
    'setDepartment':config.rootUrl +'admin/user/department'
  },
  'department':{
    'page': config.rootUrl + 'admin/department/page',
    'edit': config.rootUrl + 'admin/department/edit',
    'delete': config.rootUrl + 'admin/department/delete'
  },
  'permission':{
    'page': config.rootUrl + 'admin/permission/page',
    'list': config.rootUrl + 'admin/permission/list'
  },
  'projectInfo':{
    'page': config.rootUrl + 'admin/projectInfo/page',
    'edit': config.rootUrl + 'admin/projectInfo/edit',
    'delete': config.rootUrl + 'admin/projectInfo/delete',
    'details': config.rootUrl + 'admin/projectInfo/'
  },
  'workLog':{
    'page': config.rootUrl + 'admin/workLog/page',
    'edit': config.rootUrl + 'admin/workLog/edit',
    'delete': config.rootUrl + 'admin/workLog/delete',
    'details': config.rootUrl + 'admin/workLog/'
  },
  'workPlan':{
    'page': config.rootUrl + 'admin/workPlan/page',
    'edit': config.rootUrl + 'admin/workPlan/edit',
    'delete': config.rootUrl + 'admin/workPlan/delete',
    'details': config.rootUrl + 'admin/workPlan/'
  },
  'logDetail':{
    'delete': config.rootUrl + 'admin/logDetail/delete',
  }
}
