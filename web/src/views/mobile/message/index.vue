<template>
  <div id="message">
    <div class="message-menu">
      <div class="message-menu-title">
        <img :src="news" alt="">
        消息
      </div>
      <el-menu
        :default-active="activeIndex"
        class="el-menu-message"
        text-color="#333333"
        active-text-color="#ffffff"
        >
        <el-menu-item index="全部消息">
          <span slot="title">全部消息</span>
          <span class="triangle"></span>
        </el-menu-item>
        <el-menu-item index="计划消息">
          <span slot="title">计划消息</span>
          <span class="triangle"></span>
        </el-menu-item>
        <el-menu-item index="日志消息">
          <span slot="title">日志消息</span>
          <span class="triangle"></span>
        </el-menu-item>
        <el-menu-item index="系统消息">
          <span slot="title">系统消息</span>
          <span class="triangle"></span>
        </el-menu-item>
      </el-menu>
    </div>
    <div class="messageList">
      <div class="messageList_title">
        <span class="title_text">{{activeIndex}}</span>
        <el-button size="mini" type="primary">标记全部已读</el-button>
      </div>
      <el-table
        class="listTable"
        height="calc(100% - 100px)"
        :data="tableData"
        size="mini"
        @selection-change="handleSelectionChange"
        border
        style="width: 100%">
        <el-table-column
          type="selection"
          align="center"
          width="45">
        </el-table-column>
        <el-table-column
          label=" "
          width="25"
          align="right"
          class-name="redDian">
          <template slot-scope="scope">
            <span v-show="!scope.row.isRead"></span>
          </template>
        </el-table-column>
        <el-table-column
          label="消息主体"
          align="left">
          <template slot-scope="scope">
            <p class="table_cont_title">日志消息</p>
            <p>2019-05-13日报已提交成功</p>
          </template>
        </el-table-column>
        <el-table-column
          prop="time"
          label="消息时间"
          align="center"
          width="180">
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="page.pageNo+1"
          :page-sizes="[20,100, 200, 300, 400]"
          :page-size="page.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total">
        </el-pagination>
      </div>
    </div>
  </div>
</template>
<script>
import news from "@/assets/news1.png";
export default {
  data(){
    return {
      news:news,
      activeIndex:'全部消息',
      page:{
        pageSize:20,
        pageNo:0,
      },
      total:500,
      tableData:[
        {
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        },{
          time:'2019-01-01 12:20'
        }
      ]
    }
  },
  mounted(){
    this.getDataList();
  },
  methods:{
    getDataList(){
      this.$axios.get(this.$httpApi.message.page, {
          params: {
            pageSize: this.page.pageSize,
            pageNo: this.page.pageNo,
            keyword:this.keyword
          }
        }).then((response)=> {
            if(response.data.code=='100000'){
              this.tableData=response.data.data.elements;
              this.total=response.data.data.totalElements;
            }else{
              this.$message({
                message:response.data.message,
                type: 'error'
              });
            }
        });
    },
    handleSelectionChange(){

    },
    handleCurrentChange(){

    },
    handleSizeChange(){

    }
  }
}
</script>
<style scoped>
#message{
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  height:calc(100% - 80px);
  box-sizing: border-box;
}
</style>
<style>
.message-menu{
  width: 200px;
  display: inline-block;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
  border-radius: 5px;
}
.message-menu-title{
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fff;
  color: #509CFF;
  border-radius: 5px 5px 0 0;
}
.message-menu-title img{
  margin-right: 10px;
}
.el-menu-message {
  border-radius: 0 0 5px 5px;
}
.el-menu-message .el-menu-item{
  text-align: center;
}
.el-menu-message .el-menu-item.is-active{
  position: relative;
  background-color: #509CFF;
}
.el-menu-message .el-menu-item.is-active span.triangle{
  position: absolute;
  width:0;
  height: 0;
  border:8px solid transparent;
  border-left-color: #509CFF;
  right:-16px;
  bottom: 1px;
  z-index: 10;
}
.messageList{
  width: calc(100% - 210px);
  height: 100%;
  float: right;
  box-shadow:0px 2px 4px 0px rgba(0, 0, 0, 0.2);
}
.messageList_title{
  height: 50px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  padding: 0 20px;
  background-color: #fff;
}
.messageList_title .title_text{
  font-size: 16px;
  color: #277ddb;
  position: absolute;
  left: 20px;
  font-weight: 600;
  top: 50%;
  transform: translate(0, -50%);
}
.redDian span {
  display: inline-block;
  width: 7px;
  height: 7px;
  background-color: #F8A31E;
  border-radius: 50%;
}
.table_cont_title{
  color: #509CFF;
}
.pagination{
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: 50px;
  background-color: #fff;
}
.pagination .el-pagination{
  margin-top: 0;
}
</style>


