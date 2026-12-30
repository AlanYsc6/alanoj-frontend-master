# AlanOJ 前端

Vue 3、TypeScript、Arco Design、Monaco Editor。先启动同级仓库的后端和 Docker 沙箱，MySQL、Redis 需可用。

```powershell
npm ci
npm run serve -- --host localhost --port 8080
```

打开 [题库](http://localhost:8080/)。前端使用当前主机的 8101 端口，API 路径已包含 `/api`，启用 Cookie。游客可浏览题目，做题及提交记录需要登录。普通用户可维护自己的题目，管理员还可以管理所有题目。

## 判题

- 只支持 `java` 和 `c`。Java 使用默认包的 Main 类，C 使用标准 main 函数。通过标准输入读取数据，使用标准输出作答。
- 提交后编辑器保留源码，每 2 秒查询一次结果，3 分钟后停止当前页轮询，可在提交列表继续查看。
- 提交列表可按题号、语言、状态筛选。当前页有未完成项时自动更新。详情中仅本人和管理员可见源码和编译诊断。
- 出题时支持多行用例，时间单位 ms、内存单位 KB。默认 2000 ms、262144 KB。

## 个人中心与图片

- 点击右上角头像或昵称进入[个人中心](http://localhost:8080/profile)。选择头像后可预览，点击保存修改后更新头像、昵称和个人简介。可移除头像，或点击重置撤销未保存的修改。
- 在[创建题目](http://localhost:8080/add/question)或编辑页面，通过 Markdown 工具栏选图，也可粘贴或拖入图片。上传完成后自动插入图片链接。支持 JPG 和 PNG，头像最大 2 MB，题面和题解图片每张最大 5 MB。
- 头像、题面图片公开可读。题解编辑器上传的图片保存在私有对象中，通过带登录 Cookie 的后端接口查看。请勿把私有内容上传到题面。更换或移除头像、删除题目及保存编辑移除图片链接后，后端会自动清理对应的旧 OSS 对象；放弃未保存的编辑仍可能残留已上传图片。
- OSS 凭证仅在后端配置。开发服务器会代理 `/api/file/answer/`。部署静态页面时需保留该同源路径、转发 Cookie 到后端并禁止共享缓存，否则题解图片无法正常显示。文件上传的表单请求封装在 `src/utils/uploadImage.ts`。

## 构建与客户端更新

```powershell
npx tsc --noEmit
npm run lint -- --no-fix
npm run build
```

需要同步接口时，启动后端后先生成到临时目录并比较变动。

```powershell
npx openapi --input http://localhost:8101/api/v2/api-docs --output "$env:TEMP/alanoj-generated" --client axios
```

同步相关模型、服务及导出。保留 `src/main.ts` 的主机和 Cookie 设置，查询参数可接受字符串 ID，不要将长整数 ID 转为 JavaScript Number。
