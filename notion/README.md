# 把自己的盘例同步到 Notion

观象默认在本机保存盘例。每位使用者可在自己控制的电脑或服务器上运行一份 Node.js 网关，连接自己工作区中的一张数据表。盘例的推送、读取和导入均由使用者手动发起。网关无需安装 npm 包，建议 Node.js 22 或更高版本。

## 1. 准备 Notion 数据表

1. 在自己的工作区创建内部连接，给予读取、插入和更新内容的能力。将生成的集成密钥留在网关所在机器。在 Notion 打开要使用的数据库页面，点右上角的「⋯」，在连接设置中将这个内部连接添加到该页面。[Notion 官方快速入门](https://developers.notion.com/guides/notion-api/quick-start)
2. 打开数据库设置，选择「管理数据源 / Manage data sources」，在目标数据源旁点「复制数据源 ID / Copy data source ID」。数据库可以包含多个数据源，数据库页面链接里的 ID 指向外层容器，网关需要的是选中数据源的 ID。[Notion 数据源 ID 说明](https://developers.notion.com/guides/get-started/upgrade-guide-2025-09-03)
3. 在数据源里准备下列三列。可以新建专用表，也可以将环境变量映射到已有列名。现有表里未填盘例 ID 的行不会出现在观象中。

| 默认列名 | Notion 类型 | 用途 | 更换列名的环境变量 |
| --- | --- | --- | --- |
| 名称 | 标题（Title） | 盘例标题，使用数据库原有的标题列 | NOTION_TITLE_PROP |
| 盘例ID | 文本（Rich text） | 观象生成的稳定编号 | NOTION_ID_PROP |
| 盘例JSON | 文本（Rich text） | 可重算的起盘设置和备注 | NOTION_DATA_PROP |

## 2. 启动自己的网关

以下为 Linux/macOS 的 Bash 示例，在项目根目录执行。交互输入可避免把密钥写进命令历史。桥接访问码由你单独生成并保管，至少 24 个字符；客户端填写这个访问码。Windows 可使用 WSL 执行相同命令，或在 PowerShell 中设置同名环境变量后运行 Node。

```bash
read -rsp 'Notion 集成密钥：' NOTION_TOKEN
echo
read -rp '数据源 ID：' NOTION_DATA_SOURCE_ID
read -rsp '网关专用访问码（至少 24 字符）：' BRIDGE_KEY
echo
export NOTION_TOKEN NOTION_DATA_SOURCE_ID BRIDGE_KEY
export NOTION_TITLE_PROP='名称' NOTION_ID_PROP='盘例ID' NOTION_DATA_PROP='盘例JSON'
export BRIDGE_HOST='127.0.0.1' BRIDGE_PORT='17437'
export BRIDGE_ORIGINS='null,https://appassets.androidplatform.net,http://localhost:8000,http://127.0.0.1:8000'
node notion/server.js
```

电脑端本机测试的网关地址为 `http://127.0.0.1:17437`。示例中的 `null` 是本地 HTML 和桌面版发送的浏览器来源；所有有效请求仍须提供访问码。Android APK 使用固定的 `https://appassets.androidplatform.net` 来源。若网页托管在其他域名或端口，把该网页的精确来源加入 `BRIDGE_ORIGINS`，以英文逗号隔开。

**从手机或其他电脑连接**时，网关地址须从这台设备可达。将已有 HTTPS 反向代理的一个独立域名指向网关机器上的 `127.0.0.1:17437`，保持 Authorization 请求头和 OPTIONS 预检。手机填这个带受信任证书的 HTTPS 地址。Android 的 127.0.0.1 指向手机自身。对外部署的操作和 TLS 证书由每位部署者管理。

## 3. 在应用中同步

1. 先起一张盘，点「保存盘例」，设置容易识别的名字。
2. 打开「盘例档案 → Notion 同步」，填自己的网关地址和访问码，点击连接。网关会检查数据源和三个列的类型。
3. **从本机推送**：勾选所需本地盘例，点「推送所选盘例」。第一次写入建立 Notion 页面，相同 ID、相同内容重复推送会复用原页面。
4. **在另一台设备恢复**：连接同一网关，点「读取远端列表」，勾选后点「导入所选盘例」。不同内容的同编号盘例在本机以副本保存。回到盘例档案可重新打开。
5. 若报告远端版本冲突，先读取并对照两个版本。每次连接后，仅已知并核对过的版本能够提交更新。断开后再次连接需要重新输入访问码。

## 规则和运行边界

- 网关只与固定的 Notion 官方 API 通信，版本固定为 `2025-09-03`，只操作配置的数据源。写入现有盘例时只修改映射的标题和 JSON；相同编号出现多次时停止写入。不存在删除、数据库结构修改、全工作区搜索接口。
- 每次读取最多 20 条，应用按游标继续；单盘 JSON 限制 80 KiB，长文本拆成不超过 1800 UTF-16 单元的段，长属性使用 Notion 页面属性接口完整读取。未读到有效盘例格式时直接报告。429 表示触发限流，可稍后再试。[查询数据源](https://developers.notion.com/reference/query-a-data-source) · [API 限制](https://developers.notion.com/reference/request-limits)
- 上传时，单个网关进程按盘例 ID 排队，查询该 ID 后再决定创建、复用或更新；版本指纹考虑页面编辑时间和实际数据。多网关实例或人在 Notion 页面上同时编辑，可能在查询与更新之间产生竞态。对同一个数据源只部署一个写入网关。请求写入后若超时，先从远端读取确认，再决定重试。
- `GET /v1/status` 检查连接和属性匹配；`GET /v1/charts?cursor=…` 列出一页；`POST /v1/charts` 只接收单条 `{id,chart,revision?}`。三个接口均验证 `Authorization: Bearer <桥接访问码>`。客户端会接收清晰错误码，Notion 令牌及上游原文不会返回客户端。
- 运行 `node --test notion/server.test.js` 可在本机验证模拟数据源。交付测试使用内存中的虚拟数据源，没有读取、写入、查找或初始化任何使用者的真实 Notion。
