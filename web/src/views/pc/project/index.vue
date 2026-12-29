<template>
  <div id='project'>
    <el-row class="projectList">
      <div class="projectList_title">
        <span class="title_text">项目管理</span>
        <el-button type="primary" v-show="permission.indexOf('/workLog/project/')>-1" icon="el-icon-plus" size="mini" class="addbtn" @click="dialogTitle='新增';centerDialogVisible=true;">新增项目</el-button>
      </div>
      <el-table
        class="listTable"
        height="calc(100% - 100px)"
        :data="tableData"
        size="mini"
        border
        style="width: 100%">
        <el-table-column
          prop="projectName"
          label="项目名称"
          align="center"
          width="180">
        </el-table-column>
        <el-table-column
          prop="projectState"
          label="项目状态"
          align="center"
          width="180"
          :formatter="formatDate">
        </el-table-column>
        <el-table-column
          prop="projectDescription"
          label="项目简介">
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
        align="center" label="操作" width="180">
          <template slot-scope="scope">
            <el-button size="mini" v-show="permission.indexOf('/workLog/project/{id}')>-1" type="text" icon="el-icon-edit" @click="dataEdit(scope.row)">修改</el-button>
            <el-button type="text" v-show="permission.indexOf('/workLog/project/{id}')>-1" size="mini" icon="el-icon-delete" @click="dataDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="page.pageNo+1"
        :page-sizes="[20,100, 200, 300, 400]"
        :page-size="page.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total">
      </el-pagination>
    </el-row>
    <el-dialog
      :title="dialogTitle+'项目'"
      :visible.sync="centerDialogVisible" @closed="dialogClosed"
      width="800px" class="addDataDialog" center>
      <el-form ref="projectForm" label-position="right" :rules="rules" label-width="100px" :model="formData" size="small">
        <el-form-item label="项目名称" class="formItem2" prop="projectName">
          <el-input v-model="formData.projectName"></el-input>
        </el-form-item>
        <el-form-item label="完成情况" class="formItem2 formItem2-2" prop="finish">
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
        <el-form-item label="项目简介" class='form-textarea' prop="projectDescription">
          <el-input v-model="formData.projectDescription" type="textarea" :rows="2"></el-input>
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
export default {
  data(){
    return {
      total:0,
      centerDialogVisible:false,
      dialogTitle:'新增',
      page:{
        pageSize:20,
        pageNo:0,
      },
      permission:[],
      tableData: [],
      formData:{
        projectName:'',
        projectState:'',
        projectDescription:'',
        finish:false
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
      departmentCode:sessionStorage.getItem("departmentCode"),
      finish:false,
      keyword:'',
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
    getDataList(){
      this.$axios.get(this.$httpApi.project.page, {
        params: {
          pageSize: this.page.pageSize,
          pageNo: this.page.pageNo,
          departmentCode: this.departmentCode,
          finish:this.finish,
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
    formatDate(row, column) {
      for(let i=0;i<this.stateList.length;i++){
        if(this.stateList[i].value==row.projectState){
          return this.stateList[i].label;
        }
      }
    },
    addData(){
      this.$refs.projectForm.validate((valid) => {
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
    dialogClosed(row){
      this.formData={
        projectName:'',
        projectState:'',
        projectDescription:'',
        finish:false
      }
      this.$refs.projectForm.resetFields();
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
  }
}
</script>

<style scoped>
#project{
  padding: 20px;
  height:calc(100% - 80px);
  box-sizing: border-box;
}
.projectList{
  max-width:1200px;
  margin: 0 auto;
  height:100%;
  box-shadow:0px 4px 8px 0px rgba(0, 0, 0, 0.2);
  padding: 0 20px;
  background-color: #fff;
}
.projectList_title{
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  position: relative;
}
.title_text{
  font-size: 16px;
  color: #277ddb;
  position: absolute;
  left: 0;
  font-weight: 600;
  top: 50%;
  transform: translate(0, -50%);
}
</style>

