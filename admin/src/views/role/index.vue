<template>
  <div class="app-container">
    <div class="filter-container">
      <el-select v-model="page.searchType" clearable placeholder="请选择搜索栏目">
        <el-option v-for="item in options" :key="item.value" :label="item.label" v-show="!item.hide" :value="item.value">
        </el-option>
      </el-select>
      <el-input placeholder="请输入搜索内容" style="width: 200px;" v-model="page.searchValue" clearable @keyup.enter.native="getDataList" />
      <el-button type="primary" icon="el-icon-search" @click="getDataList">搜索</el-button>
      <el-button type="success" icon="el-icon-plus" @click="dialogTitle='添加';centerDialogVisible = true;">添加</el-button>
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
            <el-button type="success " size="mini" @click="openSetPermission(scope.row)">设置权限</el-button>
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
        <el-form-item label="代码" class="formItem2">
          <el-input v-model="dataBody.code"></el-input>
        </el-form-item>
        <el-form-item label="名称" class="formItem2 formItem2-2">
          <el-input v-model="dataBody.name"></el-input>
        </el-form-item>
        <el-form-item label="简介" class="form-textarea">
          <el-input v-model="dataBody.description" :row="2" type="textarea"></el-input>
        </el-form-item>
        <el-form-item label="排序字段" class="formItem2">
          <el-input v-model="dataBody.orderRank"></el-input>
        </el-form-item>
        <el-form-item label="是否禁用" class="formItem2 formItem2-2">
          <el-select v-model="dataBody.disable" placeholder="请选择">
            <el-option label="否" :value='false'></el-option>
            <el-option label="是" :value='true'></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="addData">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="角色设置权限" :visible.sync="relationVisible" width="900px" top="50px" class="addDataDialog transferDialog" center>
      <el-transfer v-model="value" :data="permissionList" :props="permissionProps" :titles="['未获得权限', '已获得权限']"></el-transfer>
      <span slot="footer" class="dialog-footer">
        <el-button @click="relationVisible = false">取 消</el-button>
        <el-button type="primary" @click="roleSetPermission">确 定</el-button>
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
        moduleName: 'role',
        centerDialogVisible: false,
        relationVisible:false,
        dialogTitle: "添加",
        tableData: [],
        page: {
          pageNo: 0,
          pageSize: 20,
          searchType: "",
          searchValue: ""
        },
        activeRow:{},
        permissionList:[],
        permissionProps:{
          key:'id',
          label:'permission' 
        },
        value:[],
        total: 0,
        loading: false,
        multipleSelection: [],
        dataBody: {
          code: "",
          name: "",
          description:"",
          orderRank:100,
          disable: false
        },
        options: [{
          value: "code",
          label: "代码"
        },{
          value:'name',
          label:'名称'
        },{
          value:'description',
          label:'简介'
        },{
          value:'orderRank',
          label:'排序字段',
          hide:true
        },{
          value: 'updateTime',
          label: '更新时间',
          hide:true
        }]
      };
    },
    mounted() {
      this.getDataList();
      this.getPermissionList();
      this.getPermissionList1();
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
      getPermissionList(){
        this.$axios.get(this.$httpApi.permission.page, {
          params: {
            pageSize: 500,
            pageNo: 0
          }
        }).then((response) => {
          this.loading = false;
          if (response.data.code == '100000') {
            this.permissionList = response.data.data.elements;
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      getPermissionList1(){
        this.$axios.get(this.$httpApi.permission.list, {
          params: {
            pageSize: 500,
            pageNo: 0
          }
        }).then((response) => {
          this.loading = false;
          if (response.data.code == '100000') {
           
          } else {
            this.$message.error(response.data.message);
          }
        })
      },
      formatDate(row, column) {
        if(column.property=='mgmtGranted'){
          if(row[column.property]){
            return '有';
          }else{
            return '无';
          }
        }else{
          return row[column.property] || "-";
        }
      },
      dialogClose() {
        this.dataBody = {
          code: "",
          name: "",
          description:"",
          orderRank:100,
          disable: false
        };
      },
      dataChange(row) {
        this.dialogTitle = "编辑";
        this.centerDialogVisible = true;
        this.dataBody = {
          code: row.code,
          name: row.name,
          description:row.description,
          orderRank:row.orderRank,
          disable: row.disable,
          id: row.id
        };
      },
      addData() {
        this.$axios.post(this.$httpApi[this.moduleName].edit, this.dataBody).then((response) => {
          if (response.data.code == '100000') {
            this.$message({
              message: this.dialogTitle + "成功！",
              type: "success",
              showClose: true
            });
            this.getDataList();
            this.centerDialogVisible = false;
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
      openSetPermission(row){
        this.activeRow=row;
        this.value=[];
        if(row.role2Permission){
          for(let i=0;i<row.role2Permission.length;i++){
            if(row.role2Permission[i].permission&&row.role2Permission[i].permission.id){
              this.value.push(row.role2Permission[i].permission.id);
            }
          }
        }
        this.relationVisible=true;
      },
      roleSetPermission(){
        let _json=this.$qs.stringify( {
            permissionIds: this.value.toString(),
            roleId: this.activeRow.id
        });
         this.$axios.post(this.$httpApi[this.moduleName].setPermission, _json).then((response) => {
          if (response.data.code == '100000') {
            this.relationVisible=false;
            this.$message({
              message: "权限设置成功",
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
<style>
.transferDialog .el-transfer-panel{
  width: 350px;
}
.transferDialog .el-transfer-panel__body{
  height: 600px;
}
.transferDialog .el-transfer-panel__list{
  height:100%;
}
</style>
