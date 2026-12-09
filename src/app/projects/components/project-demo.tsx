'use client'

import { useEffect, useState } from 'react'
import {
	Activity,
	ArrowDown,
	Check,
	CheckCheck,
	CircleDot,
	Database,
	FileCheck2,
	FileText,
	GitBranch,
	KeyRound,
	Layers,
	Music2,
	Pause,
	Play,
	Radio,
	RotateCcw,
	Route,
	Send,
	ShieldCheck,
	SkipForward,
	Sparkles,
	Terminal,
	Wallet,
	Waves,
	Wrench,
	type LucideIcon
} from 'lucide-react'

type Step = { label: string; detail: string; output: string; icon: LucideIcon }
type Demo = { title: string; subtitle: string; accent: string; steps: Step[] }
const demos: Record<string, Demo> = {
	zamap: {
		title: '纯 Go 单文件，把本机所有 AI-Agent 统一到同一控制面',
		subtitle: '103+ Agents → Immutable Snapshot → 4 Protocols & Built-in MCP',
		accent: '#e63946',
		steps: [
			{
				label: '无损接入',
				detail: '通过预览、局部改写与自动备份，将 Claude Code、Codex、OpenCode 等 103+ 客户端指向本机网关。',
				output: 'zamap agents connect --agent claude-code --model deepseek/deepseek-chat',
				icon: Terminal
			},
			{
				label: '快照控制面',
				detail: '管理台仅绑定 127.0.0.1，经 Origin/CSRF 校验写入 SQLite（AES-256-GCM 加密）并原子编译不可变 Snapshot。',
				output: 'SQLite + AES-256-GCM → atomic Snapshot(gen+1)',
				icon: Database
			},
			{
				label: '脱敏与中间件',
				detail: '请求经过五大 Go 原生中间件（fail-open）与隐私脱敏规则（fail-closed），绝不静默明文透传。',
				output: 'privacy(fail-closed): mask PII → placeholder map',
				icon: ShieldCheck
			},
			{
				label: '策略路由',
				detail: '数据面热路径只读 Snapshot，按 11 种路由策略、5 种 Prompt-Cache 亲和与意图路由选择上游。',
				output: 'router(smart + cache-affinity) → target model',
				icon: Route
			},
			{
				label: '四协议互转',
				detail: '双向转换 OpenAI Chat、Responses、Anthropic Messages 与 Gemini 流式与工具调用，并跨 SSE 还原脱敏占位符。',
				output: 'OpenAI / Responses / Anthropic / Gemini ↔ SSE restore',
				icon: Radio
			},
			{
				label: '内置 MCP 与账单',
				detail: '同一进程提供 POST /mcp（联网搜索、SSRF 防护抓取、媒体与共享记忆），并记录账单、Trace 与 OTLP。',
				output: 'POST /mcp (7 tools) + bills(USD/CNY) + trace',
				icon: Activity
			}
		]
	},
	zenbot: {
		title: '以桌面人物为入口，完成最小本地 AI 陪伴闭环',
		subtitle: '19-Part WebGL Rig → Pocket Chat → Multi-Provider & Pet Actions',
		accent: '#4d9cff',
		steps: [
			{
				label: '单屏常驻',
				detail: '启动锁定鼠标所在单屏，60 FPS 渲染 19 分件 WebGL 骨骼与独立坐姿，热插拔自动补偿坐标。',
				output: 'single-display lock → 60 FPS WebGL Rig (19 parts)',
				icon: Sparkles
			},
			{
				label: '配色热切换',
				detail: '支持极光蓝、绯红 Neon、赤陶、紫韵、玫红橙、暗夜纯黑与银白 7 套配色无闪烁原位切换。',
				output: 'setSkin(scheme) → hot-swap textures / sprite fallback',
				icon: Layers
			},
			{
				label: '袖珍弹窗',
				detail: '双击人物或快捷键贴边展开 352×488 DIP 无边框聊天窗，支持多图粘贴、项目搜索与隔离草稿。',
				output: 'pocket-chat(352×488 DIP) → follow character frame',
				icon: Send
			},
			{
				label: '本地多协议 API',
				detail: '内置 12 个服务商预设，Key 经 Electron safeStorage 加密保存，不透传给渲染进程。',
				output: 'safeStorage(key) → OpenAI / Anthropic / Gemini / Ollama',
				icon: KeyRound
			},
			{
				label: '增量流式对话',
				detail: '流式 delta 原地增量更新 DOM 不重建历史，对话记忆按项目目录原子写入本地 JSON。',
				output: 'stream.delta → in-place DOM + atomic local memory',
				icon: Radio
			},
			{
				label: '对话触发动作',
				detail: 'AI 通过 pet_action 工具或标记入队 15 个可用动作与 19 个表情，状态机按序执行并返回回执。',
				output: 'pet_action(wave/sit/hop) → bounded queue → receipt',
				icon: Activity
			}
		]
	},
	'ai-help-chat': {
		title: '只读你选中的单段对话，生成候选，发送权永远留给你',
		subtitle: 'Single Session → Redact → Draft 3 Replies → UIA Fill / Manual Send',
		accent: '#e63946',
		steps: [
			{
				label: '显式选会话',
				detail: '在 Windows 端读取本地只读 QQ 归档/微信数据源，或由 Android 通知会话归并并回填上下文。',
				output: 'allowlist(single-session, date-range) → local read',
				icon: Database
			},
			{
				label: '局域网直连',
				detail: '手机一键「载入电脑当前对话」经局域网 AES-GCM 加密导入历史（不传 Key），关闭免打扰后自动增量续写。',
				output: 'LAN AES-GCM import → incremental listener (no auto-bill)',
				icon: Layers
			},
			{
				label: '发送前脱敏',
				detail: '外发模型前自动替换手机号、邮箱、证件、银行卡与群昵称；API Key 仅存本机加密存储。',
				output: 'privacy.redact(PII) + Keystore / HKCU key',
				icon: ShieldCheck
			},
			{
				label: '判断与起草',
				detail: 'OpenAI / Anthropic 兼容协议一次完成意图判断与 8 种会话人格下的 3 条候选回复生成。',
				output: 'judge + draft(persona) → 3 candidate replies',
				icon: Sparkles
			},
			{
				label: 'PC UIA 填入',
				detail: '独立子进程按语义定位输入控件（优先 ValuePattern，已跑通 QQ NT 独立窗；微信 4.x 安全中止提示粘贴）。',
				output: 'uia.fill(ExEditor) → read-back verify / safe copy',
				icon: Terminal
			},
			{
				label: '人工确认发送',
				detail: '保留原有草稿、防重复与防错联系人；不按回车、不点发送、不碰转账或红包。',
				output: 'human confirm → manual send only',
				icon: FileCheck2
			}
		]
	},
	zelife: {
		title: '柔和极简的本地优先 Android 个人生活节律中枢',
		subtitle: 'Bento Overview → Exact Alarm · Smart Finance · Keystore Vault · Offline ASR',
		accent: '#5bc299',
		steps: [
			{
				label: '今日 Bento 总览',
				detail: '一屏聚合下一条精准提醒、本月花销预算、昨晚睡眠、加密密码本状态与今日待办，支持一键隐私打码。',
				output: 'BentoGrid(StateFlow) → mask(¥ ****)',
				icon: Layers
			},
			{
				label: '精确原生提醒',
				detail: '通过 AlarmManager.setAlarmClock() 实现精确到分钟的息屏唤醒提醒，支持通知栏快捷完成/推迟 10 分钟与重启恢复。',
				output: 'setAlarmClock(minute) → wake + snooze(10m) + boot-restore',
				icon: Activity
			},
			{
				label: '多账户与智能财报',
				detail: '事务化记账支持原子扣款与撤销；支持微信/支付宝 CSV、自由文本 AI 智能导入与 .zelife.json（SHA-256 防篡改）导出。',
				output: 'SQLite Tx + AI/CSV Import + .zelife.json(SHA-256)',
				icon: Wallet
			},
			{
				label: '硬件加密密码本',
				detail: 'AndroidKeyStore AES-256-GCM 逐条随机 IV 加密，生物识别解锁、切后台自动上锁、30 秒清空剪贴板且禁用云备份。',
				output: 'Keystore(AES-256-GCM) + Biometric + allowBackup=false',
				icon: ShieldCheck
			},
			{
				label: '端侧离线中文语音',
				detail: '内置 Sherpa-ONNX（paraformer-zh-small int8）硬件麦克风直录直转 + 口语数字归一化，高频指令本地 0ms 直出。',
				output: 'Sherpa-ONNX(int8) → local 0ms intent',
				icon: Waves
			},
			{
				label: 'AI 路由与预览确认',
				detail: '复杂长句可选 DeepSeek / OpenAI 兼容 API 兜底解析，所有解析结果先经预览确认再安全落入本地 SQLite。',
				output: 'optional LLM fallback → preview confirm → SQLite',
				icon: Sparkles
			}
		]
	},
	skill: {
		title: '跨宿主按需加载的个人 AI Agent 技能闭环',
		subtitle: 'Progressive Disclosure → stage-pilot · zeview · Zyntax · spec-and-dispatch',
		accent: '#e63946',
		steps: [
			{
				label: '渐进式触发',
				detail: '在 Codex、Claude Code、Antigravity 三端宿主中按任务命中条件按需读取 SKILL.md，各端状态独立隔离。',
				output: 'host(Codex/Claude/Antigravity) → load SKILL.md',
				icon: Layers
			},
			{
				label: '阶段推进',
				detail: 'stage-pilot（v1.3.2）按可独立验收的完整成果划分阶段，连续完成已授权工作包，内置保存/恢复/交接与柔性 Stop。',
				output: 'stage-pilot → bounded stage + 59 unit tests',
				icon: GitBranch
			},
			{
				label: '前端工程与视觉',
				detail: 'frontend-core 守住状态、异步安全、权限与无障碍验收；personal-frontend 按需启用黑红 Neon Bento、像素切屏与轻触声。',
				output: 'Zyntax(frontend-core + personal-frontend)',
				icon: Sparkles
			},
			{
				label: '分级代码审查',
				detail: 'zeview（v2.3.0）区分普通阶段 Review、全量 Review 与定向复核，并对 GitHub Review 回传做 5 态独立对账。',
				output: 'zeview → confirmed / rejected / stale / already_fixed',
				icon: ShieldCheck
			},
			{
				label: '规划与 Orca 派发',
				detail: 'spec-and-dispatch 由主控 Agent 输出极细任务书，经 orca CLI 自动派发给工作区执行 Agent 落地代码与测试。',
				output: 'spec → orca dispatch → worker build & test',
				icon: Route
			},
			{
				label: '双侧垃圾回收',
				detail: '主控验收通过后自动完成执行侧与主控侧的双侧临时垃圾回收，零第三方依赖且不留残留文件。',
				output: 'verify passed → dual-side GC → clean workspace',
				icon: CheckCheck
			}
		]
	},
	'trpc-agent-go': {
		title: '从一个问题，到一次完整的 Agent 协作',
		subtitle: 'Runner → Model → Tools → Events',
		accent: '#366d97',
		steps: [
			{
				label: '接收任务',
				detail: 'Runner 接收用户请求，建立会话上下文与可取消的执行任务。',
				output: 'runner.Run(ctx, userID, sessionID, message)',
				icon: Send
			},
			{ label: '模型决策', detail: 'LLM Agent 读取上下文，决定直接回答还是调用工具。', output: 'model → tool_call: search_knowledge', icon: Sparkles },
			{ label: '调用工具', detail: '执行 Function Tool 或 MCP 工具，将结果返回当前 Agent。', output: 'tool.result → context / memory', icon: Wrench },
			{
				label: '工作流编排',
				detail: 'Graph / Chain / Parallel 工作流组织下一步，状态沿执行路径传递。',
				output: 'graph: analyze → process → report',
				icon: GitBranch
			},
			{ label: '流式返回', detail: 'Runner 将事件流交给调用端，同时保留 tracing 与会话状态。', output: 'event.stream → response + trace', icon: Waves }
		]
	},
	'sql-sentinel': {
		title: '先收集证据，再讨论 SQL 优化',
		subtitle: 'Admission → Proposal → Evidence',
		accent: '#547c65',
		steps: [
			{ label: 'SQL 准入', detail: '解析 SQL AST，并检查只读范围、表白名单与授权。', output: 'admission: bounded SELECT / scope checked', icon: ShieldCheck },
			{ label: '计划证据', detail: '读取 Schema、快照与基线 EXPLAIN，保留诊断依据。', output: 'schema + snapshot + baseline EXPLAIN', icon: Database },
			{
				label: '有界提案',
				detail: 'Eino 生成有限的索引或改写候选，确定性 Go 代码负责校验。',
				output: 'CandidateSpec → structure / safety checks',
				icon: Sparkles
			},
			{
				label: '隔离验证',
				detail: '候选方案仅在授权的影子环境中验证，不对生产库执行 DDL。',
				output: 'shadow.validate(candidate) → plan evidence',
				icon: Layers
			},
			{
				label: '报告与审批',
				detail: '默认形成 L1 报告。A/B 与更高等级证据需要独立审批和实际测量。',
				output: 'L1 report → immutable hash → approval',
				icon: FileCheck2
			}
		]
	},
	agentmesh: {
		title: '让一次模型请求，有边界也有来路',
		subtitle: 'One gateway. Every request accounted for.',
		accent: '#4b7d73',
		steps: [
			{ label: '客户端接入', detail: 'CLI、应用或控制台通过统一 HTTP 契约提交请求。', output: 'POST /v1/chat/completions', icon: Send },
			{ label: '身份与权限', detail: '识别租户密钥，检查模型权限与速率限制。', output: 'tenant → model authorization → rate limit', icon: KeyRound },
			{ label: '预算预留', detail: '执行预算预留；可选人民币钱包与预算单位分别管理。', output: 'reserve → budget / optional wallet', icon: Wallet },
			{ label: '模型路由', detail: '按策略选择 Ark、Ollama 或兼容平台，也可通过 mTLS runner 执行。', output: 'route → provider / mTLS runner', icon: Route },
			{ label: '流式转发', detail: '转发响应并传播取消信号；首个数据块发出后不切换模型。', output: 'stream → forward / cancel propagation', icon: Radio },
			{ label: '结算与追踪', detail: '写入用量、结算记录与 trace。不确定的货币用量进入对账。', output: 'settlement → ledger + trace', icon: Activity }
		]
	},
	zenix: {
		title: '让音乐回到自己的空间，还能随时开唱与局域网 PK',
		subtitle: 'Golden Sources · Multi-View Space · Karaoke & LAN PK · Zenbot Rig',
		accent: '#846b9f',
		steps: [
			{ label: '黄金多源与曲库', detail: '动态候选预算 + 跨平台同名同录音自动补位，搭配短试听零出声拦截、自愈缓存与可视导入进度卡。', output: 'golden-sources / local-audio → self-healing cache', icon: Music2 },
			{ label: '多视图音乐空间', detail: '在贴纸拼贴、多轨环绕与极简列表间自由切换，保留同一播放上下文与歌词时间轴。', output: 'sticker collage / orbit / list → shared queue', icon: Layers },
			{ label: '一键生成伴奏', detail: '个人 K 歌台前置伴奏引导，Spleeter FP16 + SwiftF0 本地生成伴奏与音高表（20/20 批测均值 14.55s/首）并缓存复用。', output: 'Spleeter FP16 + SwiftF0 → pitch chart cached', icon: Sparkles },
			{ label: '专注演唱与红蓝 PK', detail: '平滑声线音高轨 + 实时音准角标 + 结算卡；支持 zenix://karaoke-join 单行邀请链接一键快加局域网红蓝 PK。', output: 'zenix://karaoke-join → LAN Red vs Blue PK', icon: Radio },
			{ label: 'Zenbot 陪伴小人', detail: '19 分件 7 配色热切换 + 校准坐姿 + 核心热区防误触透明穿透，零干扰陪伴听歌与练唱。', output: '19-part Rig · 7 skins · transparent passthrough', icon: Waves }
		]
	},
	'table-card': {
		title: '在终端里，和朋友坐到同一桌',
		subtitle: 'Select → Join → Ready → Play',
		accent: '#8c7053',
		steps: [
			{ label: '选择游戏', detail: '从终端选择游戏。联网模式与离线 Snake、文字冒险各有入口。', output: '> select game: 五子棋', icon: Terminal },
			{ label: '连接房间', detail: '连接可达的服务器，用六位房间码加入同一场游戏。', output: '> room: 178100 · sample room', icon: KeyRound },
			{ label: '准备开局', detail: '玩家准备后，由房主开始。聊天与在线状态贯穿房间流程。', output: '> players ready · host starts', icon: CheckCheck },
			{ label: '校验落子', detail: 'Go 服务端校验玩家操作与当前回合，拒绝不符合规则的动作。', output: '> action: place(3, 3) → validated', icon: ShieldCheck },
			{ label: '同步视图', detail: '通过 WebSocket 同步双方棋盘，继续下一回合。此处为步骤演示。', output: '> broadcast → both boards updated', icon: Radio }
		]
	}
}

function DemoScene({ slug, step, playing, logo }: { slug: string; step: number; playing: boolean; logo: string }) {
	if (slug === 'zenix')
		return (
			<div className='demo-music-scene' aria-label='音乐空间流程示意'>
				<div className='demo-music-orbit'>
					<span className='orbit-label orbit-source'>自定义源</span>
					<span className='orbit-label orbit-cache'>本地缓存</span>
					<div className='demo-record' data-running={playing && step >= 3}>
						<img src={logo} alt='' />
					</div>
					<span className='orbit-label orbit-library'>我的曲库</span>
					<span className='orbit-label orbit-lyrics'>时间轴歌词</span>
				</div>
				<div className='demo-waveform' data-running={playing && step >= 3}>
					{Array.from({ length: 28 }, (_, index) => (
						<i key={index} style={{ height: `${12 + ((index * 17 + 7) % 39)}px`, animationDelay: `${index * 0.06}s` }} />
					))}
				</div>
				<p className='demo-scene-caption'>音乐空间示意 · 不播放音频</p>
			</div>
		)
	if (slug === 'table-card')
		return (
			<div className='demo-terminal-scene' aria-label='终端五子棋流程示意'>
				<div className='demo-terminal-title'>
					<Terminal size={14} /> TABLECARD / ROOM 178100
				</div>
				<div className='demo-board'>
					{Array.from({ length: 49 }, (_, index) => {
						const stones = [24, 25, 17, 31, 23]
						const order = stones.indexOf(index)
						return <span key={index}>{step >= 3 && order >= 0 && order < step - 1 && <i className={order % 2 ? 'stone-white' : 'stone-black'} />}</span>
					})}
				</div>
				<div className='demo-terminal-line'>
					<span>❯</span>
					{step < 2 ? '等待玩家就绪' : step < 3 ? '双方已就绪' : step === 3 ? 'server: validating action' : 'websocket: state synchronized'}
					<i />
				</div>
			</div>
		)
	if (slug === 'sql-sentinel')
		return (
			<div className='demo-sql-scene'>
				<div className='demo-editor-top'>
					<Database size={14} /> query.sql <span>READ ONLY</span>
				</div>
				<pre>
					<span>SELECT</span> id, title{`\n`}
					<span>FROM</span> articles{`\n`}
					<span>WHERE</span> author_id = ?;
				</pre>
				<div className='demo-plan'>
					<div>
						<span>AST</span>
						<strong>{step >= 0 ? '只读准入' : '待开始'}</strong>
					</div>
					<div>
						<span>EXPLAIN</span>
						<strong>{step >= 1 ? '基线已读取' : '等待证据'}</strong>
					</div>
					<div>
						<span>SHADOW</span>
						<strong>{step >= 3 ? '隔离验证' : '尚未验证'}</strong>
					</div>
				</div>
				<div className='demo-evidence'>
					<ShieldCheck size={17} />
					<span>L1 · 计划证据</span>
					<small>{step >= 4 ? '等待人工审批' : '证据链逐步建立'}</small>
				</div>
			</div>
		)
	if (slug === 'zamap')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Terminal size={15} /> 103+ Agents
					</span>
					<span>
						<Layers size={15} /> CLI / TUI
					</span>
					<span>
						<FileText size={15} /> 12-Page Web
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>Zamap Single Binary</strong>
						<span>{step < 2 ? 'SQLite · AES-256-GCM · Snapshot' : step < 4 ? '隐私脱敏 · 11 种路由策略' : '四协议互转 · Built-in MCP'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 3}>OpenAI / Responses</span>
					<span data-active={step >= 4}>Anthropic / Gemini</span>
					<span data-active={step >= 5}>POST /mcp</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? 'Snapshot(RO) → 4 Protocols + 7 MCP Tools + Bills' : '控制面与数据面隔离，零外部服务依赖'}</p>
			</div>
		)
	if (slug === 'zenbot')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Sparkles size={15} /> 19 Parts · 19 Exprs
					</span>
					<span>
						<Layers size={15} /> 7 Skins
					</span>
					<span>
						<Send size={15} /> Pocket Chat
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>Zenbot Electron Pet</strong>
						<span>{step < 2 ? 'WebGL Rig · 60 FPS · 单屏锁定' : step < 4 ? 'safeStorage · 12 预设 · 多图对话' : 'pet_action · 15 动作队列'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 3}>OpenAI / DeepSeek</span>
					<span data-active={step >= 4}>Anthropic / Gemini</span>
					<span data-active={step >= 5}>Local Memory</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? '15 motions · 19 expressions · 195/195 tests passing' : '单机轻量常驻，配置与记忆纯本地可控'}</p>
			</div>
		)
	if (slug === 'ai-help-chat')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Terminal size={15} /> Windows PySide6
					</span>
					<span>
						<Layers size={15} /> Android 原生 App
					</span>
					<span>
						<ShieldCheck size={15} /> 单会话白名单
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>AI Help Chat v0.1.0</strong>
						<span>{step < 2 ? '本地只读 · 局域网 AES-GCM' : step < 4 ? '脱敏 · 8 人格 · 3 候选' : 'UIA 语义填入 · 永不自动发送'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 3}>OpenAI / Anthropic</span>
					<span data-active={step >= 4}>QQ NT UIA / 微信复制</span>
					<span data-active={step >= 5}>人工确认发送</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? '绝不自动发送消息 · 隐私本地可控 · GPL-3.0' : 'Windows + Android 双端独立闭环'}</p>
			</div>
		)
	if (slug === 'zelife')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Layers size={15} /> Bento 总览
					</span>
					<span>
						<Waves size={15} /> 离线中文 ASR
					</span>
					<span>
						<ShieldCheck size={15} /> Keystore 加密
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>zelife Android v0.1.0</strong>
						<span>{step < 2 ? 'Kotlin Compose · 精确闹钟提醒' : step < 4 ? '事务化记账 · AES-256-GCM 密码本' : 'Sherpa-ONNX · 0ms 本地直出 / AI 兜底'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 2}>SQLite 事务</span>
					<span data-active={step >= 3}>.zelife.json</span>
					<span data-active={step >= 5}>DeepSeek / OpenAI</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? '17/17 JVM 单测 · 0 errors · 本地优先隐私可控' : '柔和极简 Bento 视图，原生可靠不依赖云端'}</p>
			</div>
		)
	if (slug === 'skill')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Terminal size={15} /> Codex
					</span>
					<span>
						<Layers size={15} /> Claude Code
					</span>
					<span>
						<Sparkles size={15} /> Antigravity / Orca
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>Skill Engineering Suite</strong>
						<span>{step < 2 ? 'Progressive Disclosure · 单一权威状态源' : step < 4 ? 'stage-pilot · zeview · Zyntax' : 'spec-and-dispatch · 双侧垃圾回收'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 1}>stage-pilot v1.3.2</span>
					<span data-active={step >= 3}>zeview v2.3.0</span>
					<span data-active={step >= 4}>Zyntax + Orca</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? '零第三方依赖（PowerShell + Python 标准库）· 三端状态隔离' : '轻量克制、渐进式披露、验收留痕'}</p>
			</div>
		)
	if (slug === 'agentmesh')
		return (
			<div className='demo-gateway-scene'>
				<div className='gateway-clients'>
					<span>
						<Terminal size={15} /> CLI
					</span>
					<span>
						<Layers size={15} /> App
					</span>
					<span>
						<FileText size={15} /> Console
					</span>
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-core' data-running={playing}>
					<img src={logo} alt='' />
					<div>
						<strong>AgentMesh</strong>
						<span>{step < 3 ? '租户 · 权限 · 预算' : '模型路由 · 流式响应'}</span>
					</div>
					<i />
				</div>
				<ArrowDown size={22} className='gateway-arrow' />
				<div className='gateway-providers'>
					<span data-active={step >= 3}>Ark</span>
					<span>Ollama</span>
					<span>OpenAI-compatible</span>
				</div>
				<p className='demo-scene-caption'>{step >= 5 ? 'usage → ledger → trace' : '统一入口，保留每次请求的轨迹'}</p>
			</div>
		)
	return (
		<div className='demo-agent-scene'>
			<div className='agent-message'>
				<Send size={14} />
				<span>分析资料，并整理一份报告。</span>
			</div>
			<div className='agent-runtime'>
				<div className='agent-model' data-active={step >= 1}>
					<Sparkles size={24} />
					<strong>LLM Agent</strong>
					<span>reason · act · observe</span>
				</div>
				<div className='agent-tools'>
					<span data-active={step >= 2}>
						<Wrench size={14} /> Tools / MCP
					</span>
					<span data-active={step >= 3}>
						<GitBranch size={14} /> Graph / Chain
					</span>
					<span data-active={step >= 4}>
						<Database size={14} /> Session / Memory
					</span>
				</div>
			</div>
			<div className='agent-event-stream'>
				{['event.started', 'tool.result', 'response.delta'].map((text, index) => (
					<span key={text} data-active={step >= index * 2}>
						<i />
						{text}
					</span>
				))}
			</div>
		</div>
	)
}

export function ProjectDemo({ slug, name, logo }: { slug: string; name: string; logo: string }) {
	const demo = demos[slug]
	const [step, setStep] = useState(-1)
	const [playing, setPlaying] = useState(false)
	useEffect(() => {
		if (!playing) return
		const timer = window.setTimeout(() => {
			if (step >= demo.steps.length - 1) setPlaying(false)
			else setStep(value => value + 1)
		}, 1600)
		return () => window.clearTimeout(timer)
	}, [playing, step, demo.steps.length])
	const play = () => {
		if (playing) {
			setPlaying(false)
			return
		}
		if (step < 0 || step >= demo.steps.length - 1) setStep(0)
		setPlaying(true)
	}
	const current = step >= 0 ? demo.steps[step] : null
	return (
		<section data-ui-surface='panel' className='project-demo' style={{ '--demo-accent': demo.accent } as React.CSSProperties} aria-label={`${name} 交互流程演示`}>
			<div className='demo-window-bar'>
				<span>
					<i />
					<i />
					<i />
				</span>
				<p>{slug} / interactive overview</p>
				<span className='demo-label'>流程演示</span>
			</div>
			<div className='demo-intro'>
				<p className='eyebrow'>HOW IT WORKS</p>
				<h2>{demo.title}</h2>
				<p>{demo.subtitle}</p>
			</div>
			<div className='demo-main'>
				<div className='demo-scene'>
					<DemoScene slug={slug} step={step} playing={playing} logo={logo} />
				</div>
				<div className='demo-step-detail'>
					<span className='demo-step-count'>{step < 0 ? 'READY' : `${String(step + 1).padStart(2, '0')} / ${String(demo.steps.length).padStart(2, '0')}`}</span>
					<h3>{current?.label || '跟着一次流程，认识这个项目。'}</h3>
					<p>{current?.detail || '点击开始，观察每一步如何传递。也可以直接选择下方的节点。'}</p>
					<code>{current?.output || 'await interaction.start()'}</code>
				</div>
			</div>
			<div className='demo-flow' style={{ '--step-count': demo.steps.length } as React.CSSProperties}>
				{demo.steps.map(({ label, icon: Icon }, index) => (
					<button
						key={label}
						data-state={index === step ? 'active' : index < step ? 'done' : 'pending'}
						aria-pressed={index === step}
						onClick={() => {
							setPlaying(false)
							setStep(index)
						}}>
						<span>{index < step ? <Check size={17} /> : <Icon size={17} />}</span>
						<strong>{label}</strong>
						<small>{String(index + 1).padStart(2, '0')}</small>
					</button>
				))}
			</div>
			<div className='demo-controls'>
				<button className='button-dark' onClick={play} aria-label={playing ? '暂停流程演示' : '播放流程演示'}>
					{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? '暂停' : step === demo.steps.length - 1 ? '重新播放' : '开始演示'}
				</button>
				<button
					className='button-light'
					onClick={() => {
						setPlaying(false)
						setStep(value => Math.min(demo.steps.length - 1, value + 1))
					}}
					disabled={step === demo.steps.length - 1}>
					<SkipForward size={15} />
					下一步
				</button>
				<button
					className='icon-button'
					aria-label='重置流程演示'
					onClick={() => {
						setPlaying(false)
						setStep(-1)
					}}>
					<RotateCcw size={16} />
				</button>
				<p role='status'>{step === demo.steps.length - 1 && !playing ? '演示结束' : playing ? '演示播放中' : '点击运行，或逐步查看'}</p>
			</div>
			<p className='demo-footnote'>依据仓库 README 绘制的交互示意，不连接真实服务，不执行项目命令。</p>
		</section>
	)
}
