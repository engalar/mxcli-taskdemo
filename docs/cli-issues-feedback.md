# mxcli 使用问题反馈

记录日期：2026-06-05  
场景：全新建项目 + 自定义 pluggable widget 端到端演示

---

## Issue 1：`mxcli new` / `mxcli init` 未生成本地 `./mxcli` binary

**期望行为：**  
`mxcli new TaskDemo --version 11.10.0` 完成后，在 `TaskDemo/` 目录下应有本地 `./mxcli` binary（CLAUDE.md 文档中明确描述使用 `./mxcli -p project.mpr`）。

**实际行为：**  
`new` 和 `init` 命令都未在项目目录生成任何 `./mxcli` binary。

**影响：**  
所有 MDL 操作只能用全局路径 `~/.mxcli/daemon/mxcli-daemon`，与 CLAUDE.md 文档描述不符，对 AI agent 和新用户造成混淆。

**临时绕过方案：**  
用 `~/.mxcli/daemon/mxcli-daemon -p project.mpr -c "..."` 代替 `./mxcli -p project.mpr -c "..."`。

**建议：**  
- 要么让 `mxcli new` 在项目目录创建 symlink 或 copy，
- 要么更新 CLAUDE.md 文档，说明需要手动安装或使用全局路径。

---

## Issue 2：`mxcli widget build --dir <path>` 导致 esbuild 入口路径重复

**期望行为：**  
从任意目录运行 `mxcli widget build --dir ./StudyWidgets` 应正常构建 widget 包。

**实际行为：**  
使用 `--dir` 参数时，esbuild 的入口路径出现重复（路径被拼接两次），导致构建失败。

**影响：**  
无法在项目根目录统一管理构建，必须先 `cd` 进 widget 目录才能构建。

**临时绕过方案：**  
```bash
cd StudyWidgets
~/.mxcli/daemon/mxcli-daemon widget build   # 不传 --dir，在包目录内运行
```

**建议：**  
修复 `--dir` 参数的路径拼接逻辑，使其能正确处理相对路径。

---

## Issue 3：`SHOW WIDGETS` 不显示未实例化的自定义 widget

**期望行为：**  
将 `StudyWidgets.mpk` 复制到 `TaskDemo/widgets/` 后，`SHOW WIDGETS` 应能列出包内的 widget，供开发者确认安装成功。

**实际行为：**  
`SHOW WIDGETS` 只列出已在页面中实例化的 widget，新安装但未在页面中使用的自定义 widget 不出现在结果中。

**影响：**  
无法验证 widget 是否安装成功，只能通过读取 XML 定义或构建日志来推断 type ID，体验较差。

**临时绕过方案：**  
直接从 widget XML 文件读取 `id` 属性获取 type ID，不依赖 `SHOW WIDGETS`。

**建议：**  
增加一个 `SHOW INSTALLED WIDGETS` 或 `SHOW WIDGET PACKAGES` 命令，列出 `widgets/` 目录中所有已安装的 `.mpk` 及其包含的 widget 定义，无论是否已实例化。

---

## Issue 4：页面 MDL 中使用自定义 widget 的语法未在文档中说明

**发现：**  
在 CREATE PAGE MDL 中引用自定义 pluggable widget，正确语法为：

```sql
PLUGGABLEWIDGET 'com.mendix.widget.custom.PrioritySelector.PrioritySelector' wPriority (
  priority: @Task/Priority,
  editable: true
)
```

有几个非直觉的约束：
1. 必须用 `PLUGGABLEWIDGET` 关键字 + 单引号包裹完整 type ID
2. widget 实例名（如 `wPriority`）和属性名**不能加引号**（与普通 MDL 标识符的习惯相反）
3. 不能用裸关键字（不能省略 `PLUGGABLEWIDGET` 前缀）

**建议：**  
在 `create-page` skill 和 CLAUDE.md 的页面语法表中补充 `PLUGGABLEWIDGET` 示例。

---

## Issue 5：PROTOTYPE 安全级别下 `CREATE USER ROLE` 与 `CREATE MODULE ROLE` 冲突

**发现：**  
当项目安全级别设为 `PROTOTYPE` 时，mxcli 会自动 provision `User` 用户角色和各模块的默认 module role。对这些已存在的角色再执行 `CREATE USER ROLE "User"` 或 `CREATE MODULE ROLE TaskMgr."User"` 会报冲突错误。

**正确做法：**  
```sql
ALTER USER ROLE "User" ADD MODULE ROLES (TaskMgr."User");
```

**建议：**  
在 `manage-security` skill 和安全配置文档中说明：Prototype 级别下哪些角色是自动创建的，对应 MDL 应使用 `ALTER` 而非 `CREATE`。

---

## Issue 6：`mxcli widget new --package` 生成的 package.xml xmlns 大小写错误

**发现：**  
`mxcli widget new --package` 生成的 `package.xml` 中，`clientModule` 的 XML namespace 被拼成小写：

```xml
<!-- 错误（生成的） -->
xmlns="http://www.mendix.com/clientmodule/1.0/"

<!-- 正确 -->
xmlns="http://www.mendix.com/clientModule/1.0/"
```

XML namespace 大小写敏感，错误的 xmlns 导致 `mx check` 无法解析 widget 文件声明，报 **CE0462**（找不到 widget）。

**影响：**  
生成的 widget 包无法通过 `mx check` 验证，必须手动修正 package.xml 的 xmlns 后重建 .mpk。

**临时绕过：**  
手动编辑 package.xml，将 `clientmodule/1.0/` 改为 `clientModule/1.0/`，再重跑 `mxcli widget build`。

**建议：**  
修复 `mxcli widget new --package` 的 package.xml 模板，使用正确大小写的 namespace URI。

---

## Issue 7：PROTOTYPE 安全级别下 module role 被自动 provision，`CREATE MODULE ROLE` 造成重复

**发现（补充 Issue 5 的细节）：**  
执行 `ALTER PROJECT SECURITY LEVEL PROTOTYPE` 后，mxcli 自动在 TaskMgr 下创建了 `TaskMgr.User` module role。随后的 MDL 脚本若再执行 `CREATE MODULE ROLE TaskMgr."User"` 会产生同名重复角色（CE1613），导致 `mx check` 报错「角色歧义」。

**影响：**  
项目 mx check 失败，需手动 DROP 重复角色并重建 GRANT 权限，增加额外修复步骤。

**建议：**  
- 在文档中明确说明 PROTOTYPE 级别会自动创建哪些 module roles
- 或让 `CREATE MODULE ROLE` 在角色已存在时静默跳过（CREATE OR REPLACE 语义）

---

## Issue 8：`mxcli-local run` 缺少 `-p` 参数说明

**发现：**  
文档和计划中的示例写的是 `~/.mxcli/local/mxcli-local run`（不带 `-p`），实际运行时需要明确指定项目路径：

```bash
~/.mxcli/local/mxcli-local run -p /mnt/data_sdd/study/TaskDemo/TaskDemo.mpr
```

不带 `-p` 会因找不到项目而失败或行为异常。

**建议：**  
在 `mxcli-local run --help` 和 `run-app` skill 中补充 `-p` 参数的必填说明及示例。

---

## Issue 9：首次启动 "Failed to synchronize demo users" NPE

**发现：**  
应用首次启动时日志中出现 NPE：`Failed to synchronize demo users`，根因是 System language 在启动时序中尚未就绪。

**影响：**  
demo user（`demo@test.com`）在第一次启动时可能无法登录；二次启动后消失，不影响正常使用。

**建议：**  
修复启动时序，确保 demo user 同步在 System language 初始化完成后执行。

---

## 备注

- mxcli 版本：daemon 版本（`~/.mxcli/daemon/mxcli-daemon`）
- Mendix 版本：11.10.0
- 操作系统：Linux (Ubuntu, kernel 6.8.0)
- 以上问题均已通过临时方案绕过，未阻塞正式功能交付
- 默认管理员账号：MxAdmin / Admin123!
