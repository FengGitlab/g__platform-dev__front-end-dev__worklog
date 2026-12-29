<template>
  <div class="app-container">
    <div class="filter-container">
      <el-select v-model="page.searchType" clearable placeholder="请选择搜索栏目">
        <el-option v-for="item in options" :key="item.value" :label="item.label" v-show="!item.hide" :value="item.value">
        </el-option>
      </el-select>
      <el-input placeholder="请输入搜索内容" style="width: 200px;" v-model="page.searchValue" clearable @keyup.enter.native="getDataList" />
      <el-button type="primary" icon="el-icon-search" @click="getDataList">搜索</el-button>
      <!-- <el-button type="success" icon="el-icon-plus" @click="dialogTitle='添加';centerDialogVisible = true;">添加</el-button> -->
      <el-button type="danger " icon="el-icon-delete" @click="deleteData">删除</el-button>
    </div>
    <div class="table-container">
      <el-table :data="tableData" class="listTable" size="mini" @row-dblclick="dataChange" v-loading="loading"
        @selection-change="handleSelectionChange" border style="width: 100%">
        <el-table-column type="selection" width="55" align="center">
        </el-table-column>
        <el-table-column label="序号" type="index" align="center">
        </el-table-column>
        <el-table-column v-for="item in options" :key="item.value" :prop="item.value" :label="item.label" :formatter="formatDate"
          align="center">
        </el-table-column>
        <el-table-column label="操作" align="center">
          <template slot-scope="scope">
            <el-button type="primary " size="mini" @click="dataChange(scope.row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination background layout="total, sizes, prev, pager, next, jumper" :page-size="page.pageSize" :total="total" :page-sizes="[20,50,100, 500, 1000,5000]"
      @current-change="currentChange" @size-change="handleSizeChange">
    </el-pagination>
    <el-dialog :title="dialogTitle" :visible.sync="centerDialogVisible" width="900px" @close="dialogClose" class="addDataDialog"
      center>
      <el-form label-position="right" label-width="90px" :model="dataBody" size="small">
        <el-form-item label="用户名称" class="formItem2">
          <el-select
            v-model="dataBody.userName"
            filterable
            remote
            reserve-keyword
            placeholder="请输入用户名"
            :remote-method="remoteMethod"
            :loading="userLoading">
            <el-option
              v-for="item in userList"
              :key="item.value"
              :label="item.username"
              :value="item.username">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日志类型" class="formItem2 formItem2-2">
          <el-radio-group v-model="dataBody.logType">
            <el-radio label="Worker">个人日志</el-radio>
            <el-radio label="Department">部门日志</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="日志类型" class="formItem2">
          <el-radio-group v-model="dataBody.logCategory">
            <el-radio label="Daily">日报</el-radio>
            <el-radio label="Weeky">周报</el-radio>
            <el-radio label="Month">月报</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序字段" class="formItem2 formItem2-2">
          <el-input v-model="dataBody.orderRank"></el-input>
        </el-form-item>
        <el-form-item label="是否禁用" class="formItem2">
          <el-select v-model="dataBody.disable" placeholder="请选择">
            <el-option label="否" :value='false'></el-option>
            <el-option label="是" :value='true'></el-option>
          </el-select>
        </el-form-item>
        <el-table :data="logList" class="listTable" style="width: 100%" size="mini">
          <el-table-column width="50" label="删除" align="center">
            <template slot-scope="scope">
              <i v-show="logList.length>1" class="el-icon-remove-outline" @click="listDelete(scope.$index)"></i>
            </template>
          </el-table-column>
          <el-table-column type="index" width="50" label="序号" align="center">
          </el-table-column>
          <el-table-column prop="date" label="项目名称" width="220" align="center">
            <template slot-scope="scope">
              <el-select v-model="scope.row.projectId" size="small" placeholder="请选择项目">
                <el-option
                  v-for="item in projectList"
                  :key="item.id"
                  :label="item.projectName"
                  :value="item.id">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="编写时间" width="180" align="center">
            <template slot-scope="scope">
              <el-date-picker
                size="small"
                v-model="scope.row.detailDate"
                type="date"
                value-format="timestamp"
                placeholder="选择日期">
              </el-date-picker>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="工作内容" align="center">
            <template slot-scope="scope">
              <el-input v-model="scope.row.workLogContent" size="small" type="textarea" :rows="2" placeholder="工作内容"></el-input>
            </template>
          </el-table-column>
        </el-table>
        <p class="addBtn">
          <el-button type="text" icon="el-icon-circle-plus-outline" size="medium" @click="addLogList()">新增日志信息</el-button>
        </p>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="addData">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
  import {
    parseTime,
    formatTime
  } from "@/utils/index";
  export default {
    data() {
      return {
        moduleName: 'workLog',
        centerDialogVisible: false,
        dialogTitle: "添加",
        tableData: [],
        page: {
          pageNo: 0,
          pageSize: 20,
          searchType: "",
          searchValue: ""
        },
        total: 0,
        loading: false,
        userLoading:false,
        multipleSelection: [],
        projectList:[],
        dataBody: {
          userId:'',
          userName:'',
          logType:'',
          logCategory:'',
          departmentName:'',
          departmentId:'',
          orderRank:100,
          disable:false
        },
        activeLog:{},
        userList:[],
        logList:[{}],
        options: [{
          value: "userName",
          label: "日志作者"
        },{
          value:'departmentName',
          label:'作者部门'
        },{
          value:'logType',
          label:'日志类型',
          hide:true
        },{
          value:'orderRank',
          label:'排序字段',
          width:"120px",
          hide:true
        },{
          value: 'updateTime',
          label: '更新时间',
          width:"180px",
          hide:true
        }]
      };
    },
    mounted() {
      this.getDataList();
      this.getProjectList();
    },
    methods: {
      getDataList() {
        this.loading = true;
        var param = this.page.searchType != '' ? this.page.searchType + ':' + this.page.searchValue : '';
        this.$axios.get(this.$httpApi[this.moduleName].page, {
          params: {
            pageSize: this.page.pageSize,
            pageNo: this.page.pageNo,
            param: param
          }
        }).then((response) => {
          this.loading = false;
          if (response.data.code == '100000') {
            this.total = response.data.data.totalElements;
            this.tableData = response.data.data.elements;
          } else {
            this.$message.error(response.data.message);
          }
        }).catch((response) => {
          console.log(response)
        });
      },
      getProjectList() {
        this.$axios.get(this.$httpApi.projectInfo.page, {
          params: {
            pageSize: 50,
            pageNo: 0
          }
        }).then((response) => {
          if (response.data.code == '100000') {
            this.projectList = response.data.data.elements;
          } else {
            this.$message.error(response.data.message);
          }
        });
      },
      formatDate(row, column) {
        if(column.property=='logType'){
          let type1='',type2='';
          if(row.logType=='Department'){
            type1='部门';
          }else if(row.logType=='Worker'){
            type1='个人';
          }
          if(row.logCategory=='Daily'){
            type2='日报';
          }else if(row.logCategory=='Weeky'){
            type2='周报';
          }else if(row.logCategory=='Month'){
            type2='月报';
          }
          return type1+type2;
        }else{
          return row[column.property] || "-";
        }
      },
      dialogClose() {
        this.activeLog={};
        this.dataBody = {
          userId:'',
          userName:'',
          logType:'',
          logCategory:'',
          departmentName:'',
          departmentId:'',
          orderRank:100,
          disable:false
        };
      },
      dataChange(row) {
        this.dialogTitle = "编辑";
        this.centerDialogVisible = true;
        this.activeLog=row;
        this.getDetails(row);
        this.dataBody = {
          userId:row.userId,
          userName:row.userName,
          logType:row.logType,
          logCategory:row.logCategory,
          departmentName:row.departmentName,
          departmentId:row.departmentId,
          disable: row.disable,
          orderRank:row.orderRank,
          id: row.id
        };
      },
      getDetails(row){
        this.logList=[];
        this.$axios.get(this.$httpApi[this.moduleName].details+row.id).then((response) => {
          if (response.data.code == '100000') {
            this.logList=response.data.data.logDetails;
            if(this.logList.length==0){
              this.logList=[{}];
            }
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      getProjectName(projectId){
        for(let i=0;i<this.projectList.length;i++){
          if(this.projectList[i].id==projectId){
            return this.projectList[i].projectName
          }
        }
      },
      addData() {
        let url=this.$httpApi[this.moduleName].edit,logDetails=[];
        this.centerDialogVisible = false;
        this.loading = true;
        let departmentId=this.dataBody.departmentId;
        let departmentName=this.dataBody.departmentName;
        let userId=this.dataBody.userId;
        let userName=this.dataBody.userName;
        if(this.userList.length!=0){
          for(let i=0;i<this.userList.length;i++){
            if(userName==this.userList[i].username){
              userId=this.userList[i].account.id;
              departmentName=this.userList[i].department.name;
              departmentId=this.userList[i].department.id;
            }
          }
        }
        for(let i=0;i<this.logList.length;i++){
          logDetails.push(
            {
              connectId:this.activeLog.id,
              departmentId:this.activeLog.departmentId,
              detailDate:this.activeLog.detailDate,
              disable:this.logList[i].disable||false,
              id:this.logList[i].id||null,
              orderRank:this.logList[i].orderRank||100,
              projectId:this.logList[i].projectId,
              projectName:this.getProjectName(this.logList[i].projectId),
              workLogContent:this.logList[i].workLogContent
            }
          )
        }
        let _json={
          departmentId:departmentId,
          departmentName:departmentName,
          disable:this.dataBody.disable,
          id:this.activeLog.id,
          draft:this.activeLog.draft,
          logCategory:this.dataBody.logCategory,
          logDate:this.activeLog.logDate,
          logType:this.dataBody.logType,
          logDetails:logDetails,
          orderRank:this.dataBody.orderRank,
          read:this.activeLog.read,
          suggestion:this.activeLog.suggestion,
          userId:userId,
          userName:userName,
          weekOfYear:this.activeLog.weekOfYear
        }
        this.$axios.post(url, _json).then((response) => {
          if (response.data.code == '100000') {
            this.$message({
              message: this.dialogTitle + "成功！",
              type: "success",
              showClose: true
            });
            this.getDataList();
          } else {
            this.$message({
              message: response.data.message,
              type: "warning",
              showClose: true
            });
          }
        }).catch((response) => {
          console.log(response)
        });
      },
      handleSelectionChange(val) {
        this.multipleSelection = val;
      },
      deleteData() {
        this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          var id = "";
          for (var i = 0; i < this.multipleSelection.length; i++) {
            id += this.multipleSelection[i].id;
            if (i != this.multipleSelection.length - 1) {
              id += ";";
            }
          }
          this.$axios
            .delete(this.$httpApi[this.moduleName].delete, {params: {ids: id}})
            .then((response) => {
              if (response.data.code == "100000") {
                this.$message({
                  message: "删除成功！",
                  type: "success",
                  showClose: true
                });
                this.getDataList();
              } else {
                this.$message({
                  message: response.data.message,
                  type: "warning",
                  showClose: true
                });
              }
            }).catch((response) => {
              console.log(response)
            });
        }).catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除",
            showClose: true
          });
        });
      },
      currentChange(n) {
        this.page.pageNo = n - 1;
        this.getDataList();
      },
      handleSizeChange(val) {
        this.page.pageSize = val;
        this.getDataList();
      },
      remoteMethod(query) {
        if (query !== '') {
          this.userLoading = true;
          this.getUserList(query);
        } else {
          this.options = [];
        }
      },
      getUserList(name){
        this.$axios.get(this.$httpApi.user.page, {
          params: {
            pageSize: 50,
            pageNo: 0,
            param: 'username;'+name
          }
        }).then((response) => {
          this.userLoading = false;
          if (response.data.code == '100000') {
            let userData=response.data.data.elements;
            for(let i=0;i<userData.length;i++){
              userData[i].username=userData[i].account.username;
            }
            this.userList =userData;
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      listDelete(index) {
        if(this.logList[index].id){
          this.$axios.delete(this.$httpApi.logDetail.delete,{
            params: {
              ids:this.logList[index].id
            }
          }).then((response) => {
            if (response.data.code == '100000') {
              this.logList.splice(index, 1);
            } else {
              this.$message.error(response.data.message);
            }
          })
        }else{
          this.logList.splice(index, 1);
        }
      },
      addLogList(){
        this.logList.push({});
      }
    }
  };

</script>
