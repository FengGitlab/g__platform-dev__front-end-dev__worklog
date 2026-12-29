<template>
  <div id="write">
    <div class="write_title">
      <span class="back" @click="back"><i class="el-icon-arrow-left"></i></span>
      <span class="text">写日志</span>
      <span class="save" @click="addDaily"><i class="el-icon-position"></i> 保存</span>
    </div>
    <div class="write_tabs">
      <el-menu :default-active="activeName" class="el-menu-write" mode="horizontal"  @select="handleSelect">
        <el-menu-item index="workPlan" v-show="this.type!='department'" :disabled="isEdit&&activeName!='workPlan'">计划</el-menu-item>
        <el-menu-item index="Daily" :disabled="isEdit&&activeName!='Daily'">日报</el-menu-item>
        <el-menu-item index="Weeky" :disabled="isEdit&&activeName!='Weeky'">周报</el-menu-item>
        <el-menu-item index="Month" :disabled="isEdit&&activeName!='Month'">月报</el-menu-item>
      </el-menu>
    </div>
    <div class="write_cont">
      <div class="write_cont_title">
        <span class="title_text">{{titleText()}}</span>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit&&type=='personal'&&activeName=='workPlan'&&permission.indexOf('/workLog/lastWorkLog')>-1" @click="yesterdayLog">导入昨日日报</el-button>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit&&type=='personal'&&activeName=='daily'&&permission.indexOf('/workLog/workPlan/todayWorkPlan')>-1" @click="yesterdayLog">导入今日计划</el-button>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit&&type=='personal'&&activeName!='workPlan'&&activeName!='daily'&&permission.indexOf('/workLog/mergeWorkerLog')>-1" @click="merge">合并个人日志</el-button>
        <el-button type="text" icon="el-icon-download" v-show="!isEdit&&type=='department'&&permission.indexOf('/workLog/mergeDepartmentLog')>-1" @click="departmentMerge">合并部门日志</el-button>
      </div>
      <el-form ref="writeForm" size="medium">
        <div v-for="(item,index) in listData" class="writeItem">
          <p style="margin:10px 0;text-align:left;font-size:14px;">
           <span>项目{{index+1}}</span>
           <span class="listDelete" v-show="listData.length!=1" @click="deleteList(item,index)"><i class="el-icon-delete"></i></span>
          </p>
          <el-form-item>
            <el-select v-model="item.projectIndex" filterable placeholder="请选择项目名称">
              <el-option
                v-for="(item1,index1) in options"
                :key="item1.id"
                :label="item1.projectName"
                :value="index1">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class='form-textarea'>
            <el-input v-model="item.workLogContent" type="textarea" placeholder="请输入内容"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <div class="bottom_btn">
        <el-button class="normal" size="mini" icon="el-icon-plus" round @click="addList">新增项目</el-button>
      </div>
    </div>
    <div class="write_back" v-show="isBack">
      <div class="write_title">
        <span class="text">{{backTitle}}成功</span>
      </div>
      <div class="write_back_cont">
        <img :src="successImg" alt="">
        <div class="back_text">{{backTitle}}成功</div>
        <div class="times">将在 {{timesNum}}s 后跳转到上一页</div>
        <span @click="backBtn">返回</span>
      </div>
    </div>
  </div>
</template>
<script>
import successImg from "@/assets/success.png";
import {parseTime,formatTime} from "@/utils/index";
export default {
    data(){
    return {
      listData:[{
          projectIndex:'',
          workLogContent:''
      }],
      tabList:[],
      successImg:successImg,
      page:{
        pageSize:'20',
        pageNo:0,
        keyword:'',
        week:''
      },
      isBack:false,
      listPage:{
        pageNo:0,
        pageSize:5,
        keyword:'',
        date:''
      },
      permission:[],
      total:0,
      timesNum:5,
      times:null,
      backTitle:"提交",
      activeName:"daily",
      newWeek:new Date(),
      departmentCode:sessionStorage.getItem("departmentCode"),
      options:[],
      isEdit:false,
      activeTime:'',
      type:'',
      urlName:""
    }
  },
  mounted(){
    let permission=sessionStorage.getItem("permission")||'[]';
    this.permission=JSON.parse(permission);
    this.activeName=this.$route.query.contType;
    this.urlName=this.$route.query.contType;
    this.type=this.$route.query.type;
    this.isEdit=this.$route.query.isEdit&&this.$route.query.isEdit=='1'?true:false;
    if(this.isEdit){
      this.activeData=JSON.parse(sessionStorage.getItem("activeData")||'[]');
      this.backTitle="编辑";
    }
    if(this.permission.indexOf('/workLog/project/list')>-1){
      this.getOptions();
    };
  },
  methods:{
    getOptions(){
      this.$axios.get(this.$httpApi.project.projectList, {
        params: {
          departmentCode: this.departmentCode
        }
      }).then((response)=> {
          if(response.data.code=='100000'){
            this.options=response.data.data;
            if(this.isEdit){
              this.listData=[];
              let data=JSON.parse(sessionStorage.getItem("logEdit")||'[]');
              for(let i=0;i<data.length;i++){
                this.listData.push({
                  id:'',
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(data[i].projectId==this.options[a].id){
                    this.listData[i].id=data[i].id;
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=data[i].workLogContent;
                  }
                }
              }
              if(this.listData.length==0){
                this.listData=[{
                  projectIndex:'',
                  workLogContent:''
                }];
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    addList(){
      this.listData.push({
          projectIndex:'',
          workLogContent:''
      });
    },
    deleteList(item,index){
      if(item.id){
        this.$axios.delete(this.$httpApi.workPlan.delete+item.id, {
        params: {
          detailId:item.id
        }
        }).then((response)=> {
            if(response.data.code=='100000'){
              this.listData.splice(index, 1);
            }else{
              this.$message({
                message:response.data.message,
                type: 'warning'
              });
            }
        });
      }else{
        this.listData.splice(index, 1);
      }
    },
    yesterdayLog(){
      this.$axios.get(this.$httpApi.workLog.lastWorkLog).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.logDetails.length==0){
              this.$message({
                message:'昨日日志为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.logDetails.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data.logDetails[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data.logDetails[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    importPlan(){
      this.$axios.get(this.$httpApi.workPlan.todayWorkPlan).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.planDetails.length==0){
              this.$message({
                message:'今日计划为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.planDetails.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data.planDetails[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data.planDetails[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'error'
            });
          }
      });
    },
    merge(){
      this.$axios.get(this.$httpApi.workLog.mergeWorkerLog,{params:{logCategory:this.activeName}}).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.length==0){
              this.$message({
                message:'日志暂时为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'warning'
            });
          }
      });
    },
    departmentMerge(){
      this.$axios.get(this.$httpApi.workLog.mergeDepartmentLog,{params:{logCategory:this.activeName}}).then((response)=> {
          if(response.data.code=='100000'){
            if(response.data.data.length==0){
              this.$message({
                message:'日志暂时为空！',
                type: 'warning'
              });
            }else{
              this.listData=[];
              for(let i=0;i<response.data.data.length;i++){
                this.listData.push({
                  projectIndex:'',
                  workLogContent:''
                });
                for(let a=0;a<this.options.length;a++){
                  if(response.data.data[i].projectId==this.options[a].id){
                    this.listData[i].projectIndex=a;
                    this.listData[i].workLogContent=response.data.data[i].workLogContent;
                  }
                }
              }
            }
          }else{
            this.$message({
              message:response.data.message,
              type: 'warning'
            });
          }
      });
    },
    titleText(){
      if(this.activeName=='workPlan'){
        if(this.isEdit){
          return this.timeChange(this.activeData.time,'workPlan');
        }else{
          return '今日工作计划';
        }
      }else if(this.activeName=='daily'){
        if(this.isEdit){
          return this.timeChange(this.activeData.time,'daily');
        }else{
          return '今日工作内容';
        }
      }else if(this.activeName=='weeky'){
        if(this.isEdit){
          return this.timeChange(this.activeData.time,'weeky');
        }else{
          return '本周工作内容';
        }
      }else if(this.activeName=='month'){
        if(this.isEdit){
          return this.timeChange(this.activeData.time,'month');
        }else{
          return '本月工作内容';
        }
      }
    },
    timeChange(time,type){
      if(type=='workPlan'){
        return time.substring(0,4)+'年'+time.substring(5,7)+'月'+time.substring(8,10)+'日'+'工作计划';
      }else if(type=='daily'){
        return parseTime(time,'{y}年{m}月{d}日')+'日报';
      }else if(type=='weeky'){
        let _time=time+'';
        return _time.substring(0,4)+'年第'+_time.substring(4,6)+'周'+'周报';
      }else if(type=='month'){
        return time.substring(0,4)+'年'+time.substring(5,7)+'月'+'月报';
      }
    },
    back(){
      sessionStorage.removeItem("logEdit");
      history.go(-1);
    },
    handleSelect(index){
      this.activeName=index;
    },
    addDaily(){
      let _json=[];
      for(let i=0;i<this.listData.length;i++){
        if(!this.listData[i].projectIndex&&!this.listData[i].workLogContent){
          this.$message({
            message: '项目'+(i+1)+'信息不全！',
            type: 'warning'
          });
          return 
        }else{
          if(this.listData[i].id){
            _json.push({
              id:this.listData[i].id,
              projectId:this.options[this.listData[i].projectIndex].id,
              projectName:this.options[this.listData[i].projectIndex].projectName,
              workLogContent:this.listData[i].workLogContent
            })
          }else{
            _json.push({
              projectId:this.options[this.listData[i].projectIndex].id,
              projectName:this.options[this.listData[i].projectIndex].projectName,
              workLogContent:this.listData[i].workLogContent
            })
          }
        }
      }
      let url;
      let urlData=_json;
      if(this.activeName=='workPlan'){
        url=this.$httpApi.workPlan.add;
        if(this.isEdit){
          url=this.$httpApi.workPlan.edit+this.activeData.id;
        }
      }else{
        url=this.$httpApi.workLog.add;
        if(this.type=='department'){
          url=this.$httpApi.workLog.department;
        }
        urlData={
          "logCategory":this.page.logCategory,
          "logDetails":_json
        };
        if(this.isEdit){
          url=this.$httpApi.workLog.edit+this.activeData.id;
          urlData.id=this.activeData.id;
        }
      }
      this.$axios.post(url,urlData).then((response) => {
        if (response.data.code == '100000') {
          // this.$message({
          //   message:this.isEdit?'编辑成功！':"提交成功！",
          //   type: "success"
          // });
          this.isEdit=false;
          this.listData=[{}];
          sessionStorage.removeItem("logEdit");
          //跳转
          // if(this.urlName=='workPlan'){
          //   this.$router.push({
          //     name: 'workPlan_m'
          //   })
          // }else if(this.urlName=='daily'){
          //   this.$router.push({
          //     name: 'daily_m'
          //   })
          // }else if(this.urlName=='weeky'){
          //   this.$router.push({
          //     name: 'weeky_m'
          //   })
          // }else if(this.urlName=='month'){
          //   this.$router.push({
          //     name: 'month_m'
          //   })
          // }
          this.isBack=true;
          this.timesStar();
        } else {
          this.$message({
            message: response.data.message,
            type: "warning"
          });
        }
      })
    },
    timesStar(){
      let _this=this;
      this.times=setInterval(function(){
        console.log(_this.timesNum);
        _this.timesNum--;
        if(_this.timesNum==0){
          clearInterval(_this.times);
          if(_this.urlName=='workPlan'){
            _this.$router.push({
              name: 'workPlan_m'
            })
          }else if(_this.urlName=='daily'){
            _this.$router.push({
              name: 'daily_m'
            })
          }else if(_this.urlName=='weeky'){
            _this.$router.push({
              name: 'weeky_m'
            })
          }else if(_this.urlName=='month'){
            _this.$router.push({
              name: 'month_m'
            })
          }
        }
      },1000)
    },
    backBtn(){
      if(this.times){
        clearInterval(this.times);
      }
      if(this.urlName=='workPlan'){
        this.$router.push({
          name: 'workPlan_m'
        })
      }else if(this.urlName=='daily'){
        this.$router.push({
          name: 'daily_m'
        })
      }else if(this.urlName=='weeky'){
        this.$router.push({
          name: 'weeky_m'
        })
      }else if(this.urlName=='month'){
        this.$router.push({
          name: 'month_m'
        })
      }
    }
  }
}
</script>
<style>
#write{
  position: fixed;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 101;
  background-color: #ffffff;
}
.write_title{
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  text-align: center;
  color: #fff;
  background:linear-gradient(180deg,rgba(47,88,205,1) 0%,rgba(40,124,219,1) 100%);
}
.write_title .back{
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
.write_title .save{
  position: absolute;
  top: 0;
  right: 0;
  font-size: 14px;
  width: 80px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.write_title .save .el-icon-position{
  font-size: 16px;
  margin-right: 5px;
}
.write_tabs .el-tabs__nav-scroll{
  text-align: center;
  display: flex;
  justify-content: center;
}
.el-menu-write{
  display: flex;
  justify-content: center;
}
.el-menu-write>li.el-menu-item{
  height: 40px;
  line-height: 40px;
}
.write_cont{
  background-color: #F5FAFC;
  padding: 10px;
  height: calc(100% - 80px);
}
.write_cont_title{
  position: relative;
  height: 40px;
  padding: 0 10px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.write_cont_title .title_text{
  position: absolute;
  left:10px;
  top: 50%;
  transform: translate(0, -50%);
  font-size: 14px;
}
.write_cont .el-form-item__content .el-select {
  width: 100%;
}
.listDelete{
  float: right;
  font-size: 16px;
  color: #F56C6C;
  cursor: pointer;
}
.write_cont .el-form{
  padding: 0 10px;
  max-height:calc(100% - 120px);
  overflow: auto;
}
.bottom_btn{
  margin-top: 20px;
}
.write_back{
  position: fixed;
  top: 0;
  height: 100%;
  width: 100%;
  background-color: #fff;
}
.write_back .write_title{
  height: 44px;
  line-height: 44px;
  font-weight: 600;
}
.write_back_cont{
  padding-top: 40px;
  text-align: center;
}
.write_back_cont img{
  width: 100px;
}
.write_back_cont .back_text{
  font-size: 20px;
  font-weight: 600;
  color: #212121;
  margin: 15px 0;
}
.write_back_cont .times{
  font-size: 16px;
  color: #FCCA46;
  margin: 20px 0;
}
.write_back_cont span{
  margin-top: 25px;
  display: inline-block;
  padding: 8px 30px;
  border: 2px solid #2F58CD;
  border-radius: 20px;
  font-weight: 600;
  color: #2F58CD;
}
</style>
