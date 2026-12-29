<template>
  <div class="main" id="mobile">
    <el-row class="head">
      <el-menu
        :default-active='onRoutes'
        class="el_menu_index"
        mode="horizontal"
        text-color="#A5B1DE"
        active-text-color="#FFFFFF">
        <el-menu-item v-for="item in menuList" :key="item.index" :index="item.index">
          <router-link :to="{ name: item.index}">
            {{item.label}}
            <span></span>
          </router-link>
        </el-menu-item>
        <!-- <el-menu-item index="project_m">
          <router-link :to="{ name:'project_m'}">
              项目
            <span></span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="workPlan_m">
          <router-link :to="{ name:'workPlan_m'}">
              计划
            <span></span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="daily_m">
          <router-link :to="{ name:'daily_m'}">
              日报
            <span></span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="weeky_m">
          <router-link :to="{ name:'weeky_m'}">
              周报
            <span></span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="month_m">
          <router-link :to="{ name:'month_m'}">
              月报
            <span></span>
          </router-link>
        </el-menu-item> -->
      </el-menu>
      <img :src="personal" class="personal" @click="outerVisible=true;">
    </el-row>
    <el-dialog title="操作" top="120px" width="300px" class="addDataDialog" :visible.sync="outerVisible">
      <el-dialog
        width="300px"
        top="130px"
        title="修改密码"
        :visible.sync="innerVisible"
        @close="dialogClose"
        class="addDataDialog"
        append-to-body>
        <el-form :model="form" status-icon size="medium" :rules="rules" ref="passwordForm">
          <el-form-item prop="oldpass">
            <el-input :type="form.oldpassSee?'text':'password'" v-model="form.oldpass" placeholder="请输入原始密码"></el-input>
            <img :src="form.oldpassSee?openImg:closeImg" @click="passSee('oldpassSee')">
          </el-form-item>
          <el-form-item prop="newpass">
            <el-input :type="form.newpassSee?'text':'password'" v-model="form.newpass" placeholder="请输入新密码"></el-input>
            <img :src="form.newpassSee?openImg:closeImg" @click="passSee('newpassSee')">
          </el-form-item>
          <el-form-item prop="checkPass">
            <el-input :type="form.checkPassSee?'text':'password'" v-model="form.checkPass" placeholder="请输入确认密码"></el-input>
            <img :src="form.checkPassSee?openImg:closeImg" @click="passSee('checkPassSee')">
          </el-form-item>
        </el-form>
        <div class="changeBtn" @click="passwordChange">修改密码</div>
      </el-dialog>
      <div>
        <el-button style="width:100%"  size="medium" type="warning" @click="innerVisible = true">修改密码</el-button>
      </div>
      <div>
        <el-button type="danger"  style="width:100%;margin-top:20px;margin-bottom:40px;" size="medium" @click="logout">退出登录</el-button>
      </div>
    </el-dialog>
    <router-view/>
  </div>
</template>

<script>
  import logoImg from "@/assets/top_logo.png";
  import personal from "@/assets/personal.png";
  import time from "@/assets/time.png";
  import news from "@/assets/news.png";
  import {parseTime,formatTime} from "@/utils/index";
  import open from "@/assets/open_eyes.png";
  import close from "@/assets/close_eyes.png";
  export default {
    name: "index",
    data() {
      var oldpass = (rule, value, callback) => {
        if (!value) {
          return callback(new Error("请输入原始密码"));
        } else {
          callback();
        }
      };
      var validatePass = (rule, value, callback) => {
        if (value === "") {
          callback(new Error("请输入新密码"));
        } else {
          if (this.form.checkPass !== "") {
            this.$refs.passwordForm.validateField("checkPass");
          }
          callback();
        }
      };
      var validatePass2 = (rule, value, callback) => {
        if (value === "") {
          callback(new Error("请再次输入密码"));
        } else if (value !== this.form.newpass) {
          callback(new Error("两次输入密码不一致!"));
        } else {
          callback();
        }
      };
      return {
        username: sessionStorage.getItem("userName")||'',
        menuList:[],
        outerVisible:false,
        innerVisible:false,
        openImg: open,
        closeImg: close,
        logo:logoImg,
        time:time,
        news:news,
        toDay:'',
        personal:personal,
        messageNum: sessionStorage.getItem("messageNum")||0,
        form: {
          oldpass: "",
          oldpassSee: false,
          newpass: "",
          newpassSee: false,
          checkPass: "",
          checkPassSee: false
        },
        rules: {
          newpass: [{ validator: validatePass, trigger: "blur" }],
          checkPass: [{ validator: validatePass2, trigger: "blur" }],
          oldpass: [{ validator: oldpass, trigger: "blur" }]
        }
      };
    },
    mounted() {
      let newTime=new Date();
      this.toDay=parseTime(newTime,'{yyyy}年{mm}月{dd}日');
      if (!sessionStorage.getItem("userName")) {
        this.$axios.get(this.$httpApi.login)
        .then((response)=> {
            if (response.data.code == 303) {
             window.location.href =this.$httpApi.rooturl + "?service=" + this.$httpApi.root + "shiro-cas";
            } else if (response.data.code == 200) {
              this.username = response.data.data.account.username;
              sessionStorage.setItem("userName", response.data.data.account.username);
              this.resetSetItem("departmentCode",response.data.data.department.code||'');
              sessionStorage.setItem("departmentId", response.data.data.department.id);
            }
          }
        );
      }
      if (!sessionStorage.getItem("messageNum")) {
        //this.getMessage();
      }
      if (!sessionStorage.getItem("permission")) {
        this.$axios.get(this.$httpApi.getMenu).then((response)=> {
            if(response.data.code=='100000'){
              console.log(response.data.data);
              this.getMenu(response.data.data);
              let permission=JSON.stringify(response.data.data)
              sessionStorage.setItem("permission",permission);
            }else{
              this.$message({
                message: response.data.message,
                type: "warning",
                showClose: true
              });
            }
          }
        );
      }else{
        let permission=JSON.parse(sessionStorage.getItem("permission"));
        this.getMenu(permission);
      }
    },
    methods:{
      logout(){
        sessionStorage.removeItem("userName");
        sessionStorage.removeItem("departmentCode");
        sessionStorage.removeItem("permission");
        sessionStorage.removeItem("departmentId");
        location.href = this.$httpApi.logout;
      },
      getMenu(permission){
        this.menuList=[];
        let nemuData=[{
          name:'project_m',
          url:['/workLog/project/page'],
          data:{
            index:'project_m',
            label:'项目'
          }
        },{
          name:'workPlan_m',
          url:['/workLog/workPlan/weekWorkPlan','/workLog/workPlan/workerPlanPage'],
          data:{
            index:'workPlan_m',
            label:'计划'
          }
        },{
          name:'daily_m',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'daily_m',
            label:'日报'
          }
        },{
          name:'weeky_m',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'weeky_m',
            label:'周报'
          }
        },{
          name:'month_m',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'month_m',
            label:'月报'
          }
        }];
        for(let i=0;i<nemuData.length;i++){
          let isOk=false;
          for(let a=0;a<nemuData[i].url.length;a++){
            if(permission.indexOf(nemuData[i].url[a])>-1){
              isOk=true;
            }
          }
          if(isOk){
            this.menuList.push(nemuData[i].data);
          }
        }
        if(this.menuList.length!=0){
          if(location.href.indexOf('mobile')>-1){
            this.$router.replace({name:this.menuList[0].index});
          }
        }
      },
      getMessage() {
        this.$axios.get(this.$httpApi.message.getUnreadCount).then(
          (response) => {
            if (response.data.code == '100000') {
              sessionStorage.setItem("messageNum",response.data.data == "0" ? "" : response.data.data);
              this.messageNum=response.data.data;
            } else {
              this.$message({
                message: response.data.message||response.data.data,
                type: "error"
              });
            }
          }
        );
      },
      gotoNews(){
        //this.$router.push({ name: 'message'})
      },
      passSee(attr) {
        if (this.form[attr]) {
          this.form[attr] = false;
        } else {
          this.form[attr] = true;
        }
      },
      passwordChange() {
        this.$refs["passwordForm"].validate(valid => {
          if (valid) {
            let _json=this.$qs.stringify( {
              oldpassword: this.form.oldpass,
              newpassword: this.form.newpass
            });
            this.$axios.post(this.$httpApi.changePassword,_json)
              .then((response) =>{
                if (response.data.code =='100000') {
                  this.$message({
                    message: response.data.data,
                    type: "success"
                  });
                  this.centerDialogVisible1 = false;
                } else {
                  this.$message.error(response.data.message);
                }
              });
          } else {
            console.log("error submit!!");
            return false;
          }
        });
      },
      dialogClose() {
        this.$refs["passwordForm"].resetFields();
      }
    },
    computed: {
      onRoutes() {
        return this.$route.path.replace("/", "");
      }
    }
  };

</script>
<style scoped>
  .topbar {
    position: relative;
    width: 100%;
    height: 50px;
    line-height: 50px;
    margin-bottom: 2px;
    background-color: #fff;
    overflow: hidden;
    box-shadow: 0px 0px 1px #00000080;
    z-index: 100;
  }
  .el-row .el_menu_index li{
    height: 100%;
    display: flex;
    align-items: center;
    padding: 0;
  }
  .el-row .el_menu_index li a {
    text-align: center;
    font-size: 15px;
    line-height: 50px;
    height: 100%;
    width: 100%;
    padding: 0 14px;
    display: flex;
    align-items: center;
    text-decoration: none;
    position: relative;
  }
  .el-row .el_menu_index li.is-active a span{
    position: absolute;
    bottom: 5px;
    width: calc(100% - 24px);
    left: 12px;
    height: 4px;
    background:#FCCA46;
    border-radius:10px;
  }
  .el-row .el_menu_index li a img{
     margin-right: 10px;
  }
  .el-menu-item.is-active .icon{
    display: none;
  }
  .el-menu-item.is-active .icon1{
    display: inline-block;
  }
  .el-menu-item .icon1{
    display: none;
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
  .personal{
    position: absolute;
    width: 24px;
    right:0px;
    top: 0px;
    padding: 14px 15px;
  }
  .el-form .el-form-item__content img{
    position: absolute;
    right: 20px;
    padding: 15px 10px;
  }
  .changeBtn{
    width: 100%;
    height: 40px;
    border-radius: 5px;
    background-color: #287CDB;
    text-align: center;
    line-height: 40px;
    cursor: pointer;
    color:#fff;
  }
</style>
<style>
  .main {
    height: 100%;
    background-color: #F5FAFC;
  }
  ul,li{
    margin: 0;
    padding: 0;
  }
  .memuCont {
    width: 300px;
    display: inline-block;
    height: 100%;
    position: relative;
    background-color: #1c2b5c;
    overflow: auto;
  }

  .head.el-row {
    position: relative;
    box-shadow: 0 0 1px #00000080;
    background:linear-gradient(180deg,rgba(47,88,205,1) 0%,rgba(40,124,219,1) 100%);
    z-index: 10;
  }

  .head-right {
    position: absolute;
    height: 80px;
    right: 40px;
    display: flex;
    align-items: center;
  }

  .username img,.toDayTime img {
    margin-right: 10px;
  }
  .news{
    cursor: pointer;
  }
  .news .el-badge{
    display: flex;
    align-items: center;
    position: relative;
    margin-right: 10px;
  }
  .username,.toDayTime,.news {
    display: flex;
    align-items: center;
    margin-right: 20px;
    height: 80px;
    line-height: 80px;
    color: #fff;
  }

  .logout {
    color: #FCCA46;
    line-height: 80px;
    cursor: pointer;
  }

  .app-container {
    height: 100%;
  }

  .topbarL {
    display: flex;
    height: 80px;
    align-items: center;
  }

  .topbarL img {
    height: 50px;
    margin-right: 10px;
  }

  .topbarL .logoText {
    text-align: left;
    margin-top: 12px;
  }

  .topbarL .logoText p {
    color: #fff;
    margin: 0;
    font-size: 16px;
    line-height: 24px;
    font-weight: 600;
  }

  .topbarL .logoText span {
    display: inline-block;
    width: 100%;
    color: #fff;
    overflow: hidden;
    line-height: 20px;
    height: 20px;
    font-size: 14px;
    font-weight: 400;
    text-align: justify;
  }


  ul.menu li:nth-child(2n) {
    border-right: none;
  }
  #mobile .el-menu--horizontal.el_menu_index>.el-menu-item.is-active{
    border-bottom: none;
    font-weight: 600;
  }
  #mobile .el_menu_index{
    box-sizing: border-box;
    border-radius: 10px 10px 0 0;
    border-bottom: none;
    overflow: hidden;
    display: flex;
    align-items: center;
    left: 50%;
    transform:translateX(-50%);
    background:transparent;
  }
  .el-menu--horizontal>.el-menu-item:not(.is-disabled):focus, .el-menu--horizontal>.el-menu-item:not(.is-disabled):hover, .el-menu--horizontal>.el-submenu .el-submenu__title:hover{
    background: transparent;
  }
</style>
