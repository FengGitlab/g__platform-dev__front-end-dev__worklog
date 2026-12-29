<template>
  <div class="main" id="main">
    <el-row class="head">
      <el-col class="topbarL">
        <img class="logo" :src="logo" alt="">
        <div class="logoText">
          <p>欧比特卫星大数据</p>
          <span>日志管理系统<i style="display:inline-block;width:100%;height:0;"></i></span>
        </div>
      </el-col>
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
      </el-menu>
      <div class="head-right">
        <div class="toDayTime">
          <img :src="time" alt="">
          <span>今天{{toDay}}</span>
        </div>
        <div class="news" @click="gotoNews">
          <el-badge :value="messageNum!=0?messageNum:''" class="item">
            <img :src="news" alt="">
          </el-badge>
          <span>消息</span>
        </div>
        <div class="username">
          <img :src="personal" alt="">
          <span>{{username}}</span>
          <div class="changePassword">
            <span class="Triangle"></span>
            <span class="changePasswordBtn" @click="centerDialogVisible1=true;">修改密码</span>
          </div>
        </div>
        <div class="logout" @click="logout">退出</div>
      </div>
    </el-row>
    <el-dialog
      :visible.sync="centerDialogVisible1"
      width="400px"
      class="password"
      @close="dialogClose"
      center>
      <div class="dialogTitle"><i class="el-icon-lock"></i>修改密码</div>
      <el-form :model="form" status-icon :rules="rules" size="medium" ref="passwordForm">
        <el-form-item prop="oldpass">
          <el-input :type="form.oldpassSee?'text':'password'" v-model="form.oldpass" placeholder="请输入原密码"></el-input>
          <img :src="form.oldpassSee?openImg:closeImg" @click="passSee('oldpassSee')">
        </el-form-item>
        <el-form-item prop="newpass">
          <el-input :type="form.newpassSee?'text':'password'" v-model="form.newpass" placeholder="请输入新密码"></el-input>
          <img :src="form.newpassSee?openImg:closeImg" @click="passSee('newpassSee')">
        </el-form-item>
        <el-form-item prop="checkPass">
          <el-input :type="form.checkPassSee?'text':'password'" v-model="form.checkPass" placeholder="请再次输入新密码"></el-input>
          <img :src="form.checkPassSee?openImg:closeImg" @click="passSee('checkPassSee')">
        </el-form-item>
      </el-form>
      <div class="changeBtn" @click="passwordChange">修改密码</div>
    </el-dialog>
    <router-view/>
  </div>
</template>

<script>
  import logoImg from "@/assets/top_logo.png";
  import personal from "@/assets/personal.png";
  import time from "@/assets/time.png";
  import news from "@/assets/news.png";
  import open from "@/assets/open_eyes.png";
  import close from "@/assets/close_eyes.png";
  import {parseTime,formatTime} from "@/utils/index";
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
        centerDialogVisible1:false,
        menuList:[],
        openImg: open,
        closeImg: close,
        logo:logoImg,
        time:time,
        news:news,
        toDay:'',
        personal:personal,
        messageNum: sessionStorage.getItem("messageNum")||0,
        rules: {
          newpass: [{ validator: validatePass, trigger: "blur" }],
          checkPass: [{ validator: validatePass2, trigger: "blur" }],
          oldpass: [{ validator: oldpass, trigger: "blur" }]
        },
        form: {
          oldpass: "",
          oldpassSee: false,
          newpass: "",
          newpassSee: false,
          checkPass: "",
          checkPassSee: false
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
          name:'project',
          url:['/workLog/project/page'],
          data:{
            index:'project',
            label:'项目管理'
          }
        },{
          name:'workPlan',
          url:['/workLog/workPlan/weekWorkPlan','/workLog/workPlan/workerPlanPage'],
          data:{
            index:'workPlan',
            label:'工作计划'
          }
        },{
          name:'daily',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'daily',
            label:'日报'
          }
        },{
          name:'weeky',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'weeky',
            label:'周报'
          }
        },{
          name:'month',
          url:['/workLog/myPage','/workLog/workerLogPage','/workLog/departmentLogPage'],
          data:{
            index:'month',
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
          if(location.href.indexOf('index')>-1){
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
      dialogClose() {
        this.$refs["passwordForm"].resetFields();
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
    height: 80px;
    line-height: 80px;
    padding: 0 40px;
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
    font-size: 18px;
    height: 100%;
    width: 100%;
    padding: 0 30px;
    display: flex;
    align-items: center;
    text-decoration: none;
    position: relative;
  }
  .el-row .el_menu_index li.is-active a span{
    position: absolute;
    bottom: 8px;
    width: 30px;
    height: 4px;
    background:rgba(252,202,70,1);
    border-radius:4px;
    left: 50%;
    margin-left: -15px;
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


  #main .head.el-row {
    padding: 0 40px;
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
  .username{
    position: relative;
  }
  .username .changePassword{
    position: absolute;
    background: #fff;
    height: 40px;
    width: 150px;
    bottom:-40px;
    left: -20px;
    box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 5px;
    display: none;
  }
  .username:hover .changePassword{
    display: flex;
  }
  .changePasswordBtn{
    width: 100px;
    font-size: 14px;
    line-height: 30px;
    height: 30px;
    background: #F56C6C;
    border-radius: 5px;
    cursor: pointer;
    z-index: 100;
  }
  .Triangle{
    position: absolute;
    top: -12px;
    border: 6px solid transparent;
    border-bottom-color:#FFF; 
    z-index: 100;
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
  #main .el_menu_index{
    position: absolute;
    height: 65px;
    top: 15px;
    box-sizing: border-box;
    border-radius: 10px 10px 0 0;
    border-bottom: none;
    overflow: hidden;
    display: flex;
    align-items: center;
    left: 50%;
    transform:translateX(-50%);
    background:linear-gradient(0deg,rgba(40,123,219,1) 0%,rgba(30,75,191,1) 100%);
  }
  #main .el-menu--horizontal>.el-menu-item.is-active{
    border-bottom: none;
    font-weight: 600;
  }

  .el-menu--horizontal>.el-menu-item:not(.is-disabled):focus, .el-menu--horizontal>.el-menu-item:not(.is-disabled):hover, .el-menu--horizontal>.el-submenu .el-submenu__title:hover{
    background: linear-gradient(0deg,rgba(40,123,219,1) 0%,rgba(30,75,191,1) 100%);
  }
  .dialogTitle{
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    color: #2F58CD;
    font-size: 16px;
    font-weight: 600;
  }
  .dialogTitle i{
    font-size: 22px;
    margin-right: 5px;
  }
  .password .el-form .el-form-item__content img{
    position: absolute;
    right: 30px;
  }
  .password .el-form .el-form-item__content input{
    background-color: #E5EFFF;
    border:none;
  }
  .password .changeBtn{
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
