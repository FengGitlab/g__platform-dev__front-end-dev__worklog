<template>
  <div id="daily">
    <div class="logList">
      <div class="logList_title">
        <el-tabs v-model="activeName" @tab-click="handleClick">
          <el-tab-pane v-for="item in tabList" :key="item.name" :name="item.name">
            <span slot="label"><i class="el-icon-date"></i> {{item.label}}</span>
          </el-tab-pane>
          <!-- <el-tab-pane name="myself" v-show="permission.indexOf('/workLog/myPage')>-1">
            <span slot="label"><i class="el-icon-date"></i> 我的日报</span>
          </el-tab-pane>
          <el-tab-pane name="department" v-show="permission.indexOf('/workLog/departmentLogPage')>-1">
            <span slot="label"><i class="el-icon-date"></i> 部门日报</span>
          </el-tab-pane>
          <el-tab-pane name="getPersonal" v-show="permission.indexOf('/workLog/workerLogPage')>-1">
            <span slot="label"><i class="el-icon-date"></i> 查阅个人日报</span>
          </el-tab-pane>
          <el-tab-pane name="getDepartment" v-show="permission.indexOf('/workLog/departmentLogPage')>-1">
            <span slot="label"><i class="el-icon-date"></i> 查阅部门日报</span>
          </el-tab-pane> -->
        </el-tabs>
        <el-input placeholder="请输入内容" size="mini" v-model="page.keyword" class="input-with-select">
          <el-button slot="append" icon="el-icon-search" @click="searchData"></el-button>
        </el-input>
        <el-date-picker
          size="mini"
          v-model="newWeek"
          type="week"
          format="yyyy 第 WW 周"
          @change="weekChange"
          placeholder="选择周">
        </el-date-picker>
      </div>
      <div class="logList_bottom">
        <div class="logList_tree" v-show="permission.indexOf('/user/info/getDepTree')>-1&&(activeName=='getPersonal'||activeName=='getDepartment')">
          <p class="logList_tree_title">筛选查看人员</p>
          <el-tree :data="data" :props="defaultProps"
          show-checkbox
          node-key="id"
          @check="handleNodeClick"
          :default-checked-keys="treeChecked">
            <template slot-scope="scope">
              <div><img :src="scope.data.code?usersImg:userImg" class="userIcon"><span>{{scope.data.name}}</span></div>
            </template>
          </el-tree>
        </div>
        <div class="logList_cont">
          <div class="logList_content" v-show="DailyList.length!=0">
            <div class="logList_item" v-for="(item,index) in DailyList">
              <div :class="isEdit&&index==activeList[0]?'logList_item_cont active':'logList_item_cont'">
                <div class="user_name">
                  <span>{{item.userName}}</span>
                </div>
                <div class="log_content">
                  <div class="log_title">{{getPicName(item)}}的周报</div>
                  <div class="log_time">{{timeChange(item.weekOfYear)}}</div>
                  <div class="log_cont">
                    <p>本周主要工作：</p>
                    <div v-for="item1 in item.logDetails" class="logItem">                     
                      <p class="logTitle">{{item1.projectName}}</p>
                      <p class="logCont">{{item1.workLogContent}}</p>
                    </div>
                  </div>
                </div>
                <div class="log_btn">
                  <el-button size="mini" class="recall" round v-if="permission.indexOf('/workLog/{Id}')>-1&&isEdit&&index==activeList[0]&&(activeName=='myself'||activeName=='department')" @click="isEdit=false;listData=[{}];">取消</el-button>
                  <el-button size="mini" class="normal" round v-else-if="permission.indexOf('/workLog/{Id}')>-1&&!(isEdit&&index==activeList[0])&&(activeName=='myself'||activeName=='department')" @click="edit(item,index)">编辑</el-button>
                </div>
              </div>
            </div>
          </div>
          <div class="noData" v-show="DailyList.length==0">
            暂无数据
          </div>
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="page.pageNo+1"
            :page-sizes="[5, 10, 20, 50,100]"
            :page-size="page.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total">
          </el-pagination>
        </div>
      </div>
    </div>
    <div class="editLog" v-show="(permission.indexOf('/workLog/worker')>-1&&activeName=='myself')||(permission.indexOf('/workLog/department')>-1&&activeName=='department')">
      <div class="editLog_title">
        <span class="title_text"><i class="el-icon-edit"></i> 写日志</span>
        <span class="title_time" v-if="isEdit">上次保存时间：{{activeData.data.updateTime}}</span>
      </div>
      <div class="edit_title">
        <span class="title_text">本周主要内容</span>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit" @click="merge">{{activeName=='myself'?'合并个人周报':'合并部门周报'}}</el-button>
      </div>
      <el-form ref="dailyForm" size="small">
        <div v-for="(item,index) in listData" class="dailyItem">
          <p style="margin:10px 0;text-align:left;font-size:14px;">
           <span>项目{{index+1}}</span>
           <span class="listDelete" v-show="listData.length!=1" @click="deleteList(index)"><i class="el-icon-delete"></i></span>
          </p>
          <el-form-item>
            <el-select v-model="item.projectIndex" filterable placeholder="请选择项目名称">
              <el-option
                v-for="(item1,index1) in options"
                :key="item1.id"
                :label="item1.projectName"
                :value="index1">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class='form-textarea'>
            <el-input v-model="item.workLogContent" type="textarea" placeholder="请输入内容"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <div class="bottom_btn">
        <el-button class="normal" size="mini" icon="el-icon-plus" round @click="addList">新增项目</el-button>
      </div>
      <div class="submit_btn">
        <el-button type="primary" size="medium" @click="addDaily">提交日志</el-button>
      </div>
    </div>
  </div>
</template>

<script>
  import users from "@/assets/users.png";
  import user from "@/assets/user.png";
export default {
  data(){
    return {
      userImg:user,
      usersImg:users,
      listData:[{}],
      tabList:[],
      activeName:"myself",
      loading:false,
      permission:[],
      newWeek:'',
      departmentCode:sessionStorage.getItem("departmentCode")||'',
      departmentId:sessionStorage.getItem("departmentId")||'',
      options:[],
      page:{
        pageNo:0,
        pageSize:5,
        keyword:'',
        date:'',
        logCategory:'Weeky'
      },
      total:0,
      DailyList:[],
      isEdit:false,
      activeData:{},
      activeList:[],
      data: [],
      defaultProps: {
        children: 'childrenList',
        label: 'name',
        value:'id'
      },
      treeChecked:[],
      userChecked:[],
      departmentChecked:[]
    }
  },
  mounted(){
    let permission=sessionStorage.getItem("permission")||'[]';
    this.permission=JSON.parse(permission);
    this.getTabs(permission);
    window.addEventListener("setItem", () => {
      this.departmentCode=sessionStorage.getItem("departmentCode");
      if(this.permission.indexOf('/workLog/project/list')>-1){
        this.getOptions();
      }
    });
    if(this.permission.indexOf('/workLog/project/list')>-1){
      this.getOptions();
    }
    if(this.permission.indexOf('/workLog/myPage')>-1){
      this.activeName='myself';
    }else if(this.permission.indexOf('/workLog/myDepartmentLog')>-1){
      this.activeName='department';
    }else if(this.permission.indexOf('/workLog/workerLogPage')>-1){
      this.activeName='getPersonal';
    }else if(this.permission.indexOf('/workLog/departmentLogPage')>-1){
      this.activeName='getDepartment';
    }
    if(this.activeName=='getDepartment'||this.activeName=='getPersonal'){
      this.getDepTree(this.activeName);
    }else if(this.activeName=='myself'||this.activeName=='department'){
      this.getDataList();
    }
  },
  methods:{
    getTabs(permission){
      this.tabList=[];
      let nemuData=[{
        name:'myself',
        label:'我的周报',
        url:'/workLog/myPage'
      },{
        name:'department',
        label:'部门周报',
        url:'/workLog/myDepartmentLog'
      },{
        name:'getPersonal',
        label:'查阅个人周报',
        url:'/workLog/workerLogPage'
      },{
        name:'getDepartment',
        label:'查阅部门周报',
        url:'/workLog/departmentLogPage'
      }];
      for(let i=0;i<nemuData.length;i++){
        if(permission.indexOf(nemuData[i].url)>-1){
          this.tabList.push(nemuData[i]);
        }
      }
    },
    timeChange(time){
      let _time=time+'';
      return _time.substring(0,4)+'年第'+_time.substring(4,6)+'周';
    },
    getDepTree(type){
      if(this.permission.indexOf('/user/info/getDepTree')==-1){
        return
      }
      this.treeChecked=[];
      this.userChecked=[];
      this.departmentChecked=[];
      this.$axios.get(this.$httpApi.getDepTree).then((response)=> {
          if(response.data.code=='100000'){
            this.data=[response.data.data];
            if(type=='getDepartment'||type=='getPersonal'){
              this.departmentDataChange(this.data);
            // }else if(type=='getPersonal'){
            //   this.dataChange(this.data);
            }
            this.page.pageNo=0;
            this.getDataList();
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    dataChange(data){
      for(let i=0;i<data.length;i++){
        if(data[i].accounts&&data[i].accounts.length>0){
          for(let a=0;a<data[i].accounts.length;a++){
            data[i].childrenList.push({
              id:data[i].accounts[a].id,
              name:data[i].accounts[a].username
            })
          }
        }
        if(data[i].code){
          this.departmentChecked.push(data[i].id);
        }else{
          this.userChecked.push(data[i].id);
        }
        if (data[i].childrenList && data[i].childrenList.length > 0) {
          this.dataChange(data[i].childrenList);
        }else{
          this.treeChecked.push(data[i].id);
          data[i].childrenList=null;
        }
      }
    },
    getOptions(){
      this.$axios.get(this.$httpApi.project.projectList, {
        params: {
          departmentCode: this.departmentCode
        }
      }).then((response)=> {
          this.loading = false;
          if(response.data.code=='100000'){
            this.options=response.data.data;
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    weekChange(val){
      if(this.newWeek){
        this.page.date=this.getWeekOfYear(this.newWeek);
      }else{
        this.page.date='';
      }
      this.page.pageNo=0;
      this.getDataList();
    },
    getWeekOfYear(date){
      var today = new Date(date);
      var firstDay = new Date(today.getFullYear(),0, 1);
      var dayOfWeek = firstDay.getDay(); 
      var spendDay= 1;
      if (dayOfWeek !=0) {
        spendDay=7-dayOfWeek+1;
      }
      firstDay = new Date(today.getFullYear(),0, spendDay);
      var d =Math.ceil((today.valueOf()- firstDay.valueOf())/ 86400000);
      var result =Math.ceil(d/7)+1;
      return today.getFullYear()+''+result;
    },
    getDataList(){
      let url;
      let pageData={
        pageNo:this.page.pageNo,
        pageSize:this.page.pageSize,
        keyword:this.page.keyword,
        date:this.page.date,
        logCategory:this.page.logCategory
      }
      if(this.activeName=='myself'){
        url=this.$httpApi.workLog.myPage;
      }else if(this.activeName=='department'){
        url=this.$httpApi.workLog.myDepartmentLog;
        //pageData.departmentIds=this.departmentId;
      }else if(this.activeName=='getPersonal'){
        // url=this.$httpApi.workLog.workerLogPage;
        // pageData.userIds=this.userChecked.toString();
        url=this.$httpApi.workLog.workerOfDepLogPage;
        pageData.departmentIds=this.departmentChecked.toString();
      }else if(this.activeName=='getDepartment'){
        url=this.$httpApi.workLog.departmentLogPage;
        pageData.departmentIds=this.departmentChecked.toString();
      }
      this.$axios.get(url, {
        params: pageData
      }).then((response)=> {
          this.loading = false;
          if(response.data.code=='100000'){
            this.DailyList=response.data.data.elements;
            this.total=response.data.data.totalElements;
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    addList(){
      this.listData.push({});
    },
    searchData(){
      this.page.pageNo=0;
      this.getDataList();
    },
    handleClick(val){
      this.listData=[{}];
      if(this.activeName=='getDepartment'||this.activeName=='getPersonal'){
        this.getDepTree(this.activeName);
      }else{
        this.page.pageNo=0;
        this.getDataList();
      }
    },
    departmentDataChange(data){
      for(let i=0;i<data.length;i++){
        if(data[i].code==this.departmentCode){
          this.departmentChecked.push(data[i].id);
          this.treeChecked.push(data[i].id);
          this.departmentChildrenChecked(data[i].childrenList);
        }
        if (data[i].childrenList && data[i].childrenList.length > 0) {
          this.departmentDataChange(data[i].childrenList);
        }else{
          //this.treeChecked.push(data[i].id);
          data[i].childrenList=null;
        }
      }
    },
    departmentChildrenChecked(data){
      for(let i=0;i<data.length;i++){
        this.departmentChecked.push(data[i].id);
        if(data[i].childrenList && data[i].childrenList.length > 0){
          this.departmentChildrenChecked(data[i].childrenList);
        }
      }
    },
    deleteList(index){
      this.listData.splice(index, 1);
    },
    addDaily(){
      let _json=[];
      for(let i=0;i<this.listData.length;i++){
        if(!this.listData[i].projectIndex&&!this.listData[i].workLogContent){
          this.$message({
            message: '项目'+(i+1)+'信息不全！',
            type: 'warning'
          });
          return 
        }else{
          if(this.listData[i].id){
            _json.push({
              id:this.listData[i].id,
              projectId:this.options[this.listData[i].projectIndex].id,
              projectName:this.options[this.listData[i].projectIndex].projectName,
              workLogContent:this.listData[i].workLogContent
            })
          }else{
            _json.push({
              projectId:this.options[this.listData[i].projectIndex].id,
              projectName:this.options[this.listData[i].projectIndex].projectName,
              workLogContent:this.listData[i].workLogContent
            })
          }
        }
      }
      let url=this.$httpApi.workLog.add;
      if(this.activeName=='department'){
        url=this.$httpApi.workLog.department;
      }
      let urlData={
        "logCategory":this.page.logCategory,
        "logDetails":_json
      };
      if(this.isEdit){
        url=this.$httpApi.workLog.edit+this.activeData.data.id;
        urlData.id=this.activeData.data.id;
      }
      this.$axios.post(url,urlData).then((response) => {
        if (response.data.code == '100000') {
          this.$message({
            message:this.isEdit?'编辑成功！':"提交成功！",
            type: "success"
          });
          this.isEdit=false;
          this.listData=[{}];
          this.getDataList();
        } else {
          this.$message({
            message: response.data.message,
            type: "error"
          });
        }
      })
    },
    handleNodeClick(a,b) {
      this.departmentChecked=[];
      this.userChecked=[];
      for(let i=0;i<b.checkedNodes.length;i++){
        if(b.checkedNodes[i].code){
          this.departmentChecked.push(b.checkedNodes[i].id);
        }else{
          this.userChecked.push(b.checkedNodes[i].id);
        }
      }
      this.page.pageNo=0;
      this.getDataList();
    },
    getScope(scope){
      console.log(scope);
    },
    dateChange(){
      this.page.pageNo=0;
      this.getDataList();
    },
    edit(data,index){
      this.listData=[];
      this.activeList=[index];
      this.isEdit=true;
      this.activeData={
        data:data
      }
      for(let i=0;i<data.logDetails.length;i++){
        this.listData.push({
          id:'',
          projectIndex:'',
          workLogContent:''
        });
        for(let a=0;a<this.options.length;a++){
          if(data.logDetails[i].projectId==this.options[a].id){
            this.listData[i].id=data.logDetails[i].id;
            this.listData[i].projectIndex=a;
            this.listData[i].workLogContent=data.logDetails[i].workLogContent;
          }
        }
      }
      if(this.listData.length==0){
        this.listData=[{
          projectIndex:'',
          workLogContent:''
        }];
      }
    },
    merge(){
      if(this.activeName=='department'){
        this.departmentMerge();
        return;
      }
      this.$axios.get(this.$httpApi.workLog.mergeWorkerLog,{params:{logCategory:this.page.logCategory}}).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.length==0){
              this.$message({
                message:'本周日志为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'warning'
            });
          }
      });
    },
    departmentMerge(){
      this.$axios.get(this.$httpApi.workLog.mergeDepartmentLog,{params:{logCategory:this.page.logCategory}}).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.length==0){
              this.$message({
                message:'本周日志暂无！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'warning'
            });
          }
      });
    },
    handleSizeChange(val){
      this.page.pageSize=val;
      this.page.pageNo=0;
      this.getDataList();
    },
    handleCurrentChange(val){
      this.page.pageNo=val-1;
      this.getDataList();
    },
    getPicName(item){
      if(this.activeName=='myself'){
        return '我';
      }else if(this.activeName=='department'||this.activeName=='getDepartment'){
        return item.departmentName;
      }else if(this.activeName=='getPersonal'){
        return item.userName;
      }
    }
  }
}
</script>
<style scoped>
#daily{
  width: 100%;
  height:calc(100% - 80px);
  display: flex;
  justify-content: flex-end;
}
.editLog{
  position: relative;
  width: 500px;
  height: 100%;
  background-color: #fff;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
  padding: 0 20px;
  box-sizing: border-box;
}
.editLog_title{
  height: 50px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  font-size: 14px;
  color: rgb(189,189,189);
}
.title_text{
  font-size: 16px;
  color: #277ddb;
  position: absolute;
  left: 0;
  font-weight: 600;
  top: 50%;
  transform: translate(0, -50%);
}
.title_text .el-icon-edit{
  font-size: 20px;
}
.edit_title{
  height: 40px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
}
.edit_title .title_text{
  font-size: 16px;
  color: #212121;
  font-weight: 400;
}
</style>

<style>
.edit_title .el-icon-download{
  font-size: 20px;
  font-weight: 600;
}
#daily .el-form-item .el-select {
  width: 100%;
}
.dailyItem{
  padding-bottom: 10px;
  border-bottom: 1px solid #ddd;
}
#daily .el-form .form-textarea .el-form-item__content{
  height: auto;
}
#daily .el-form .form-textarea .el-textarea__inner{
  font-size: 14px;
}
.bottom_btn{
  margin-top: 15px;
}
.submit_btn{
  position: absolute;
  width: calc(100% - 40px);
  bottom:20px;
}
.submit_btn .el-button{
  width: 100%;
}
#daily .el-form{
  max-height:calc(100% - 200px);
  overflow: auto;
}
#daily .logList{
  flex:1;
  height: 100%;
  padding: 10px 20px;
  box-sizing: border-box;
}
.logList_title{
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 50px;
}
.logList_title .input-with-select{
  width: 200px;
  margin-right: 15px;
}

.logList_title .el-tabs{
  position: absolute;
  left:30px;
}
.logList_title .el-tabs .el-tabs__header{
  margin: 0;
}
#daily .logList_item_cont{
  position: relative;
  width: 97%;
  background-color: #fff;
  text-align: left;
  border-radius: 5px;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
  padding: 20px 10px;
  margin: 10px auto;
  display: flex;
  justify-content: flex-start;
}
#daily .logList_item_cont.active{
  background-color: #ECF5FF;
}
.log_btn{
  position: absolute;
  right: 20px;
  top: 20px;
}
.user_name{
  width: 80px;
  display: flex;
  justify-content: center;
}
.user_name span{
  width: 50px;
  height: 50px;
  background-color: #277ddb;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  color: #fff;
}
.log_title{
  height: 30px;
  line-height: 30px;
}
.log_time{
  font-size: 12px;
  height: 24px;
  line-height: 24px;
  color: #666;
}
.log_cont{
  margin-top: 10px;
  line-height: 18px;
}
.log_cont p{
  margin-bottom: 10px;
  line-height: 20px;
}
.listDelete{
  float: right;
  font-size: 16px;
  color: #F56C6C;
  cursor: pointer;
}
.logList_bottom{
  display: flex;
  justify-content: flex-start;
  height: calc(100% - 50px);
}
#main .logList_tree{
  width: 300px;
}
.logList_cont{
  position: relative;
  height:100%;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  padding-bottom: 50px;
}
.logList_content{
  height: 100%;
  overflow: auto;
}
#main .logList_tree{
  background-color: #fff;
  border-radius: 5px;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
  height: calc(100% - 20px);
  margin: 10px 5px;
  overflow: auto;
}
#main .logList_tree_title{
  height: 40px;
  line-height: 40px;
  text-align: left;
  padding: 0 20px;
}
</style>

