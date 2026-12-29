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
    <div class="content" v-show="activeName=='workPlan'">
      <div class="content_week"  v-for="(item,index) in essayData">
        <p>{{weekTextChange(index)}}</p>
          <div class="content_item" v-for="(item1,index1) in item">
            <div class="content_item_title">
              <span class="dateTitle">{{index1}}</span>
            </div>
            <div class="content_item_cont" v-if="item1">
              <p class="cont_title">本日工作计划：</p>
              <div v-for="(item2,index2) in item1.planDetails" class="cont_info">                     
                <p class="logTitle">{{item2.projectName}}</p>
                <p class="logCont">{{item2.workLogContent}}</p>
              </div>
            </div>
            <dir class="content_item_noData" v-else>
              <div class="noPlan">暂无工作计划</div>
            </dir>
            <div class="log_btn" v-if="item1">
              <el-button size="mini" class="normal" round v-if="permission.indexOf('/workLog/workPlan/{id}')>-1" @click="logEdit(item1)">编辑</el-button>
            </div>
          </div>
      </div>
    </div>
    <div class="content content_examine" v-show="activeName=='examine'">
      <div class="content_cont" v-show="DailyList.length!=0"  v-infinite-scroll="load"  :infinite-scroll-disabled="disabled">
        <div class="content_item" v-for="item in DailyList">
          <div class="content_item_title">
            <div class="item_title_pic">
              <span>{{item.userName}}</span>
            </div>
            <div class="item_title_info">
              <p class="info_name">{{item.userName}}的工作计划</p>
              <p class="info_time">{{item.updateTime}}</p>
            </div>
          </div>
          <div class="content_item_cont">
            <p class="cont_title">本日工作计划：</p>
            <div v-for="item1 in item.planDetails" class="cont_info">                     
              <p class="logTitle">{{item1.projectName}}</p>
              <p class="logCont">{{item1.workLogContent}}</p>
            </div>
          </div>
        </div>
        <p v-if="loading" class="prompt"><i class="el-icon-loading"></i> 加载中...</p>
        <p v-if="noMore" class="prompt">没有更多了</p>
      </div>
      <div class="noData" v-show="DailyList.length==0">
        暂无数据
      </div>
      <!-- <el-pagination
        @current-change="handleCurrentChange"
        :current-page="listPage.pageNo+1"
        :page-size="listPage.pageSize"
        layout="pager"
        :total="total">
      </el-pagination> -->
    </div>
    <div class="WriteLog" @click="gotoWrite('personal')" v-show="permission.indexOf('/workLog/worker')>-1">
      <i class="el-icon-edit"></i>
      <span>写日志</span>
    </div>
    <div class="filter" v-show="isFilter">
      <div class="filter_title">
        <span class="back" @click="isFilter=false;"><i class="el-icon-arrow-left"></i></span>
        <span class="text">筛选</span>
        <span class="save" @click="isFilter=false;changeList();">保存</span>
      </div>
      <div class="filter_cont">
        <el-date-picker
          v-show="activeName=='workPlan'"
          size="medium"
          v-model="newWeek"
          type="week"
          format="yyyy 第 WW 周"
          @change="weekChange"
          placeholder="选择周">
        </el-date-picker>
        <el-date-picker
          v-show="activeName!='workPlan'"
          size="medium"
          v-model="listPage.date"
          type="date"
          value-format="yyyy-MM-dd"
          @change="dateChange"
          placeholder="选择日期">
        </el-date-picker>
        <el-input placeholder="请输入内容" size="medium" v-model="filterSearch" class="input-with-select" style="margin:20px 0;" v-show="permission.indexOf('/user/info/getDepTree')>-1&&activeName=='examine'">
          <el-button slot="append" icon="el-icon-search"></el-button>
        </el-input>
        <div class="logList_tree" v-show="permission.indexOf('/user/info/getDepTree')>-1&&activeName=='examine'">
          <p class="logList_tree_title">
            筛选查看人员
          </p>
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
      activeName:"",
      isFilter:false,
      userImg:user,
      usersImg:users,
      filterImg:filterImg,
      departmentCode:sessionStorage.getItem("departmentCode")||'',
      departmentId:sessionStorage.getItem("departmentId")||'',
      permission:[],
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
      total:0,
      newWeek:new Date(),
      filterSearch:"",
      loading:false,
      noMore:false,
      tabList:[],
      essayData:[],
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
  mounted(){
    let permission=sessionStorage.getItem("permission")||'[]';
    this.permission=JSON.parse(permission);
    this.getTabs(permission);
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
  methods:{
    weekChange(val){
      if(this.newWeek){
        this.page.week=this.getWeekOfYear(this.newWeek);
      }else{
        this.page.week=this.getWeekOfYear(new Date());
      }
    },
    dateChange(){
      this.listPage.pageNo=0;
      this.getDataList();
    },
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
    gotoWrite(type){
      this.$router.push({
        name: 'write',
        query: {
          contType: 'workPlan',
          type:type
        }
      })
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
            this.departmentDataChange(this.data);
            this.getDataList();
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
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
          this.treeChecked.push(data[i].id);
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
    weekTextChange(time){
      let _time=time+'';
      return _time.substring(0,4)+'年第'+_time.substring(4,6)+'周';
    },
    handleClick(index){
      this.activeName=index;
      if(index=='workPlan'){
        this.getToWeekData();
      }else if(index=='examine'){
        this.listPage.pageNo=0;
        this.listPage.pageSize=5;
        this.loading=false;
        this.noMore=false;
        this.getDepTree();
      }
    },
    showFilter(){
      this.isFilter=true;
    },
    handleCurrentChange(val){
      this.listPage.pageNo=val-1;
      this.getDataList();
    },
    logEdit(log){
      sessionStorage.setItem("logEdit",JSON.stringify(log.planDetails));
      sessionStorage.setItem("activeData",JSON.stringify({
        id:log.id,
        time:log.createTime
      }));
      let type='personal';
      this.$router.push({
        name: 'write',
        query: {
          contType: 'workPlan',
          type:type,
          isEdit:'1'
        }
      })
    },
    changeList(){
      if(this.activeName=='workPlan'){
        this.getToWeekData();
      }else if(this.activeName=='examine'){
        this.listPage.pageNo=0;
        this.listPage.pageSize=5;
        this.loading=false;
        this.noMore=false;
        this.getDataList();
      }
    },
    getDataList(type){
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
            if(response.data.data.elements.length<this.listPage.pageSize){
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
    keywordBlur(){
      if(this.activeName=='examine'&&this.page.keyword!=''){
        this.listPage.pageNo=0;
        this.listPage.pageSize=5;
        this.loading=false;
        this.noMore=false;
        this.getDataList();
      }
    },
    load(){
      this.loading = true;
      this.page.pageNo++;
      console.log(1);
      if(this.activeName=='examine'){
        this.getDataList('push');
      }
    }
  }
}
</script>
<style scoped>
#workPlan_m{
  height: calc(100% - 52px);
}
.content{
  height: calc(100% - 40px);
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
</style>
