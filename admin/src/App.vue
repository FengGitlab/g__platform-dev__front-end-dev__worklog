<template>
  <div id="app">
      <router-view/>
  </div>
</template>

<script>

export default {
  name: 'App'
}
</script>

<style>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  height:100%;
}
.el-col,.el-menu{
  position: relative;
  height:100%;
  border:none;
}
.el-submenu__title{
  text-align: left;
}
.el-menu-item{
  text-align: left;
}
.el-cascader{
  width: 100%;
}
.el-pagination{
  text-align:left;
  margin-top: 12px;
}
.el-dialog__body .el-select{
  width: 100%;
}
</style>
