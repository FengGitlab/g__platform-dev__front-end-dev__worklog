<template>
  <div class="app-container">
    <div class="table-container" id="permission">
      <el-table :data="tableData" class="listTable" size="mini" v-loading="loading" border style="width: 100%">
        <el-table-column label="序号" type="index" align="center">
        </el-table-column>
        <el-table-column v-for="item in options" :key="item.value" :prop="item.value" :label="item.label" :formatter="formatDate"
          align="center">
        </el-table-column>
      </el-table>
    </div>
    <el-pagination background layout="total, sizes, prev, pager, next, jumper" :page-size="page.pageSize" :total="total" :page-sizes="[25,50,100, 500, 1000,5000]"
      @current-change="currentChange" @size-change="handleSizeChange">
    </el-pagination>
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
        moduleName: 'permission',
        dialogTitle: "添加",
        accountList:[],
        tableData: [],
        page: {
          pageNo: 0,
          pageSize: 25
        },
        total: 0,
        loading: false,
        options: [{
          value: "permission",
          label: "权限"
        },{
          value:'model',
          label:'model'
        },{
          value: 'updateTime',
          label: '更新时间',
          hide:true
        }]
      };
    },
    mounted() {
      this.getDataList();
    },
    methods: {
      getDataList() {
        this.loading = true;
        this.$axios.get(this.$httpApi[this.moduleName].page, {
          params: {
            pageSize: this.page.pageSize,
            pageNo: this.page.pageNo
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
      formatDate(row, column) {
        return row[column.property] || "-";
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
<style>
#permission{
  padding-top: 20px;
}
#permission .listTable{
  height:100%;
}
</style>
