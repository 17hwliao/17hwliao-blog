# Skill · 个人 AI Agent 跨宿主 Skill 工程体系

一套轻量、模块化、跨宿主（**Codex / Claude Code / Antigravity / Orca**）的个人 AI Agent 技能套件。把研发阶段推进、轻量代码审查、前端工程规范与黑红 Neon 个人视觉语言，以及多 Agent「规划定制 + 派发执行 + 双侧垃圾回收」闭环沉淀为标准化、按需加载（Progressive Disclosure）的技能体系。

---

## 核心组成

整个体系统一收拢于 `Skill` 工程套件下，由四大核心模块协同运作：

| 模块 | 版本 | 开源仓库 | 核心职责 |
| :--- | :--- | :--- | :--- |
| **stage-pilot** | `v1.3.2` | [17hwliao/stage-pilot](https://github.com/17hwliao/stage-pilot) | 被动跟随多步骤开发：按可独立验收的完整成果划分阶段，连续完成当前已授权工作包；内置保存、恢复与跨会话交接，Stop 采用柔性提醒，含 **59 项自动化单元测试**。 |
| **light-code-review / zeview** | `v2.3.0` | [17hwliao/zeview](https://github.com/17hwliao/zeview) | 轻量分级代码 Review：区分普通阶段 Review、明确要求的全量 Review、修复后定向复核；支持 GitHub Review 回传与本地发现对账（`confirmed` / `rejected` / `stale` / `already_fixed` / `inconclusive`）。 |
| **frontend-core & personal-frontend** | `v1.0.0` / `v2.1.1` | [17hwliao/Zyntax](https://github.com/17hwliao/Zyntax) | 工程与视觉解耦：`frontend-core` 负责项目画像、状态与数据架构、异步回调安全、表单/权限/无障碍/性能与验收；`personal-frontend` 负责个人黑红 Neon Bento 视觉模板、像素网格切屏、五类语义按钮与默认按钮轻触声。 |
| **spec-and-dispatch** | 工作流 | Antigravity + Orca 编排 | 主控与执行分离闭环：主控 Agent 负责调研、技术栈选型、参考项目拆解并输出极细任务书，通过 `orca` CLI 自动定位当前工作区配置的执行 Agent（如 Codex）派发代码落地与测试，验收通过后自动完成执行侧与主控侧的双侧临时垃圾回收。 |

---

## 跨宿主实装与技术特点

- **三端宿主装配与独立状态隔离**：已完成 **Codex**（`~/.codex/skills`）、**Claude Code**（`~/.claude/skills`）、**Antigravity**（`~/.gemini/config/skills`）三端实装，各宿主状态与会话记录独立隔离、互不污染。
- **零外部第三方依赖**：仅依赖系统自带的 **PowerShell + Python 标准库**，无需额外安装运行时或商业服务。
- **渐进式披露（Progressive Disclosure）**：仅在任务命中触发条件时按需读取对应 `SKILL.md` 与参考规则，最大限度保持上下文清爽。

---

## 核心设计原则

1. **轻量克制**：只实现必要规则，优先复用现有状态、文件与命令。
2. **单一权威状态源**：按项目与会话身份定位唯一状态记录，避免多副本漂移。
3. **授权即直推到底**：当前请求内已授权的工作包连续完成，不因机械确认打断节奏；Stop 仅做柔性提醒。
4. **验证有证据**：普通阶段 Review、全量 Review 与定向复核边界分明，GitHub 回传独立核实并留存对账状态。
5. **收尾自动清理残留**：多 Agent 派发验收通过后，自动完成执行侧与主控侧的双侧临时垃圾回收。
