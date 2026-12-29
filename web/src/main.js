// The Vue build version to load with the `import` command
// (runtime-only or standalone) has been set in webpack.base.conf with an alias.
import Vue from 'vue'
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import axios from 'axios' 
import qs from 'qs'
import App from './App'
import router from './router'
import '@/styles/index.css'
import '@/utils/index.js'
import {Httpurl} from '@/api/httpurl.js'


Vue.use(ElementUI);
Vue.config.productionTip = false
axios.defaults.headers.post['Content-Type']= 'application/x-www-form-urlencoded;charset=UTF-8';// 配置请求头
axios.defaults.withCredentials = true; // 每次请求携带cookies信息
Vue.prototype.$axios = axios;// 将axios配置成vue的原型
Vue.prototype.$qs = qs;
Vue.prototype.$httpApi = Httpurl;

//添加请求拦截器
axios.interceptors.request.use(function(config){
  //在发送请求之前做某事
  return config;
},function(error){
  //请求错误时做些事
  return Promise.reject(error);
});

//添加响应拦截器
axios.interceptors.response.use((response)=>{
  //对响应数据做些事
  return response;
},(error)=>{
  //请求错误时做些事
  Vue.prototype.$message({
    message: "接口连接失败。",
    type: "error",
    showClose:true
  });
  return Promise.reject(error);
});

/* eslint-disable no-new */
new Vue({
  el: '#app',
  router,
  components: { App },
  template: '<App/>'
})
Vue.prototype.resetSetItem = function (key, newVal) {
  if (key === 'departmentCode') {
    // 创建一个StorageEvent事件
    var newStorageEvent = document.createEvent('StorageEvent');
    const storage = {
      setItem: function (k, val) {
        sessionStorage.setItem(k, val);
        // 初始化创建的事件
        newStorageEvent.initStorageEvent('setItem', false, false, k, null, val, null, null);
        // 派发对象
        window.dispatchEvent(newStorageEvent)
      }
    }
    return storage.setItem(key, newVal);
  } 
}