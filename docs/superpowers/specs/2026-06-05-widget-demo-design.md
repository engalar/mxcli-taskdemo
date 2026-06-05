# Widget Demo — 设计文档

**日期：** 2026-06-05  
**目标：** 端到端演示 Mendix Pluggable Widget 的设计、实现与集成  
**业务场景：** 任务管理（Task Management）

---

## 1. 目标与范围

创建一个最小可运行的 Mendix 任务管理应用，包含两个自定义 pluggable widget，完整演示从 widget 源码到 Mendix 页面使用的全链路流程。

**在范围内：**
- 新建 Mendix 11.10 项目
- 一个 `StudyWidgets` 单包项目，含两个 widget
- 一个模块 `TaskMgr`，含实体、枚举、页面、导航、安全
- Widget 端到端构建与集成

**不在范围内：**
- 微流业务逻辑（仅用内置 CRUD 动作）
- 多用户权限
- 移动端适配

---

## 2. 领域模型

模块：`TaskMgr`

### 枚举

```
ENUM_Priority: Urgent | High | Medium | Low
ENUM_Status:   Todo | InProgress | Done
```

### 实体：Task（持久化）

| 属性 | 类型 | 约束 |
|------|------|------|
| Title | String(200) | NOT NULL |
| Priority | ENUM_Priority | — |
| Progress | Integer | DEFAULT 0 |
| Status | ENUM_Status | DEFAULT Todo |

---

## 3. Widget 设计

### Widget 包：StudyWidgets

单包项目，构建产物为 `StudyWidgets.mpk`，放入 Mendix 项目 `widgets/` 目录后生效。

---

### 3.1 PrioritySelector

**用途：** 用四色圆点可视化选择任务优先级。

**属性：**

| 属性名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `priority` | attribute (String) | 是 | 双向绑定 ENUM_Priority 的字符串值 |
| `editable` | boolean | 否 | false = 只读展示模式，默认 true |

**渲染：**
- 4 个圆点，颜色固定：Urgent=红(#ef4444)、High=橙(#f97316)、Medium=黄(#eab308)、Low=绿(#22c55e)
- 选中态：full opacity + box-shadow 发光
- 未选中态：opacity 0.3
- editable=false 时禁用点击，cursor=default

**交互：**
- 点击圆点 → 写入对应枚举字符串到 `priority` attribute
- 只读时无任何交互

---

### 3.2 ProgressRing

**用途：** 用圆形 SVG 进度环可视化任务完成百分比。

**属性：**

| 属性名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `progress` | attribute (Integer) | 是 | 0–100 整数，绑定 Task.Progress |
| `size` | string | 否 | "small"(40px) / "medium"(64px，默认) / "large"(96px) |
| `showLabel` | boolean | 否 | 是否在圆心显示百分比文字，默认 true |

**渲染：**
- SVG stroke-dashoffset 实现进度弧
- 颜色随进度变化：0-40% = 蓝(#6366f1)、41-70% = 黄(#eab308)、71-100% = 绿(#22c55e)
- showLabel=true 时在圆心显示 `{progress}%`
- 纯展示 widget，无交互

---

## 4. 页面设计

### Task_Overview（列表页）

- 布局：`Atlas_Core.Atlas_Default`
- 主体：DataGrid，数据源 `DATABASE TaskMgr.Task`
- 列：
  - Title（文字列）
  - Priority（PrioritySelector，editable=false，size=small）
  - Progress（ProgressRing，size=small，showLabel=true）
  - Status（动态文字）
- ControlBar：New（跳转 Task_NewEdit 新建）、Edit（跳转 Task_NewEdit 编辑）、Delete

### Task_NewEdit（编辑页）

- 布局：`Atlas_Core.PopupLayout`
- 主体：DataView，数据源来自上下文（从 Overview 传入）
- 表单字段：
  - Title → TextBox
  - Status → ComboBox（绑定 ENUM_Status）
  - Priority → PrioritySelector（editable=true）
  - Progress → TextBox（输入 0-100 数字）
- 侧边展示：ProgressRing（size=large，showLabel=true，实时展示当前 Progress）
- 按钮：Save（提交并关闭）、Cancel（取消）

---

## 5. 导航

- Profile：Responsive（Web）
- 主菜单添加一项：**任务管理** → 跳转 `TaskMgr.Task_Overview`
- 登录后首页：`TaskMgr.Task_Overview`

---

## 6. 安全

- 安全级别：Prototype（演示用）
- 模块角色：`TaskMgr.User`
- 用户角色：`User`，映射 `TaskMgr.User`
- Task 实体：User 角色拥有 CREATE / READ / WRITE / DELETE 权限
- 页面访问：Task_Overview、Task_NewEdit 均对 User 开放
- Demo 用户：`demo@test.com` / `Demo1234!`，角色 User

---

## 7. 构建 & 集成流程

```
# Step 1: 创建 Mendix 项目
mxcli new TaskDemo --version 11.10.0

# Step 2: 创建 widget 包骨架
cd TaskDemo
mxcli widget new StudyWidgets --package

# Step 3: 添加两个 widget
cd StudyWidgets
mxcli widget add-widget PrioritySelector \
  --property "priority:attribute:String" \
  --property "editable:boolean"
mxcli widget add-widget ProgressRing \
  --property "progress:attribute:Integer" \
  --property "size:string" \
  --property "showLabel:boolean"

# Step 4: 实现 JSX（手写）
# src/PrioritySelector.jsx
# src/ProgressRing.jsx

# Step 5: 构建 .mpk
mxcli widget build

# Step 6: 安装到 Mendix 项目
cp StudyWidgets.mpk ../TaskDemo/widgets/

# Step 7: MDL 脚本（mxcli exec）
# - 创建枚举 ENUM_Priority、ENUM_Status
# - 创建实体 Task
# - 创建页面 Task_Overview、Task_NewEdit
# - 配置安全、导航

# Step 8: 运行验证
mxcli-local build -p TaskDemo/TaskDemo.mpr
mxcli-local run
```

---

## 8. 文件结构

```
/mnt/data_sdd/study/
├── TaskDemo/                    # Mendix 项目
│   ├── TaskDemo.mpr
│   └── widgets/
│       └── StudyWidgets.mpk    # 安装进来的 widget 包
├── StudyWidgets/                # Widget 源码项目
│   ├── package.xml
│   ├── src/
│   │   ├── PrioritySelector.xml
│   │   ├── PrioritySelector.jsx
│   │   ├── ProgressRing.xml
│   │   └── ProgressRing.jsx
│   └── StudyWidgets.mpk        # 构建产物
└── mdlsource/
    ├── 01-enumerations.mdl
    ├── 02-entity.mdl
    ├── 03-pages.mdl
    ├── 04-security.mdl
    └── 05-navigation.mdl
```

---

## 9. 成功标准

- [ ] `mxcli widget build` 无错误，输出 `StudyWidgets.mpk`
- [ ] Mendix 项目能正常启动（`mxcli-local run`）
- [ ] Task_Overview 页面加载，PrioritySelector 和 ProgressRing 正常渲染
- [ ] 新建任务，选择优先级，值正确保存
- [ ] 修改 Progress 数值，ProgressRing 实时更新
