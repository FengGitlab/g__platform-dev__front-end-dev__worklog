<template>
  <el-table ref="treeTable" :data="formatData" class="listTable" :row-class-name="RowClass" size="mini" v-bind="$attrs" @cell-click="toggleExpanded"
  @selection-change="handleSelectionChange">
    <el-table-column type="selection" width="55" align="center">
    </el-table-column>
    <el-table-column
      label="序号"
      align="center"
      type="index">
    </el-table-column>
    <el-table-column v-if="columns.length===0" align="left">
      <template slot-scope="scope">
        <span v-for="space in scope.row._level" :key="space" class="ms-tree-space"/>
        <span v-if="iconShow(0,scope.row)" class="tree-ctrl">
          <i v-if="!scope.row._expanded" class="el-icon-plus"/>
          <i v-else class="el-icon-minus"/>
        </span>
        {{ scope.$index }}
      </template>
    </el-table-column>
    <el-table-column v-for="(column, index) in columns" v-else :key="column.value" :label="column.label" :align="index == 0?'left':'center'" :width="column.width">
      <template slot-scope="scope">
        <!-- Todo -->
        <!-- eslint-disable-next-line vue/no-confusing-v-for-v-if -->
        <span v-for="space in scope.row._level" v-if="index === 0" :key="space" class="ms-tree-space"/>
        <span v-if="iconShow(index,scope.row)" class="tree-ctrl">
          <i v-if="!scope.row._expanded" class="el-icon-plus"/>
          <i v-else class="el-icon-minus"/>
        </span>
        <span v-show="!scope.row.isEdit||column.value=='updateTime'"> {{ scope.row[column.value] }}</span>
        <el-input v-show="scope.row.isEdit&&column.value!='updateTime'" v-model="scope.row[column.value]" size="mini" class="tableInput"></el-input>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="200px" align="center">
        <template slot-scope="scope">
            <el-button v-if="!scope.row.children&&!scope.row.isEdit" type="primary " size="mini" @click="rowEdit(scope.row)">编辑</el-button>
            <el-button v-else-if="!scope.row.children&&scope.row.isEdit" type="success " size="mini" @click="rowChange(scope.row)">确定</el-button>
        </template>
    </el-table-column>
    <slot/>
  </el-table>
</template>
 
<script>
import treeToArray from "./eval";
export default {
  name: "TreeTable2",
  props: {
    /* eslint-disable */
    data: {
      type: [Array, Object],
      required: true
    },
    columns: {
      type: Array,
      default: () => []
    },
    evalFunc: Function,
    evalArgs: Array,
    expandAll: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    // 格式化数据源
    formatData: function() {
      let tmp;
      if (!Array.isArray(this.data)) {
        tmp = [this.data];
      } else {
        tmp = this.data;
      }
      const func = this.evalFunc || treeToArray;
      const args = this.evalArgs
        ? Array.concat([tmp, this.expandAll], this.evalArgs)
        : [tmp, this.expandAll];
      console.log(args);
      return func.apply(null, args);
    }
  },
  methods: {
    showRow: function(row) {
      const show = row.row.parent
        ? row.row.parent._expanded && row.row.parent._show
        : true;
      row.row._show = show;
      return show?"animation:treeTableShow 1s;-webkit-animation:treeTableShow 1s;":"display:none;";
    },
    RowClass:function(row){
      const show = row.row.parent
        ? row.row.parent._expanded && row.row.parent._show
        : true;
      row.row._show = show;
      return show?"rowShow":"rowHide";
    },
    // 切换下级是否展开
    toggleExpanded: function(row,col) {
      if(col.label!='操作'){
        row._expanded = !row._expanded;
      }else{
        return 
      }
    },
    // 图标显示
    iconShow(index, record) {
      return index === 0 && record.childrenList && record.childrenList.length > 0;
    },
    dataChange(row){
      this.$emit('dataChange',row);
    },
    rowEdit(row){
      this.$set(row,'isEdit',true);
    },
    handleSelectionChange(val){
      this.$emit('handleSelectionChange',val);
    },
    rowChange(row){
      let url=this.$httpApi.department.edit;
      let _json={
          name: row.name,
          code: row.code,
          parentId:row.parentId,
          id:row.id
      }
      this.$axios.post(url, _json).then((response) => {
        if (response.data.code == '100000') {
          this.$message({
            message: "编辑成功！",
            type: "success",
            showClose: true
          });
          //this.$emit('getDataList');
          row.isEdit=false;
        } else {
          this.$message({
            message: response.data.message,
            type: "warning",
            showClose: true
          });
        }
      })
    }
  }
};
</script>
<style rel="stylesheet/css">
@keyframes treeTableShow {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@-webkit-keyframes treeTableShow {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
 
<style scoped>
.ms-tree-space {
  position: relative;
  top: 1px;
  display: inline-block;
  font-style: normal;
  font-weight: 400;
  line-height: 1;
  width: 18px;
  height: 14px;
}
.ms-tree-space::before {
  content: "";
}
.processContainer {
  width: 100%;
  height: 100%;
}
table td {
  line-height: 26px;
}
.tree-ctrl {
  position: relative;
  cursor: pointer;
  color: #2196f3;
  margin-left: -18px;
}
.tableInput{
  width: auto;
}
</style>
<style>
.tableInput input{
  border: none;
  background-color: #e5f0ff;
}
.rowShow{
  animation:treeTableShow 1s;
  -webkit-animation:treeTableShow 1s;
}
.rowHide{
  display:none;
}
</style>
