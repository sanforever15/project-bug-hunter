# project-bug-hunter

`project-bug-hunter` 是一个面向代码 Agent 的项目 BUG 检查与修复 Skill。它把“扫 BUG”约束成证据驱动的工程流程：先确认范围和授权，再收集证据、定位根因、修复已确认缺陷，并在完成前进行验证和复审。

这个 Skill 适合用于 Codex、Claude、OpenCode、OpenClaw 或其它兼容 `SKILL.md` 结构的代码 Agent。

## 核心能力

- 项目级 BUG 检查、缺陷巡检、回归风险排查。
- 测试失败、构建失败、CI 失败、运行时报错、接口异常、数据库异常、页面异常等问题定位。
- 支持 `discover-only`、`triage-to-fix`、`fix-approved` 三种任务模式。
- 多模块项目会先识别前端、后端、算法、资产采集等模块边界，并让用户选择全局或指定模块范围。
- 遇到数据库迁移、API 契约、权限、安全、依赖升级、破坏性操作、大范围重构等抉择点时，先展示方案让用户选择。
- 修复前要求证据门禁和最小反馈闭环，修复后要求验证、复审和剩余风险说明。

## 适用场景

- “帮我检查这个项目有没有 BUG。”
- “这个接口报 500，帮我定位并修复。”
- “CI 失败了，帮我排查原因。”
- “这个 monorepo 有前端、后端、算法和资产采集，帮我检查回归风险。”
- “最近改动后页面异常，帮我找根因并修复。”

不适合把它用于纯功能开发、页面设计、普通文档写作、需求脑暴，或没有仓库、日志、测试、配置等可验证对象的泛泛讨论。

## 安装方式

### 推荐：npx 安装

发布到 npm 后，可以直接安装到默认 Codex skills 目录：

```bash
npx project-bug-hunter install
```

如果 npm 包尚未发布，或想直接使用 GitHub 上的最新版本：

```bash
npx github:sanforever15/project-bug-hunter install
```

检查安装状态：

```bash
npx project-bug-hunter doctor
```

如果已经安装过，需要覆盖旧版本：

```bash
npx project-bug-hunter install --force
```

安装到自定义 skills 目录：

```bash
npx project-bug-hunter install --dir /path/to/skills
```

默认安装位置：

- 如果设置了 `CODEX_HOME`，安装到 `$CODEX_HOME/skills/project-bug-hunter`。
- 否则安装到 `~/.codex/skills/project-bug-hunter`。

Windows PowerShell 也可以直接使用：

```powershell
npx project-bug-hunter install
```

### 全局 npm 安装

如果你想长期使用这个命令，可以全局安装：

```bash
npm install -g project-bug-hunter
project-bug-hunter install
project-bug-hunter doctor
```

### 从 GitHub 手动安装

将本仓库克隆到 Codex 的 skills 目录下：

```powershell
git clone https://github.com/sanforever15/project-bug-hunter.git "$env:USERPROFILE\.codex\skills\project-bug-hunter"
```

macOS / Linux：

```bash
git clone https://github.com/sanforever15/project-bug-hunter.git ~/.codex/skills/project-bug-hunter
```

如果你设置了 `CODEX_HOME`，也可以安装到：

```bash
git clone https://github.com/sanforever15/project-bug-hunter.git "$CODEX_HOME/skills/project-bug-hunter"
```

安装后重新打开 Codex 会话，或让 Agent 重新加载 skills。

### 复制目录安装

也可以手动复制目录，确保目标结构如下：

```text
project-bug-hunter/
  SKILL.md
  agents/
    openai.yaml
```

其中 `SKILL.md` 是必需文件，`agents/openai.yaml` 用于提供 OpenAI/Codex 侧的展示名称、简介和默认提示词。

### 安装到其它 Agent

如果你的 Agent 支持 `SKILL.md` 风格的 skills，将整个 `project-bug-hunter` 目录复制到该 Agent 的 skills 搜索目录即可。不同工具的目录名称可能不同，请以对应 Agent 的文档为准。

## 使用方式

安装后，可以在请求中显式调用：

```text
Use $project-bug-hunter to 检查当前项目的 BUG 和回归风险。
```

多模块项目示例：

```text
Use $project-bug-hunter to 检查这个 monorepo。它包含前端、后端、算法和资产采集模块；请先让我选择检查范围，再开始排查。
```

修复指定问题示例：

```text
Use $project-bug-hunter to 排查并修复用户列表接口 500 的问题。修复前先给出证据和验证方式，遇到 API 契约变化时先让我选择。
```

只扫描不修复示例：

```text
Use $project-bug-hunter in discover-only mode to 扫描当前项目的高风险 BUG，只输出证据、严重程度和修复建议，不修改代码。
```

## 校验

检查 npm CLI：

```bash
npm test
```

如果你安装了 Codex 官方的 `skill-creator` 工具，也可以运行 quick validate 检查 skill 基本格式。

Windows 中文环境建议开启 UTF-8 模式：

```powershell
python -X utf8 <path-to-skill-creator>\scripts\quick_validate.py <path-to>\project-bug-hunter
```

校验通过时会输出：

```text
Skill is valid!
```

## 项目结构

```text
project-bug-hunter/
  bin/
    project-bug-hunter.js
  agents/
    openai.yaml
  test/
    cli.test.js
  LICENSE
  package.json
  README.md
  SKILL.md
```

## 许可证

本项目使用 MIT License，详见 [LICENSE](LICENSE)。
