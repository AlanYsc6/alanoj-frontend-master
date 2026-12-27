# Alan OJ 前端

做题和提交记录筛选仅提供 Java 和 C。提交语言标识分别为 java 和 c，默认选择 Java。当前后端只保存提交记录，尚未接入自动判题。

## 本地开发

安装依赖后启动开发服务器。

~~~shell
npm ci
npm run serve
~~~

运行 npm run build 构建生产版本，运行 npm run lint 检查代码。

## 更新后端接口

后端启动后在项目根目录执行以下命令。

~~~shell
npx openapi --input http://localhost:8101/api/v2/api-docs --output ./generated --client axios
~~~
