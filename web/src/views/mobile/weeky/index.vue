<template>
  <div id="workPlan_m">
    <div class="content_title">
      <el-input placeholder="请输入内容" size="mini" v-model="page.keyword" prefix-icon="el-icon-search" class="input-with-select" @blur="keywordBlur">
        <el-select v-model="activeName" slot="prepend" placeholder="请选择" @change="handleClick">
          <el-option v-for="item in tabList" :label="item.label" :value="item.name" :key="item.name"></el-option>
        </el-select>
        <el-button slot="append" class="normal" @click="showFilter">
          <img :src="filterImg" alt="">
          筛选
        </el-button>
      </el-input>
    </div>
    <div class="content content_examine">
      <div class="content_cont" v-show="DailyList.length!=0" v-infinite-scroll="load"  :infinite-scroll-disabled="disabled">
        <div class="content_item" v-for="item in DailyList">
          <div class="content_item_title">
            <div class="item_title_pic">
              <span>{{item.userName}}</span>
            </div>
            <div class="item_title_info">
              <p class="info_name">{{getPicName(item)}}的周报</p>
              <p class="info_time">{{item.updateTime}}</p>
            </div>
          </div>
          <div class="content_item_cont">
            <p class="cont_title">本周主要工作：</p>
            <div v-for="item1 in item.logDetails" class="cont_info">                     
              <p class="logTitle">{{item1.projectName}}</p>
              <p class="logCont">{{item1.workLogContent}}</p>
            </div>
          </div>
          <div class="log_btn">
            <el-button size="mini" class="normal" round v-if="permission.indexOf('/workLog/{Id}')>-1&&(activeName=='myself'||activeName=='department')" @click="logEdit(item)">编辑</el-button>
          </div>
        </div>
        <p v-if="loading" class="prompt"><i class="el-icon-loading"></i> 加载中...</p>
        <p v-if="noMore" class="prompt">没有更多了</p>
      </div>
      <div class="noData" v-show="DailyList.length==0">
        暂无数据
      </div>
      <el-pagination
        @current-change="handleCurrentChange"
        :current-page="page.pageNo+1"
        :page-size="page.pageSize"
        layout="pager"
        :total="total">
      </el-pagination>
    </div>
    <div class="WriteLog departmentLog" @click="gotoWrite('department')" v-show="permission.indexOf('/workLog/department')>-1">
      <i class="el-icon-edit"></i>
      <span>部门日志</span>
    </div>
    <div class="WriteLog" @click="gotoWrite('personal')" v-show="permission.indexOf('/workLog/worker')>-1">
      <i class="el-icon-edit"></i>
      <span>写日志</span>
    </div>
    <div class="filter" v-show="isFilter">
      <div class="filter_title">
        <span class="back" @click="isFilter=false;"><i class="el-icon-arrow-left"></i></span>
        <span class="text">筛选</span>
        <span class="save" @click="saveClick">保存</span>
      </div>
      <div class="filter_cont">
        <el-date-picker
          size="mini"
          v-model="newWeek"
          type="week"
          format="yyyy 第 WW 周"
          @change="weekChange"
          placeholder="选择周">
        </el-date-picker>
        <el-input placeholder="筛选项过滤" size="medium" v-model="filterSearch" class="input-with-select" style="margin:20px 0;" v-show="permission.indexOf('/user/info/getDepTree')>-1&&(activeName=='getPersonal'||activeName=='getDepartment')">
          <el-button slot="append" icon="el-icon-search"></el-button>
        </el-input>
        <div class="logList_tree" v-show="permission.indexOf('/user/info/getDepTree')>-1&&(activeName=='getPersonal'||activeName=='getDepartment')">
          <p class="logList_tree_title">筛选查看人员</p>
          <el-tree :data="data" :props="defaultProps" ref="tree"
            show-checkbox
            node-key="id"
            @check="handleNodeClick"
            :filter-node-method="filterNode"
            :default-checked-keys="treeChecked">
            <template slot-scope="scope">
              <div><img :src="scope.data.code?usersImg:userImg" class="userIcon"><span>{{scope.data.name}}</span></div>
            </template>
          </el-tree>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import users from "@/assets/users.png";
  import user from "@/assets/user.png";
  import filterImg from "@/assets/filter.png";
export default {
  data(){
    return {
      activeName:"myself",
      isFilter:false,
      userImg:user,
      usersImg:users,
      filterImg:filterImg,
      newWeek:'',
      permission:[],
      departmentCode:sessionStorage.getItem("departmentCode")||'',
      departmentId:sessionStorage.getItem("departmentId")||'',
      page:{
        pageNo:0,
        pageSize:5,
        keyword:'',
        date:'',
        logCategory:'Weeky'
      },
      total:0,
      filterSearch:"",
      loading:false,
      noMore:false,
      tabList:[],
      DailyList:[],
      data:[],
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
  computed: {
    disabled () {
      return this.loading || this.noMore
    }
  },
  watch: {
    filterSearch(val) {
      this.$refs.tree.filter(val);
    }
  },
  mounted(){
    let permission=sessionStorage.getItem("permission")||'[]';
    this.permission=JSON.parse(permission);
    this.getTabs(permission);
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
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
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
              //this.dataChange(this.data);
            }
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
    weekChange(val){
      if(this.newWeek){
        this.page.date=this.getWeekOfYear(this.newWeek);
      }else{
        this.page.date='';
      }
    },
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
    handleNodeClick(a,b) {
      this.departmentChecked=[];
      for(let i=0;i<b.checkedNodes.length;i++){
        if(b.checkedNodes[i].code){
          this.departmentChecked.push(b.checkedNodes[i].id);
        }
      }
      this.loading=false;
      this.noMore=false;
      this.getDataList();
    },
    handleClick(index){
      this.loading=false;
      this.noMore=false;
      if(this.activeName=='getDepartment'||this.activeName=='getPersonal'){
        this.getDepTree(this.activeName);
      }else{
        this.page.pageNo=0;
        this.page.pageSize=5;
        this.getDataList();
      }
    },
    getDataList(type){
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
            if(response.data.data.elements.length<this.page.pageSize){
              this.noMore=true;
            }
            if(type=='push'){
              this.DailyList=this.DailyList.concat(response.data.data.elements);
            }else{
              this.DailyList=response.data.data.elements;
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    getPicName(item){
      if(this.activeName=='myself'){
        return '我';
      }else if(this.activeName=='department'||this.activeName=='getDepartment'){
        return item.departmentName;
      }else if(this.activeName=='getPersonal'){
        return item.userName;
      }
    },
    handleCurrentChange(val){
      this.page.pageNo=val-1;
      this.getDataList();
    },
    showFilter(){
      this.isFilter=true;
    },
    gotoWrite(type){
      this.$router.push({
        name: 'write',
        query: {
          contType: 'Weeky',
          type:type
        }
      })
    },
    logEdit(log){
      sessionStorage.setItem("logEdit",JSON.stringify(log.logDetails));
      let type='';
      if(this.activeName=='myself'){
        type='personal'
      }else if(this.activeName=='department'){
        type='department';
      }
      this.$router.push({
        name: 'write',
        query: {
          contType: 'daily',
          type:type,
          isEdit:'1'
        }
      })
    },
    keywordBlur(){
      if(this.page.keyword!=''){
        this.page.pageNo=0;
        this.page.pageSize=5;
        this.loading=false;
        this.noMore=false;
        this.getDataList();
      }
    },
    saveClick(){
      this.isFilter=false;
      this.page.pageNo=0;
      this.page.pageSize=5;
      this.loading=false;
      this.noMore=false;
      this.getDataList();
    },
    load(){
      this.loading = true;
      this.page.pageNo++;
      this.getDataList('push');
    }
  }
}
</script>
<style scoped>
#workPlan_m{
  height: calc(100% - 52px);
}
.content{
  height: calc(100% - 80px);
  padding: 10px;
  box-sizing: border-box;
  overflow: auto;
}
.content_title{
  height: 40px;
  background-color: #fff;
  position: relative;
  z-index: 100;
  display: flex;
  align-items: center;
  box-shadow:0px 1px 6px 0px rgba(24,30,60,0.2);
}
.content_examine{
  height: calc(100% - 40px);
  padding: 0;
  overflow: hidden;;
}
.content_cont{
  height: 100%;
  padding: 10px;
  box-sizing: border-box;
  overflow: auto;
}
.content_examine .el-pagination{
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  box-shadow:0px -1px 6px 0px rgba(24,30,60,0.2);
  position: relative;
  z-index: 100;
}
.content .content_item{
  width: 100%;
  margin-bottom: 10px;
  box-shadow:0px 2px 4px 0px rgba(24,30,60,0.2);
  background-color: #fff;
  border-radius: 5px;
  padding: 10px;
  box-sizing: border-box;
  position: relative;
}
.content_item_title{
  display: flex;
}
.item_title_pic{
  width: 80px;
}
.item_title_pic span{
  display: inline-block;
  line-height: 50px;
  width: 50px;
  background-color: #277ddb;
  border-radius: 50%;
  color: #fff;
  font-size: 14px;
}
.item_title_info .info_name{
  text-align: left;
  color: #212121;
  font-size: 15px;
  line-height: 30px;
}
.item_title_info .info_time{
  text-align: left;
  color: #BDBDBD;
  font-size: 12px;
  line-height: 30px;
}
.content_item_cont{
  text-align: left;
  font-size: 14px;
  line-height: 20px;
}
.content_item_noData{
  padding: 0;
  margin: 0;
  height: 50px;
  line-height: 50px;
  width: 100%;
  text-align: center;
  color: #999999;
}
.content_item_cont p{
  margin: 10px;
}
.filter{
  position: fixed;
  z-index: 100;
  bottom: 0;
  top: 0;
  width: 100%;
  text-align: left;
  background: #fff;
}
.filter_title{
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  text-align: center;
  color: #fff;
  background:linear-gradient(180deg,rgba(47,88,205,1) 0%,rgba(40,124,219,1) 100%);
}
.filter_title .back{
  position: absolute;
  top: 0;
  left: 0;
  font-size: 16px;
  font-weight: 600;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.filter_title .save{
  position: absolute;
  top: 0;
  right: 0;
  font-size: 14px;
  width: 60px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.filter_cont{
  height: calc(100% - 40px);
  padding: 20px;
  box-sizing: border-box;
}
#mobile .logList_tree{
  height: calc(100% - 80px);
}
.treeTitle{
  font-size: 14px;
  color: #212121;
}
.WriteLog{
  position: fixed;
  bottom: 60px;
  right: 20px;
  display: flex;
  flex-direction:column;
  align-items: center;
  justify-content: center;
  width:70px;
  height:70px;
  background:linear-gradient(0deg,rgba(255,180,63,1),rgba(255,196,38,1));
  box-shadow:0px 8px 16px 0px rgba(24,30,60,0.2);
  border-radius:50%;
  color: #fff;
  font-size: 14px;
}
.WriteLog .el-icon-edit{
  font-size: 20px;
  margin-bottom: 5px;
}
.departmentLog{
  bottom: 150px;
  background:linear-gradient(0deg,rgba(57,187,255,1),rgba(38,207,255,1));
}
.log_btn{
  position: absolute;
  right: 20px;
  top: 20px;
}
.content_week>p{
  line-height: 40px;
  color: #BDBDBD;
}
.dateTitle{
  color: #212121;
  font-size: 28px;
}
.el-menu-title li.el-menu-item{
  height: 40px;
  line-height: 40px;
  padding: 0 5px;
}
.el-menu.el-menu--horizontal.el-menu-title{
  border:none;
}
.content_examine .noData{
  width: calc(100% - 20px);
  height: calc(100% - 20px);
}
#mobile .logList_tree_title{
  color: #787878;
  margin-bottom:10px;
}
</style>
