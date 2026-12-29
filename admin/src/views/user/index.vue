<template>
  <div class="app-container">
    <div class="filter-container">
      <el-select v-model="page.searchType" clearable placeholder="请选择搜索栏目">
        <el-option v-for="item in options" :key="item.value" :label="item.label" v-show="!item.hide" :value="item.value">
        </el-option>
      </el-select>
      <el-input placeholder="请输入搜索内容" style="width: 200px;" v-model="page.searchValue" clearable @keyup.enter.native="getDataList" />
      <el-button type="primary" icon="el-icon-search" @click="getDataList">搜索</el-button>
      <el-button type="success" icon="el-icon-plus" @click="dialogTitle='添加';centerDialog = true;">添加</el-button>
      <el-button type="danger " icon="el-icon-delete" @click="deleteData">删除</el-button>
    </div>
    <div class="table-container">
      <el-table :data="tableData" class="listTable" size="mini" @row-dblclick="dataChange" v-loading="loading"
        @selection-change="handleSelectionChange" border style="width: 100%;">
        <el-table-column type="selection" width="55" align="center">
        </el-table-column>
        <el-table-column label="序号" type="index" align="center">
        </el-table-column>
        <el-table-column v-for="item in options" :key="item.value" :prop="item.value" :width="item.width?item.width:''" :label="item.label" :formatter="formatDate"
          align="center">
        </el-table-column>
        <el-table-column label="操作" align="center" width="250px">
          <template slot-scope="scope">
            <el-button type="success" size="mini" @click="openSetRole(scope.row)">关联角色</el-button>
            <el-button type="primary" size="mini" @click="dataChange(scope.row)">设置部门</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination background layout="total, sizes, prev, pager, next, jumper" :page-size="page.pageSize" :total="total" :page-sizes="[20,50,100, 500, 1000,5000]"
      @current-change="currentChange" @size-change="handleSizeChange">
    </el-pagination>
    <el-dialog :title="dialogTitle" :visible.sync="centerDialogVisible" width="500px" @close="dialogClose" class="addDataDialog"
      center>
      <el-form label-position="right" label-width="90px" size="small">
        <!-- <el-form-item label="用户名称" class="formItem2">
          <el-select
            v-model="dataBody.account"
            filterable
            remote
            reserve-keyword
            placeholder="请输入用户名"
            :remote-method="remoteMethod"
            :loading="accountLoading">
            <el-option
              v-for="item in accountList"
              :key="item.value"
              :label="item.username"
              :value="item.id">
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item label="用户部门">
          <el-cascader
            v-model="departmentId"
            :show-all-levels="false"
            :options="departmentList"
            :props="{ checkStrictly: true,label:'name',children:'childrenList',value:'id' }"
            clearable>
          </el-cascader>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="setDepartment">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="用户关联角色" :visible.sync="relationVisible" width="600px" class="addDataDialog" center>
      <el-transfer v-model="value" :data="roleList" :props="roleProps" :titles="['未获得角色', '已获得角色']"></el-transfer>
      <span slot="footer" class="dialog-footer">
        <el-button @click="relationVisible = false">取 消</el-button>
        <el-button type="primary" @click="userSetRole">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="用户关联角色" :visible.sync="centerDialog" width="500px" class="addDataDialog" center>
      <el-form label-position="right" label-width="90px" size="small">
        <el-form-item label="用户名称">
          <el-select
            v-model="account"
            filterable
            remote
            reserve-keyword
            placeholder="请输入用户名"
            :remote-method="remoteMethod"
            :loading="accountLoading">
            <el-option
              v-for="item in accountList"
              :key="item.value"
              :label="item.username"
              :value="item.username">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="centerDialog = false">取 消</el-button>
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
        moduleName: 'user',
        centerDialogVisible: false,
        centerDialog:false,
        accountLoading:false,
        relationVisible:false,
        departmentList:[],
        dialogTitle: "添加",
        activeRow:{},
        accountList:[],
        tableData: [],
        roleList:[],
        departmentId:'',
        userId:'',
        roleProps:{
          key:'id',
          label:'name' 
        },
        account:'',
        page: {
          pageNo: 0,
          pageSize: 20,
          searchType: "",
          searchValue: ""
        },
        total: 0,
        loading: false,
        multipleSelection: [],
        dataBody: {
          username: "",
          nickname: "",
          mobile:"",
          rawPassword:'',
          email:"",
          orderRank:100,
          mgmtGranted:false,
          disable: false
        },
        value:[],
        options: [{
          value: "account",
          label: "用户名",
          width:"120px"
        },{
          value:'department',
          label:'部门名称',
          width:"180px"
        },{
          value:'userR2Roles',
          label:'角色信息',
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
      this.getRoleList();
      this.getDepartmentList();
    },
    methods: {
      getDataList() {
        this.loading = true;
        var param = this.page.searchType != '' ? this.page.searchType + ';' + this.page.searchValue : '';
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
      getDepartmentList(){
        this.$axios.get(this.$httpApi.department.page, {
          params: {
            pageSize: 50,
            pageNo: 0
          }
        }).then((response) => {
          if (response.data.code == '100000') {
            this.departmentList = response.data.data;
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      isArray(value){
        if (typeof Array.isArray === "function")  {
            return Array.isArray(value);
        } else {
            return Object.prototype.toString.call(value) === "[object Array]";
        }
      },
      setDepartment(){
        if(this.isArray(this.departmentId)){
          this.departmentId=this.departmentId[this.departmentId.length-1];
        }
        let _json=this.$qs.stringify( {
            departmentId: this.departmentId,
            userId: this.userId
        });
         this.$axios.post(this.$httpApi[this.moduleName].setDepartment, _json).then((response) => {
           this.centerDialogVisible = false;
          if (response.data.code == '100000') {
            this.relationVisible=false;
            this.$message({
              message: "部门设置成功",
              type: "success",
              showClose: true
            });
            this.getDataList();
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      getRoleList(){
        this.$axios.get(this.$httpApi.role.page, {
          params: {
            pageSize: 50,
            pageNo: 0
          }
        }).then((response) => {
          if (response.data.code == '100000') {
            this.roleList = response.data.data.elements;
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      formatDate(row, column) {
        if(column.property=='account'){
          if(row[column.property]){
            return row[column.property].username;
          }else{
            return '-';
          }
        }else if(column.property=='department'){
          if(row[column.property]){
            return row[column.property].name;
          }else{
            return '-';
          }
        }else if(column.property=='userR2Roles'){
          if(row[column.property]&&row[column.property].length!=0){
            let data=row[column.property];
            let roles=[];
            for(let i=0;i<data.length;i++){
              roles.push(data[i].role.name)
            }
            return roles.toString();
          }else{
            return '-';
          }
        }else{
          return row[column.property] || "-";
        }
      },
      dialogClose() {
        this.departmentId='';
        this.userId='';
      },
      dataChange(row) {
        this.dialogTitle = "编辑";
        this.centerDialogVisible = true;
        this.userId=row.id;
        this.departmentId=row.department.id;
      },
      addData() {
        let url=this.$httpApi[this.moduleName].edit;
        let _json;
        if(this.accountList.length==0){
          this.$message({
            message: "请选择帐号",
            type: "warning"
          });
          return
        }else{
          for(let i=0;i<this.accountList.length;i++){
            if(this.account==this.accountList[i].username){
              _json=this.accountList[i];
            }
          }
        }
        this.centerDialog = false;
        this.$axios.post(url+'?account='+_json.id,_json).then((response) => {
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
      getAccountList(name){
        this.$axios.get(this.$httpApi.account.page, {
          params: {
            pageSize: 50,
            pageNo: 0,
            param: 'username;'+name
          }
        }).then((response) => {
          this.accountLoading = false;
          if (response.data.code == '100000') {
            this.accountList = response.data.data.elements;
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      remoteMethod(query) {
        if (query !== '') {
          this.accountLoading = true;
          this.getAccountList(query);
        } else {
          this.options = [];
        }
      },
      openSetRole(row){
        this.activeRow=row;
        this.value=[];
        for(let i=0;i<row.userR2Roles.length;i++){
          if(row.userR2Roles[i].role&&row.userR2Roles[i].role.id){
            this.value.push(row.userR2Roles[i].role.id);
          }
        }
        this.relationVisible=true;
      },
      userSetRole(){
        let _json=this.$qs.stringify( {
            roleIds: this.value.toString(),
            //roleIds: this.value,
            userId: this.activeRow.id
        });
         this.$axios.post(this.$httpApi[this.moduleName].setRole, _json).then((response) => {
          if (response.data.code == '100000') {
            this.relationVisible=false;
            this.$message({
              message: "角色关联成功",
              type: "success",
              showClose: true
            });
            this.getDataList();
          } else {
            this.$message.error(response.data.message);
          }
        })
      }
    }
  };

</script>
