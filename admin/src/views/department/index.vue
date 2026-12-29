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
        <departmentTree :data="tableData" :columns="options" border @dataChange="dataChange" @getDataList="getDataList" @handleSelectionChange="handleSelectionChange" style="width:98%:margin:0 auto;"/>
    </div>
    <el-dialog :title="dialogTitle" :visible.sync="centerDialogVisible" width="900px" @close="dialogClose" class="addDataDialog"
      center>
      <el-form label-position="right" label-width="90px" :model="dataBody" size="small">
        <el-form-item label="部门名称" class="formItem2">
          <el-input v-model="dataBody.name"></el-input>
        </el-form-item>
        <el-form-item label="部门代码" class="formItem2 formItem2-2">
          <el-input v-model="dataBody.code"></el-input>
        </el-form-item>
        <el-form-item label="所属部门" class="formItem2">
          <el-cascader
            change-on-select
            clearable
            :options="tableData"
            :props="props"
            @change="cascaderChange"
            v-model="parentId">
          </el-cascader>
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
  import departmentTree from "../treeTable/departmentTree";
  export default {
    data() {
      return {
        moduleName: 'department',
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
        multipleSelection: [],
        props: { label: "name", value: "id", children: "childrenList" },
        parentId:'',
        dataBody: {
          name: "",
          code: "",
          orderRank:100,
          disable: false
        },
        options: [{
          value: "name",
          label: "部门名称"
        },{
          value: "code",
          label: "部门代码",
          width:'120px'
        },{
          value:'orderRank',
          label:'排序字段',
          hide:true,
          width:'120px'
        },{
          value: 'updateTime',
          label: '更新时间',
          hide:true,
          width:'200px'
        }]
      };
    },
    mounted() {
      this.getDataList();
    },
    components: { departmentTree },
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
            this.tableData = response.data.data;
          } else {
            this.$message.error(response.data.message);
          }
        }).catch((response) => {
          console.log(response)
        });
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
          name: "",
          code: "",
          orderRank:100,
          disable: false
        };
        this.parentId='';
      },
      dataChange(row) {
        this.dialogTitle = "编辑";
        this.centerDialogVisible = true;
        this.parentId=row.parentId;
        this.dataBody = {
          name: row.name,
          code: row.code,
          parentId:row.parentId,
          orderRank:row.orderRank,
          disable: row.disable,
          id: row.id
        };
      },
      addData() {
        let url=this.$httpApi[this.moduleName].edit;
        this.centerDialogVisible = false;
        this.loading = true;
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
              id += ",";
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
      cascaderChange(val){
        console.log(val);
        if(val.length!=0){
          this.dataBody.parentId=val[val.length-1];
        }else{
          this.dataBody.parentId='';
        }
        console.log(this.dataBody.parentId);
      }
    }
  };

</script>