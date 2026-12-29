<template>
<div class="main">
  <el-row class="head">
    <el-col class="topbarL">
      <img class="logo" :src="logo" alt="">
      <span>欧比特卫星大数据日志管理系统</span>
    </el-col>
    <div class="head-right">
      <div class="username">
        <img :src="personal" alt="">
        <span>{{username}}</span>
      </div>
      <div class="logout" @click="logout">退出</div>
    </div>
  </el-row>
  <div class="content">
    <div class="memuCont">
      <el-menu
          class="el-menu-vertical-demo"
          background-color="#304156"
          text-color="#BFCBD9"
          :default-active="onRoutes()"
          active-text-color="rgb(64, 158, 255)"
          active-background-color="#263446"
          :unique-opened="true"
          :router="true"
          >
          <el-submenu index="1">
            <template slot="title">
              <i class="el-icon-menu"></i>
              <span>配置管理</span>
            </template>
            <el-menu-item index="account">
              <i class="el-icon-tickets"></i>
              <span slot="title">帐号模块</span>
            </el-menu-item>
            <el-menu-item index="role">
              <i class="el-icon-tickets"></i>
              <span slot="title">角色模块</span>
            </el-menu-item>
            <el-menu-item index="user">
              <i class="el-icon-tickets"></i>
              <span slot="title">用户模块</span>
            </el-menu-item>
            <el-menu-item index="department">
              <i class="el-icon-tickets"></i>
              <span slot="title">部门模块</span>
            </el-menu-item>
            <el-menu-item index="permission">
              <i class="el-icon-tickets"></i>
              <span slot="title">权限列表</span>
            </el-menu-item>
          </el-submenu>
          <el-submenu index="2">
            <template slot="title">
              <i class="el-icon-menu"></i>
              <span>日志管理</span>
            </template>
            <el-menu-item index="workPlan">
              <i class="el-icon-tickets"></i>
              <span slot="title">工作计划</span>
            </el-menu-item>
            <el-menu-item index="workLog">
              <i class="el-icon-tickets"></i>
              <span slot="title">工作日志</span>
            </el-menu-item>
            <el-menu-item index="projectInfo">
              <i class="el-icon-tickets"></i>
              <span slot="title">项目管理</span>
            </el-menu-item>
          </el-submenu>
        </el-menu>
    </div>
    <div class="contentCont">
      <transition name="fade-transform" mode="out-in">
        <router-view/>
      </transition>
    </div> 
  </div>
</div>
</template>

<script>
import logoImg from "@/assets/top_logo.png";
import personal from "@/assets/personal.png";
import {cityObjs} from "@/api/data.js";

export default {
  name: "index",
  data() {
    return {
      data: [],
      logo: logoImg,
      personal: personal,
      defActive: "",
      dataList:cityObjs,
      username: sessionStorage.getItem("userName")||'',
      defaultProps: {
        children: "children",
        label: "name"
      }
    };
  },
  mounted() {
    if (!sessionStorage.getItem("userName")) {
      this.$axios.get(this.$httpApi.login)
      .then((response)=> {
          if (response.data.code == 303) {
            window.location.href =this.$httpApi.rooturl + "?service=" + this.$httpApi.root + "shiro-cas";
          } else if (response.data.code == 200) {
            if(response.data.data){
              this.username = response.data.data.account.username;
              sessionStorage.setItem("userName",this.username);
            }else{
              this.$message({
                message:'没有权限',
                type: 'warning'
              });
            }
          }
        }
      );
    }
  },
  methods: {
    handleNodeClick(data) {
      console.log(data);
    },
    onRoutes() {
      this.defActive = this.$route.path.replace("/", "");
      return this.defActive;
    },
    childByValue(childValue) {
      console.log(childValue);
    },
    logout(){
      sessionStorage.removeItem("userName");
      location.href = this.$httpApi.logout;
    },
  }
};
</script>
<style scoped>
.topbar {
  position: relative;
  width: 100%;
  height: 80px;
  line-height: 80px;
  padding: 0 40px;
  margin-bottom: 2px;
  background-color: #fff;
  overflow: hidden;
  box-shadow: 0px 0px 1px #00000080;
  z-index: 100;
}
.el-menu--horizontal > .el-menu-item {
  width: 120px;
  height: 80px;
  line-height: 76px;
  padding: 0;
  font-size: 16px;
  border-bottom: 4px solid #409eff;
  text-align: center;
}
.el-menu--horizontal > .el-menu-item:hover {
  background-color: #daecfe;
}
.el-menu--horizontal {
  border-bottom: none;
}
.el-menu--horizontal > .el-menu-item.is-active {
  font-weight: bold;
}

.el-row li a {
  width: 100%;
  text-align: center;
  font-size: 20px;
  text-decoration: none;
  display: inline-block;
}

.topbar .bar-right {
  width: auto;
  line-height: 80px;
  font-weight: normal;
  text-align: center;
  float: right;
}
.topbar .bar-right a {
  padding: 0 10px;
  font-size: 16px;
}
.con {
  height: 100%;
}

.logo {
  line-height: 80px;
  float: left;
}
.logo-text {
  line-height: 26px;
  padding-left: 15px;
  margin-top: 14px;
  margin-right: 20px;
  border-left: 1px solid #ddd;
  color: #4d4d4d;
  text-align: left;
  float: left;
}
.logo-cn {
  font-size: 20px;
}
.logo-en {
  color: #ddd;
  font-size: 18px;
  font-weight: normal;
}
.bar-right img {
  width: 22px;
  margin-right: 5px;
  font-size: 0;
  margin-bottom: 5px;
}
@media only screen and (min-width: 100px) and (max-width: 1500px) {
  .logo-cn {
    font-size: 16px;
  }
  .logo-en {
    font-size: 12px;
  }
  .el-row li a {
    font-size: 16px;
  }
  .el-menu--horizontal > .el-menu-item {
    width: 80px;
  }
  .logout {
    margin-left: 5px;
  }
}
</style>
<style>
.main {
  height: 100%;
}
.memuCont {
  width: 200px;
  display: inline-block;
  height: 100%;
  position: relative;
}
.content {
  height: calc(100% - 80px);
  overflow: hidden;
}
.contentCont {
  width: calc(100% - 200px);
  height: 100%;
  float: right;
}
.head.el-row {
  padding: 0 40px;
  position: relative;
  box-shadow: 0 0 1px #00000080;
  z-index: 10;
}
.head-right {
  position: absolute;
  height: 80px;
  right: 40px;
  display: flex;
  align-items: center;
}
.username img {
  margin-right: 5px;
}
.username {
  display: flex;
  align-items: center;
  margin-right: 30px;
  height: 80px;
  line-height: 80px;
}
.logout {
  color: #409eff;
  line-height: 80px;
  cursor: pointer;
}
.app-container {
  height: 100%;
  position: relative;
}
.app-container .el-pagination{
  position: absolute;
  height: 50px;
  margin: 0;
  display: flex;
  align-items: center;
  bottom: 0;
  left: 10px;
}
.app-container .table-container{
  height: calc(100% - 80px);
}
.topbarL {
  display: flex;
  height: 80px;
  align-items: center;
}
.topbarL img {
  height: 50px;
  margin-right:10px;
}
.topbarL span{
  color: #1AB2D4;
  font-size:22px;
  font-weight:600;
}
</style>

