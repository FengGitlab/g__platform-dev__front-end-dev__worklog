<template>
  <div id="workPlan">
    <div class="logList">
      <div class="logList-title">
        <el-tabs v-model="activeName" @tab-click="handleClick">
          <el-tab-pane v-for="item in tabList" :key="item.name" :name="item.name">
            <span slot="label"><i class="el-icon-date"></i> {{item.label}}</span>
          </el-tab-pane>
        </el-tabs>
        <!-- <el-input placeholder="请输入搜索内容" size="mini" v-model="page.keyword" class="input-with-select">
          <el-button slot="append" type="primary" size="mini" icon="el-icon-search" @click="searchData"></el-button>
        </el-input> -->
        <el-date-picker
          v-show="activeName=='workPlan'"
          size="mini"
          v-model="newWeek"
          type="week"
          format="yyyy 第 WW 周"
          @change="weekChange"
          placeholder="选择周">
        </el-date-picker>
        <el-date-picker
          v-show="activeName!='workPlan'"
          size="mini"
          v-model="listPage.date"
          type="date"
          value-format="yyyy-MM-dd"
          @change="dateChange"
          placeholder="选择日期">
        </el-date-picker>
      </div>
      <div class="calendar" v-show="activeName=='workPlan'">
        <div class="logList_title">
          <div class="place"></div>
          <div class="week_list">
            <div class="week_item danger">日</div>
            <div class="week_item">一</div>
            <div class="week_item">二</div>
            <div class="week_item">三</div>
            <div class="week_item">四</div>
            <div class="week_item">五</div>
            <div class="week_item danger">六</div>
          </div>
        </div>
        <div class="logList_cont">
          <div class="logList_item" v-for="(item,index,a) in essayData">
            <div class="logList_item_time">
              <p>{{index.substring(0,4)}}年</p>
              <p>第{{index.substring(4,6)}}周</p>
            </div>
            <div class="logList_item_weekList">
              <div class="logList_item_weekItem" v-for="(_item,index1,n) in item">
                <div :class="isEdit&&a==activeList[0]&&n==activeList[1]?'logList_item_weekItem_cont active':'logList_item_weekItem_cont'">
                  <div :class="n==0||n==6?'weekItem_date holiday':'weekItem_date'">
                    {{index1}}
                  </div>
                  <div class="weekItem_cont" v-if="_item">
                    <p>今日主要工作：</p>
                    <div v-for="item1 in _item.planDetails" class="logItem">                     
                      <p class="logTitle">{{item1.projectName}}</p>
                      <p class="logCont">{{item1.workLogContent}}</p>
                    </div>
                  </div>
                  <div class="weekItem_btn" v-if="_item">
                    <el-button size="mini" class="recall" round v-if="isEdit&&a==activeList[0]&&n==activeList[1]" v-show="permission.indexOf('/workLog/workPlan/{id}')>-1" @click="isEdit=false;listData=[{}];">取消</el-button>
                    <el-button size="mini" class="normal" round v-else v-show="permission.indexOf('/workLog/workPlan/{id}')>-1" @click="edit(_item,index1,a,n)">编辑</el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="examine" v-show="activeName!='workPlan'">
        <div class="logList_bottom">
          <div class="logList_tree" v-show="permission.indexOf('/user/info/getDepTree')>-1">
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
                <div class="logList_item_cont">
                  <div class="user_name">
                    <span>{{item.userName}}</span>
                  </div>
                  <div class="log_content">
                    <div class="log_title">{{item.userName}}的工作计划</div>
                    <div class="log_time">{{item.updateTime}}</div>
                    <div class="log_cont">
                      <p>今日工作计划：</p>
                      <div v-for="item1 in item.planDetails" class="logItem">                     
                        <p class="logTitle">{{item1.projectName}}</p>
                        <p class="logCont">{{item1.workLogContent}}</p>
                      </div>
                    </div>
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
              :current-page="listPage.pageNo+1"
              :page-sizes="[5, 10, 20, 50,100]"
              :page-size="listPage.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total">
            </el-pagination>
          </div>
        </div>
      </div>
    </div>
    <div class="editLog" v-show="activeName=='workPlan'&&permission.indexOf('/workLog/workPlan/worker')>-1">
      <div class="editLog_title">
        <span class="title_text"><i class="el-icon-edit"></i> 写工作计划</span>
        <span class="title_time" v-if="isEdit">上次保存时间：{{activeData.data.updateTime}}</span>
      </div>
      <div class="edit_title">
        <span class="title_text">{{isEdit?activeData.time:'今日'}}工作计划</span>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit&&permission.indexOf('/workLog/lastWorkLog')>-1" @click="importPlan">导入昨日日报</el-button>
      </div>
      <el-form ref="dailyForm" size="small">
        <div v-for="(item,index) in listData" class="dailyItem">
          <p style="margin:10px 0;text-align:left;font-size:14px;">
           <span>项目{{index+1}}</span>
           <span class="listDelete" v-show="listData.length!=1" @click="deleteList(item,index)"><i class="el-icon-delete"></i></span>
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
        <el-button type="primary" size="medium" @click="addDaily">{{isEdit?'编辑':'提交'}}工作计划</el-button>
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
      listData:[{
          projectIndex:'',
          workLogContent:''
      }],
      tabList:[],
      page:{
        pageSize:'20',
        pageNo:0,
        keyword:'',
        week:''
      },
      listPage:{
        pageNo:0,
        pageSize:5,
        keyword:'',
        date:''
      },
      permission:[],
      essayData:{
        '201919':{
          '04/18':null,
          '04/19':null,
          '04/20':null,
          '04/21':null,
          '04/22':null,
          '04/23':null,
          '04/24':null
        }
      },
      total:0,
      activeName:"workPlan",
      newWeek:new Date(),
      loading:false,
      departmentCode:sessionStorage.getItem("departmentCode"),
      departmentId:sessionStorage.getItem("departmentId"),
      options:[],
      isEdit:false,
      activeData:{},
      activeList:[],
      DailyList:[],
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
    this.page.week=this.getWeekOfYear(this.newWeek);
    if(this.permission.indexOf('/workLog/workPlan/weekWorkPlan')>-1){
      this.activeName='workPlan';
    }else{
      this.activeName='examine';
    }
    if(this.activeName=='workPlan'){
      this.getToWeekData();
    }else if(this.activeName=='examine'){
      this.getDepTree();
    }
  },
  methods:{
    getDepTree(){
      if(this.permission.indexOf('/user/info/getDepTree')==-1){
        return
      }
      this.$axios.get(this.$httpApi.getDepTree).then((response)=> {
          if(response.data.code=='100000'){
            this.data=[response.data.data];
            this.departmentDataChange(this.data);
            this.listPage.pageNo=0;
            this.getDataList();
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    getTabs(permission){
      this.tabList=[];
      let nemuData=[{
        name:'examine',
        label:'查阅计划',
        url:'/workLog/workPlan/workerPlanPage'
      },{
        name:'workPlan',
        label:'工作计划',
        url:'/workLog/workPlan/weekWorkPlan'
      }];
      for(let i=0;i<nemuData.length;i++){
        if(permission.indexOf(nemuData[i].url)>-1){
          this.tabList.push(nemuData[i]);
        }
      }
    },
    departmentDataChange(data){
      for(let i=0;i<data.length;i++){
        if(data[i].code==this.departmentCode){
          this.treeChecked.push(data[i].id);
          this.departmentChecked.push(data[i].id);
          this.departmentChildrenChecked(data[i].childrenList);
        }
        if (data[i].childrenList && data[i].childrenList.length > 0) {
          this.departmentDataChange(data[i].childrenList);
        }else{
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
    addList(){
      this.listData.push({
          projectIndex:'',
          workLogContent:''
      });
    },
    getToWeekData(){
      this.$axios.get(this.$httpApi.workPlan.weekWorkPlan, {
        params: {
          pageSize: this.page.pageSize,
          pageNo: this.page.pageNo,
          weekOfYear:this.page.week
        }
      }).then((response)=> {
          if(response.data.code=='100000'){
            this.essayData=response.data.data;
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    getDataList(){
      let pageData={
        pageNo:this.listPage.pageNo,
        pageSize:this.listPage.pageSize,
        keyword:this.listPage.keyword,
        date:this.listPage.date,
        departmentIds:this.departmentChecked.toString()
      }
      this.$axios.get(this.$httpApi.workPlan.workerPlanPage, {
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
    searchData(){
      if(this.activeName=='workPlan'){
        this.getToWeekData();
      }else if(this.activeName=='examine'){
        this.listPage.pageNo=0;
        this.getDataList();
      }
    },
    handleClick(){
      if(this.activeName=='workPlan'){
        this.getToWeekData();
      }else if(this.activeName=='examine'){
        this.getDepTree();
      }
    },
    deleteList(item,index){
      if(item.id){
        this.$axios.delete(this.$httpApi.workPlan.delete+item.id, {
        params: {
          detailId:item.id
        }
        }).then((response)=> {
            if(response.data.code=='100000'){
              this.listData.splice(index, 1);
            }else{
              this.$message({
                message:response.data.message,
                type: 'warning'
              });
            }
        });
      }else{
        this.listData.splice(index, 1);
      }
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
      let url=this.$httpApi.workPlan.add;
      let urlData=_json;
      if(this.isEdit){
        url=this.$httpApi.workPlan.edit+this.activeData.data.id;
      }
      this.$axios.post(url,urlData).then((response) => {
        if (response.data.code == '100000') {
          this.$message({
            message:this.isEdit?'编辑成功！':"提交成功！",
            type: "success"
          });
          this.isEdit=false;
          this.listData=[{}];
          this.getToWeekData();
        } else {
          this.$message({
            message: response.data.message,
            type: "warning"
          });
        }
      })
    },
    importPlan(){
      this.$axios.get(this.$httpApi.workLog.lastWorkLog).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.logDetails.length==0){
              this.$message({
                message:'昨天日志为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.logDetails.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data.logDetails[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data.logDetails[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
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
    weekChange(val){
      if(this.newWeek){
        this.page.week=this.getWeekOfYear(this.newWeek);
      }else{
        this.page.week=this.getWeekOfYear(new Date());
      }
      this.getToWeekData();
    },
    edit(data,time,a,n){
      this.listData=[];
      this.activeList=[a,n];
      this.isEdit=true;
      this.activeData={
        time:time,
        data:data
      }
      for(let i=0;i<data.planDetails.length;i++){
        this.listData.push({
          id:'',
          projectIndex:'',
          workLogContent:''
        });
        for(let a=0;a<this.options.length;a++){
          if(data.planDetails[i].projectId==this.options[a].id){
            this.listData[i].id=data.planDetails[i].id;
            this.listData[i].projectIndex=a;
            this.listData[i].workLogContent=data.planDetails[i].workLogContent;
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
    handleSizeChange(val){
      this.listPage.pageSize=val;
      this.listPage.pageNo=0;
      this.getDataList();
    },
    handleCurrentChange(val){
      this.listPage.pageNo=val-1;
      this.getDataList();
    },
    dateChange(){
      this.listPage.pageNo=0;
      this.getDataList();
    },
    handleNodeClick(a,b) {
      this.departmentChecked=[];
      for(let i=0;i<b.checkedNodes.length;i++){
        if(b.checkedNodes[i].code){
          this.departmentChecked.push(b.checkedNodes[i].id);
        }
      }
      this.listPage.pageNo=0;
      this.getDataList();
    }
  }
}
</script>
<style scoped>
#workPlan{
  width: 100%;
  height:calc(100% - 80px);
  overflow: hidden;
  display: flex;
}
.editLog{
  float: right;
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
#workPlan .el-form-item .el-select {
  width: 100%;
}
.dailyItem{
  padding-bottom: 10px;
  border-bottom: 1px solid #ddd;
}
#workPlan .el-form .form-textarea .el-form-item__content{
  height: auto;
}
#workPlan .el-form .form-textarea .el-textarea__inner{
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
#workPlan .el-form{
  max-height:calc(100% - 200px);
  overflow: auto;
}
#workPlan .logList{
  display: inline-block;
  flex: 1;
  height: 100%;
  padding: 10px 20px;
  box-sizing: border-box;
}
.logList-title{
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 50px;
}
.logList-title .input-with-select{
  width: 170px;
  margin-right: 15px;
}
#main #workPlan .logList-title .el-date-editor{
  width: 150px;
}
.logList-title .el-tabs{
  position: absolute;
  left:30px;
}
.logList-title .el-tabs .el-tabs__header{
  margin: 0;
}
#workPlan .logList_cont{
  height: calc(100% - 150px);
  overflow: auto;
  padding-bottom: 50px;
}
.logList_title{
  width: calc(100% - 10px);
}
#workPlan .logList_item{
  width: calc(100% - 10px);
  margin: 0 10px 0 0;
  display: flex;
  justify-content: flex-start;
}
#workPlan .examine .logList_item{
  margin: 0 10px;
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
.logList_title{
  height: 60px;
}
#workPlan .logList_title,#workPlan .logList_item{
  display: flex;
  justify-content: flex-start;
}
#workPlan .logList_item{
  height: 100%;
}
.logList_title .place,.logList_item_time{
  width: 100px;
  text-align: left;
  color: #787878;
  font-size: 14px;
}
.logList_item_time p{
  line-height: 30px;
}
.logList_title .week_list,.logList_item_weekList{
  display: flex;
  width: 100%;
  justify-content: flex-start;
}
.logList_title .week_list{
  font-weight: 600;
  line-height: 60px;
  font-size: 16px;
}
.logList_item_weekList{
  background-color: #fff;
  text-align: left;
  border-radius: 5px;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
}
.week_list .week_item{
  width: calc(100% / 7);
}
.logList_item_weekList .logList_item_weekItem{
  width: calc(100% / 7);
  border-right: 1px solid #e6e6e6;
  position: relative;
}
.weekItem_date{
  text-align: center;
  font-size: 24px;
  color: #787878;
  padding-bottom:15px;
  border-bottom: 1px solid #e6e6e6;
  margin-bottom: 10px;
}
.weekItem_date.holiday{
  color: #F56C6C;
}
.weekItem_cont{
  height: calc(100% - 100px);
  overflow: auto;
  font-size: 13px;
  color: #212121;
  line-height: 22px;
}
.weekItem_cont p{
  margin-bottom: 10px;
}
.weekItem_btn{
  margin-top: 10px;
  text-align: center;
}
.logList_item_weekItem_cont{
  height: 100%;
  padding: 15px;
  box-sizing: border-box;
}
.logList_item_weekItem_cont.active{
  background-color: #ECF5FF;
}
.calendar{
  height: 100%;
}
.logList_bottom{
  display: flex;
  justify-content: flex-start;
  position: relative;
  height: calc(100% - 50px);
}
#workPlan .examine .logList_bottom{
  overflow: hidden;
}
#main .logList_tree{
  width: 300px;
}
#workPlan .examine .logList_cont{
  position: relative;
  height:100%;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  padding-bottom: 50px;
}
#workPlan .examine .logList_content{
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
.examine{
  height: 100%;
}
.examine .logList_item_cont{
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
#workPlan .examine .logList_item{
  height:auto;
}
</style>

