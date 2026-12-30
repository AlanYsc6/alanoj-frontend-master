const { defineConfig } = require("@vue/cli-service");
const MonacoWebpackPlugin = require("monaco-editor-webpack-plugin");

module.exports = defineConfig({
  transpileDependencies: true,
  productionSourceMap: false,
  devServer: {
    proxy: {
      "/api/file/answer/": { target: "http://127.0.0.1:8101" },
    },
  },
  chainWebpack(config) {
    // Monaco 将 C 和 C++ 的语法高亮放在同一个 cpp 模块中。
    config
      .plugin("monaco")
      .use(new MonacoWebpackPlugin({ languages: ["java", "cpp"] }));
  },
});
