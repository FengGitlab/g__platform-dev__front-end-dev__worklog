<template>
  <div id="project_m">
    <div class="project_m_title">
      <span @click="dialogTitle='新增';centerDialogVisible=true;"><img :src="plusImg" alt=""> 新增项目</span>
    </div>
    <div class="project_m_content">
      <div class="project_m_cont" v-show="tableData.length!=0" v-infinite-scroll="load"  :infinite-scroll-disabled="disabled">
        <div class="project_m_item" v-for="item in tableData">
          <div class="project_m_name">{{item.projectName}}</div>
          <div class="project_m_btn">
            <span class="project_m_statu">{{formatDate(item.projectState)}}</span>
            <el-button icon="el-icon-edit" type="text" v-show="permission.indexOf('/workLog/project/{id}')>-1" @click="dataEdit(item)">修改</el-button>
            <el-button icon="el-icon-delete" type="text" v-show="permission.indexOf('/workLog/project/{id}')>-1" @click="dataDelete(item)">删除</el-button>
          </div>
        </div>
        <p v-if="loading" class="prompt"><i class="el-icon-loading"></i> 加载中...</p>
        <p v-if="noMore" class="prompt">没有更多了</p>
      </div>
      <div class="project_m_noData" v-show="tableData.length==0">暂无数据</div>
      <!-- <el-pagination
        @current-change="handleCurrentChange"
        :current-page="page.pageNo+1"
        :page-size="page.pageSize"
        layout="pager"
        :total="total">
      </el-pagination> -->
    </div>
    <el-dialog
      :title="dialogTitle+'项目'"
      class="mobile_addDialog"
      :visible.sync="centerDialogVisible"
      width="320px"
      @closed="dialogClosed"
      center>
      <el-form ref="project_m_Form" label-position="top" :rules="rules" label-width="100px" :model="formData" size="small">
        <el-form-item prop="projectName">
          <el-input v-model="formData.projectName" placeholder="请输入项目名称"></el-input>
        </el-form-item>
        <el-form-item label="完成情况" prop="finish">
          <el-radio-group v-model="formData.finish">
            <el-radio :label="false">未完成</el-radio>
            <el-radio :label="true">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="项目状态" prop="projectState">
          <el-radio-group v-model="formData.projectState">
            <el-radio v-for="item in stateList" :key="item.value" :label="item.value">{{item.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item class='form-textarea' prop="projectDescription">
          <el-input v-model="formData.projectDescription" type="textarea" :rows="2" placeholder="请输入项目简介"></el-input>
        </el-form-item>
      </el-form>
      <div class="addBtn" @click="addData">{{dialogTitle}}项目</div>
    </el-dialog>
  </div>
</template>

<script>
  import plus from "@/assets/plus.png";
export default {
  data(){
    return {
      dialogTitle:'新增',
      centerDialogVisible:false,
      total:0,
      plusImg:plus,
      page:{
        pageNo:0,
        pageSize:20
      },
      loading:false,
      noMore:false,
      departmentCode:sessionStorage.getItem("departmentCode"),
      tableData:[],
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
      formData:{
        projectName:'',
        projectState:'',
        projectDescription:'',
        finish:false
      },
      rules:{
        projectName: [
          { required: true, message: '请输入项目名称', trigger: 'blur' }
        ],
        projectState: [
          { required: true, message: '请选择项目状态'}
        ],
        projectDescription: [
          { required: true, message: '请输入项目简介', trigger: 'blur'}
        ],
        finish: [
          { required: true, message: '请选择完成情况'}
        ]
      }
    }
  },
  computed: {
    disabled () {
      return this.loading || this.noMore
    }
  },
  mounted(){
    let permission=sessionStorage.getItem("permission")||'[]';
    this.permission=JSON.parse(permission);
    window.addEventListener("setItem", () => {
      this.departmentCode=sessionStorage.getItem("departmentCode");
      if(this.permission.indexOf('/workLog/project/page')>-1){
        this.getDataList();
      }
    });
    if(this.permission.indexOf('/workLog/project/page')>-1){
      this.getDataList();
    }
  },
  methods:{
    getDataList(type){
      this.$axios.get(this.$httpApi.project.page, {
        params: {
          pageSize: this.page.pageSize,
          pageNo: this.page.pageNo,
          departmentCode: this.departmentCode,
          finish:this.finish,
          keyword:this.keyword
        }
      }).then((response)=> {
          this.loading=false;
          if(response.data.code=='100000'){
            if(response.data.data.elements.length<this.page.pageSize){
              this.noMore=true;
            }
            if(type=='push'){
              this.tableData=this.tableData.concat(response.data.data.elements);
            }else{
              this.tableData=response.data.data.elements;
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    formatDate(state) {
      for(let i=0;i<this.stateList.length;i++){
        if(this.stateList[i].value==state){
          return this.stateList[i].label;
        }
      }
    },
    addData(){
      this.$refs.project_m_Form.validate((valid) => {
        if (valid) {
          let url=this.$httpApi.project.add;
          let _json={
            projectName:this.formData.projectName,
            projectState:this.formData.projectState,
            projectDescription:this.formData.projectDescription,
            finish:this.formData.finish,
            departmentCode:this.departmentCode
          }
          if(this.formData.id){
            url=this.$httpApi.project.edit+this.formData.id;
            _json.id=this.formData.id;
            _json=this.$qs.stringify(_json);
          }
          this.$axios.post(url,_json).then((response) => {
            if (response.data.code == '100000') {
              this.$message({
                message: this.dialogTitle + "成功！",
                type: "success"
              });
              this.loading=false;
              this.noMore=false;
              this.getDataList();
              this.centerDialogVisible = false;
            } else {
              this.$message({
                message: response.data.message,
                type: "error"
              });
            }
          })
        } else {
          return false;
        }
      });
    },
    dialogClosed(){
      this.formData={
        projectName:'',
        projectState:'',
        projectDescription:'',
        finish:false
      }
      this.$refs.project_m_Form.resetFields();
    },
    dataEdit(row){
      this.centerDialogVisible=true;
      this.dialogTitle="编辑";
      this.formData={
        projectName:row.projectName,
        projectState:row.projectState,
        projectDescription:row.projectDescription,
        finish:row.finish,
        id:row.id
      }
    },
    dataDelete(row){
      this.$confirm('此操作将删除该项目, 是否继续?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
        this.$axios.delete(this.$httpApi.project.delete+row.id).then((response)=> {
              if(response.data.code=='100000'){
                this.$message({
                  type: 'success',
                  message: '删除成功!'
                });
                this.getDataList();
              }else{
                this.$message({
                  message:response.data.message,
                  type: 'error'
                });
              }
          });
        })
    },
    handleSizeChange(val){
      this.page.pageSize=val;
      this.page.pageNo=0;
      this.getDataList();
    },
    handleCurrentChange(val){
      this.page.pageNo=val-1;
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
<style>
#project_m{
  height: calc(100% - 52px);
}
.project_m_title{
  display: flex;
  height: 50px;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  position: relative;
  z-index: 100;
  box-shadow:0px 1px 6px 0px rgba(24,30,60,0.2);
}
.project_m_title span{
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  width: 90%;
  border-radius:20px;
  color: #2F58CD;
  border: 2px solid #2F58CD;
  font-size: 16px;
}
.project_m_title img{
  margin-right: 10px;
  height: 16px;
}
.project_m_content{
  height: calc(100% - 50px);
}
.project_m_cont{
  height:calc(100% - 10px);
  overflow: auto;
}
.project_m_item{
  width: 94%;
  margin: 10px auto;
  background-color: #fff;
  box-shadow:0px 2px 4px 0px rgba(24,30,60,0.2);
  border-radius: 4px;
  padding: 0 10px;
  box-sizing: border-box;
}
.project_m_name{
  text-align: left;
  font-size: 14px;
  line-height: 48px;
  border-bottom: 1px solid #E6E6E6;
  padding-bottom: 6px;
}
.project_m_btn{
  display: flex;
  justify-content: flex-end;
  position: relative;
}
.project_m_statu{
  position: absolute;
  left: 0;
  color: #FFB63C;
  top:50%;
  transform: translateY(-50%);
  font-size: 14px;
}
.project_m_noData{
  padding: 0;
  margin: 0;
  height: calc(100% - 40px);
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999999;
}
.project_m_content .el-pagination{
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  box-shadow:0px -1px 6px 0px rgba(24,30,60,0.2);
  position: relative;
  z-index: 100;
}
.project_m_btn .el-button.el-button--text{
  color: #2F58CD;
}
.mobile_addDialog .el-form-item.is-required:not(.is-no-asterisk)>.el-form-item__label:before{
  content: '';
}
.mobile_addDialog .el-input.is-disabled .el-input__inner{
  background-color:  #e5f0ff;
  color: #606266;
}
.mobile_addDialog .el-dialog__body{
  padding-top: 0;
}
.mobile_addDialog .el-form .el-form-item__content{
  min-height:40px;
  height: auto;
}
.mobile_addDialog .el-form--label-top .el-form-item__label{
  padding: 0;
}
.mobile_addDialog .el-form-item--small.el-form-item{
  margin-bottom: 5px;
}
.mobile_addDialog .el-dialog__header {
  text-align: left;
}
.mobile_addDialog .el-dialog__header .el-dialog__title {
  color: #277ddb;
  font-weight: 600;
  font-size: 16px;
}
.mobile_addDialog .el-radio{
  margin: 0;
  padding: 5px 10px 5px 0;
  color: #212121;
}
.mobile_addDialog .addBtn{
  margin-top: 10px;
  width: 100%;
  background-color: #2F58CD;
  border-radius: 5px;
  color: #fff;
  text-align: center;
  height: 40px;
  line-height: 40px;
}
</style>
