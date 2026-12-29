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
        <el-table-column
          prop="finish"
          label="完成情况"
          align="center"
          width="180">
          <template slot-scope="scope">
            <span :class="scope.row.finish?'success':'warning'">{{scope.row.finish?'已完成':'未完成'}}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="orderRank"
          label="排序字段"
          align="center"
          width="110">
        </el-table-column>
        <el-table-column
          prop="updateTime"
          label="更新时间"
          align="center"
          width="180">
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
        <el-form-item label="项目名称" class="formItem2">
          <el-input v-model="dataBody.projectName"></el-input>
        </el-form-item>
        <el-form-item label="所属部门" class="formItem2 formItem2-2">
          <el-cascader
            v-model="dataBody.departmentCode"
            :show-all-levels="false"
            :options="departmentList"
            :props="{ checkStrictly: true,label:'name',children:'childrenList',value:'code' }"
            clearable>
          </el-cascader>
        </el-form-item>
        <el-form-item label="完成情况">
          <el-radio-group v-model="dataBody.finish">
            <el-radio :label="false">未完成</el-radio>
            <el-radio :label="true">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="项目状态">
          <el-radio-group v-model="dataBody.projectState">
            <el-radio v-for="item in stateList" :key="item.value" :label="item.value">{{item.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="项目简介" class='form-textarea'>
          <el-input v-model="dataBody.projectDescription" type="textarea" :rows="2"></el-input>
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
        moduleName: 'projectInfo',
        centerDialogVisible: false,
        dialogTitle: "添加",
        tableData: [],
        departmentList:[],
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
          projectName:'',
          projectState:'',
          departmentCode:"",
          projectDescription:'',
          finish:false,
          orderRank:100,
          disable:false
        },
        stateList:[{
            label:'前期铺垫',
            value:'Pre_Ready'
          },{
            label:'正在进行',
            value:'Processing'
          },{
            label:'任务交付',
            value:'Delivery'
          },{
            label:'后期维护',
            value:'Maintain'
          },{
            label:'任务结束',
            value:'Finish'
        }],
        options: [{
          value: "projectName",
          label: "项目名称"
        },{
          value:'projectState',
          label:'项目状态'
        },{
          value:'projectDescription',
          label:'项目简介'
        },{
          value:'departmentCode',
          label:'部门代码'
        }]
      };
    },
    mounted() {
      this.getDataList();
      this.getDepartmentList();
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
      getDepartmentList(){
        this.$axios.get(this.$httpApi.department.page, {
          params: {
            pageSize: 50,
            pageNo: 0
          }
        }).then((response) => {
          this.loading = false;
          if (response.data.code == '100000') {
            this.departmentList = response.data.data;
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
          projectName:'',
          projectState:'',
          projectDescription:'',
          departmentCode:"",
          finish:false,
          orderRank:100,
          disable:false
        };
      },
      dataChange(row) {
        this.dialogTitle = "编辑";
        this.centerDialogVisible = true;
        this.dataBody = {
          projectName: row.projectName,
          projectState: row.projectState,
          projectDescription:row.projectDescription,
          departmentCode:row.departmentCode,
          finish:row.finish,
          disable: row.disable,
          orderRank:row.orderRank,
          id: row.id
        };
      },
      isArray(value){
        if (typeof Array.isArray === "function")  {
            return Array.isArray(value);
        } else {
            return Object.prototype.toString.call(value) === "[object Array]";
        }
      },
      addData() {
        let url=this.$httpApi[this.moduleName].edit;
        if(this.dataBody.id){
          let rawPassword=this.dataBody.rawPassword?this.dataBody.rawPassword:'';
          url=this.$httpApi[this.moduleName].edit+'?rawPassword='+rawPassword;
        }
        this.centerDialogVisible = false;
        this.loading = true;
        if(this.isArray(this.dataBody.departmentCode)){
          this.dataBody.departmentCode=this.dataBody.departmentCode[this.dataBody.departmentCode.length-1];
        }
        this.$axios.post(url, this.dataBody).then((response) => {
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
      }
    }
  };

</script>
