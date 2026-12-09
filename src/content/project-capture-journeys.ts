import type { ProjectJourney, ProjectShot } from './project-showcases'

const repositories: Record<string, string> = {
	zamap: 'https://github.com/17hwliao/zamap/tree/362addbaa34857214a7aa1256893e81f010b1f30',
	zenbot: 'https://github.com/17hwliao/zebot/tree/786ee1ef583d57e8613343dc27097d363c8e40f0',
	'ai-help-chat': 'https://github.com/202-TM/ai_help_chat/tree/b3e785177eff7af668596f11a3b581c8a735f0b3',
	zelife: 'https://github.com/17hwliao/zelife/tree/6fc9dd7c0eff2a8ce79460cf82987721d516d83e',
	skill: 'https://github.com/17hwliao/stage-pilot/tree/5cc8dc4007dd7329a469d520252c83ba0424cd47',
	'sql-sentinel': 'https://github.com/17hwliao/sql-sentinel/tree/9c5807796663ac1a8d77c3b1d80108db60f88e38',
	agentmesh: 'https://github.com/17hwliao/AgentMesh/tree/3742edac014fbf32c6daeff027e35218d93a9185',
	zenix: 'https://github.com/17hwliao/Zenix'
}
function frame(project: string, id: string, title: string, action: string, result: string, boundary: string): ProjectShot {
	const prefix = { zamap: 'zamap', zenbot: 'zenbot', 'ai-help-chat': 'aihelp', zelife: 'zelife', skill: 'skill', 'sql-sentinel': 'sql', agentmesh: 'mesh', zenix: 'zenix' }[project]
	return {
		id, title, src: `/images/projects/showcase/${prefix}-journey-${id}.png`, description: result, alt: `${title}：${result}`,
		source: repositories[project], provenance: project === 'sql-sentinel' ? '真实前端 · CLI 证据回放' : project === 'zenix' ? '完整 App · 隔离实际曲库' : project === 'zenbot' ? '仓库实机校验 · Rig 资产证据' : project === 'ai-help-chat' ? 'v0.1.0 实机界面 · PySide6 黑红 Neon 浮层' : project === 'zelife' ? '仓库官方视觉资产 · v0.1.0（6fc9dd7）' : project === 'skill' ? '体系架构图 · Skill 跨宿主套件' : '实际本地运行 · 操作后取图',
		capture: { action, result, boundary }
	}
}
const zamapBoundary = '纯 Go 单文件 Zamap 在本机临时数据目录运行，管理台绑定 127.0.0.1 loopback，使用本地模拟 Provider 配置，不调用真实付费模型 API。'
const zenbotBoundary = '来自 Zenbot 仓库提交 786ee1e 的本地 Rig 美术与步态实机验收图，不涉及真实第三方付费 API 联调。'
const aihelpBoundary = '来自 ai_help_chat v0.1.0（b3e7851）实机 PySide6 界面截图装裱，仅含示例配置与占位文案，不含真实个人聊天记录或密钥。'
const zelifeBoundary = '来自 zelife 仓库提交 6fc9dd7 的官方视觉封面与双主题矢量横幅资产；真机 UI 与锁屏闹钟唤醒已在物理 Android 设备实测验证。'
const skillBoundary = '基于 Skill 工作区权威文档与三端装配清单绘制的 1280×720 架构总览图，用于说明跨宿主组成与编排闭环。'
const sqlBoundary = '真实 CLI 产物与归档 EXPLAIN 的只读回放，本次没有重新进行数据库性能测量。取图对长证据使用滚动视窗，未改写数据或判定。'
const meshBoundary = '实际本地 Go 网关与临时租户，适配器均为显式 mock；不代表在线模型质量或真实账单。'
const musicBoundary = '完整 App 与实际 LocalLibrary / PersonalStore，独立资料目录、四首已有音频、静音无头浏览器。'
const zenixUpgradeBoundary = '来自 Zenix Music Player 最新 Electron 实机渲染截屏（PC 1281×861 原图与 390px 移动/坐姿对照装裱），未篡改界面内容。'

export const projectJourneyAdditions: Record<string, { shots: ProjectShot[]; journeys: ProjectJourney[] }> = {
	zamap: {
		journeys: [
			{ id: 'control-plane', title: '控制面总览与服务商', description: '从不可变快照总览出发，配置本机多协议模型服务商。', shots: ['overview', 'providers'] },
			{ id: 'agents-routing', title: 'Agent 接入与路由组', description: '无损连接 103+ Agent 客户端，再用 11 种路由策略编排请求。', shots: ['agents', 'routing'] },
			{ id: 'privacy-library', title: '隐私脱敏与资源库', description: '开启 fail-closed 脱敏边界，集中托管全局与项目级资产。', shots: ['privacy', 'library'] }
		],
		shots: [
			frame('zamap', 'providers', '44+ 服务商预设与本地接入', '切换至服务商视图，查看已写入 SQLite 的本地模拟服务商与厂商预设入口。', '已配置的 OpenAI 兼容与 Ollama 本地服务商直接入库，支持协议切换与独立代理配置。', zamapBoundary),
			frame('zamap', 'routing', '高级路由策略与追踪视图', '切换至路由组面板，查看多策略路由、嵌套组与实时追踪入口。', '集中管理 11 种路由策略、Prompt-Cache 亲和与意图路由配置，数据面热路径只读快照。', zamapBoundary),
			frame('zamap', 'library', '四类共享资产资源库', '切换至资源库视图，查看 instruction / mcp_server / skill / subagent 托管界面。', '统一托管跨 Agent 共享指令、MCP 服务、技能与子代理，支持 diff 预览与精准回滚。', zamapBoundary)
		]
	},
	zenbot: {
		journeys: [
			{ id: 'rig-art', title: '19 分件拆解与合成', description: '从像素合成对照回到 19 分件骨骼网格拆解。', shots: ['compose', 'parts'] },
			{ id: 'expressions-alpha', title: '表情系统与边缘校验', description: '核对 19 套独立表情与透明通道抗锯齿表现。', shots: ['expressions', 'alpha'] },
			{ id: 'gait-hair', title: '步态周期与长发锚定', description: '观察行走全周期防穿模约束与长发跟随稳定度。', shots: ['gait', 'hair'] }
		],
		shots: [
			frame('zenbot', 'parts', '19 分件骨骼与网格拆解总览', '展开 Zenbot 全部可动分件贴图与层级关系图。', '头发、耳机、夹克、裙摆、四肢与校准坐姿图分件清晰，支持 7 套配色独立替换。', zenbotBoundary),
			frame('zenbot', 'alpha', '透明通道与深浅背景边缘校验', '在深浅对比底色上检查人物主图 Alpha 通道边缘。', '人物轮廓干净利落，在桌面壁纸与博客深浅主题下均无白边杂色。', zenbotBoundary),
			frame('zenbot', 'hair', '长发锚定与运动跟随回归图', '对比修复后的行走周期长发变形与头部锚点跟随。', '长发随步态自然摆动且紧贴头部锚点，消除撕裂与脱节问题。', zenbotBoundary)
		]
	},
	'ai-help-chat': {
		journeys: [
			{ id: 'onboarding', title: '首次指引与安全边界', description: '从本地密钥配置到手动确认发送与手机局域网接入说明。', shots: ['onboarding', 'finish'] },
			{ id: 'persona-settings', title: '会话人格与回复偏好', description: '单会话独立人格设定与全局口吻、上下文条数偏好。', shots: ['persona', 'settings'] },
			{ id: 'activity-models', title: '脱敏过程与多协议模型', description: '实时步骤诊断面板与 OpenAI / Anthropic 双协议模型配置。', shots: ['activity', 'models'] }
		],
		shots: [
			frame('ai-help-chat', 'finish', '手动发送红线与手机局域网访问指引', '翻至操作指引末页，核对生成候选与手动确认流程。', '明确提示助手不按回车、不自动发送、不碰转账红包，并给出局域网访问说明。', aihelpBoundary),
			frame('ai-help-chat', 'settings', '语言、回复偏好与说话风格设置', '打开设置页查看界面语言、关系背景、说话风格与上下文条数。', '支持随时重开操作指南并细粒度控制回复风格与参考上下文长度。', aihelpBoundary),
			frame('ai-help-chat', 'models', 'OpenAI / Anthropic 协议与双端配置同步', '滚动至设置页语言模型区域，查看起草来源、模型获取与思考模式开关。', '统一支持 OpenAI 与 Anthropic 兼容协议，支持获取模型列表与安全切换来源。', aihelpBoundary)
		]
	},
	zelife: {
		journeys: [
			{ id: 'visual-identity', title: '软件视觉封面与图标', description: '暖奶油柔和极简视觉语言与圆角几何 Z 轨道应用图标。', shots: ['cover', 'icon'] },
			{ id: 'repo-banners', title: '深浅双主题仓库横幅', description: '对照暗色黑红 Neon 与浅色暖白 Bento 模块架构横幅。', shots: ['banner-dark', 'banner-light'] }
		],
		shots: [
			frame('zelife', 'icon', '圆角几何 Z 轨道应用图标', '在柔和暖奶油展示底板上呈现 1024×1024 原始应用图标。', '应用图标融合微仪表盘轨道曲线与柔光渐变，适配 Android 自适应图标。', zelifeBoundary),
			frame('zelife', 'banner-light', '浅色暖白仓库总览横幅', '将 assets/github-cover-light.svg 无损矢量渲染为 1280×640 浅色横幅。', '呈现 Apple 柔和极简浅色系与精确提醒、资金管理、密码本、睡眠语音四大能力卡片。', zelifeBoundary)
		]
	},
	skill: {
		journeys: [
			{ id: 'suite-overview', title: '四大核心组成与三端装配', description: '统一收拢 stage-pilot、zeview、Zyntax 与 spec-and-dispatch，并展示三端宿主隔离装配。', shots: ['overview', 'hosts'] },
			{ id: 'workflow-dispatch', title: '分级审查与规划派发闭环', description: '从阶段推进与 5 态发现对账，到主控规划、Orca 派发执行与双侧垃圾回收。', shots: ['review', 'dispatch'] }
		],
		shots: [
			frame('skill', 'hosts', 'Codex / Claude Code / Antigravity 三端装配拓扑', '对照三端宿主的技能安装路径、状态隔离边界与零第三方依赖特性。', '三端共享单一权威源码，按渐进式披露按需加载，各自运行状态独立隔离。', skillBoundary),
			frame('skill', 'dispatch', 'spec-and-dispatch 四阶段编排与双侧垃圾回收', '串联主控深度规划、Orca 自动派发执行、证据验收与双侧临时文件清理。', '规划与编码职责分离，验收通过后自动清理执行侧与主控侧临时残留。', skillBoundary)
		]
	},
	'sql-sentinel': {
		journeys: [
			{ id: 'diagnosis', title: '诊断与假设', description: '先看结论，再逐项读依据与待验证条件。', shots: ['report', 'hypothesis', 'verification'] },
			{ id: 'plan', title: '执行计划核对', description: '比较访问路径，再回到计划原文。', shots: ['plan', 'plan-source'] },
			{ id: 'evidence', title: '证据与原始产物', description: '核对结论资格、完整 JSON 与诊断来源。', shots: ['evidence', 'raw', 'diagnostic-source'] }
		],
		shots: [
			frame('sql-sentinel', 'hypothesis', '读取第一条诊断假设', '在报告中定位首条诊断假设。', '显示实际诊断事实与需要进一步验证的条件。', sqlBoundary),
			frame('sql-sentinel', 'verification', '逐项核对待验证条件', '滚动到后续假设与待验证清单。', '把候选方向与后续验证要求放在同一阅读上下文。', sqlBoundary),
			frame('sql-sentinel', 'plan-source', '回到计划原始证据', '切换执行计划并阅读原始比较 JSON。', '结构化对照可以继续追到具体的归档计划字段。', sqlBoundary),
			frame('sql-sentinel', 'raw', '打开完整报告', '在实际报告页切换“原始报告”。', '完整产物与报告标识保留在同一界面，方便交叉核对。', sqlBoundary),
			frame('sql-sentinel', 'diagnostic-source', '定位诊断产物的来源', '在原始报告中滚动定位 diagnostic_hypotheses.json。', '实际生成的假设与来源字段可从展示结论回查。', sqlBoundary)
		]
	},
	agentmesh: {
		journeys: [
			{ id: 'request', title: '正常请求', description: '选择路由、输入、接收数据，再到完成。', shots: ['input', 'direct-stream', 'direct-result'] },
			{ id: 'fallback', title: '首块前故障转移', description: '从模型目录，看到备用路径接续返回。', shots: ['models', 'stream', 'call'] },
			{ id: 'recovery', title: '失败与主动停止', description: '观察失败反馈，再切换路由主动中断。', shots: ['error', 'cancel'] }
		],
		shots: [
			frame('agentmesh', 'input', '选择路由并准备发送', '选择 local-direct，输入本地链路检查请求。', '发送前的模型、输入与输出限制明确可见。', meshBoundary),
			frame('agentmesh', 'direct-stream', '正常路由开始流式返回', '向真实 Go 网关发送请求，在流式响应中取图。', '本地适配器的数据块经实际 SSE 读取逻辑逐步进入对话。', meshBoundary),
			frame('agentmesh', 'direct-result', '正常调用完成', '等待同一次真实请求读完，并观察状态恢复。', '完整回复和本次调用状态一起保留，界面可继续发送。', meshBoundary),
			frame('agentmesh', 'error', '上游不可用时的反馈', '选择本地不可用路由，实际提交请求。', '真实网关返回失败，前端显示错误并恢复操作入口。', meshBoundary),
			frame('agentmesh', 'cancel', '主动停止保留已有内容', '切回正常路由，接收首批内容后点击停止生成。', '实际流读取被中止，已返回的部分内容仍可查看。', meshBoundary)
		]
	},
	zenix: {
		journeys: [
			{ id: 'karaoke-pk', title: '个人 K 歌台与红蓝 PK', description: '黑红 Neon 双栏 K 歌舞台、音高表生成进度与实时音准演唱专注态。', shots: ['karaoke-studio', 'karaoke-progress', 'karaoke-singing'] },
			{ id: 'zenbot-companion', title: 'Zenbot 19 分件与防误触', description: '7 套配色热切换设置、390px 窄屏聚焦穿透与校准坐姿对照。', shots: ['zenbot-settings', 'zenbot-mobile', 'zenbot-sit'] },
			{ id: 'library', title: '从空间到自己的歌单', description: '进入个人空间，整理实际导入的音乐。', shots: ['home', 'library', 'add'] },
			{ id: 'playback', title: '播放与队列', description: '从曲目列表，到队列管理与暂停。', shots: ['list', 'queue', 'paused'] },
			{ id: 'discovery', title: '浏览、聚焦与喜欢', description: '在音乐空间中浏览并聚焦，保存自己的喜欢。', shots: ['orbit', 'focus', 'liked'] }
		],
		shots: [
			frame('zenix', 'karaoke-studio', '个人 K 歌台 · PC 宽屏双栏舞台', '打开黑红 Neon 个人 K 歌台，将「从原曲生成伴奏与曲谱」前置到顶部引导区。', '未开唱态清晰展示双栏舞台、一键伴奏生成入口与局域网红蓝 PK 建房/快加路径。', zenixUpgradeBoundary),
			frame('zenix', 'karaoke-progress', '音高表与伴奏生成分段进度', '触发 Spleeter FP16 人声分离与 SwiftF0 音高分析，观察分段进度条与耗时提示。', '实时反馈当前阶段、已用时与 10–25 秒预期（20/20 批测 100% 通过，均值 14.55s/首，完成后本地缓存复用）。', zenixUpgradeBoundary),
			frame('zenix', 'karaoke-singing', '个人 K 歌台 · PC 演唱专注态', '进入开唱专注态，观察平滑声线音高轨、实时音准命中角标与大号歌词。', '主舞台实时呈现音准命中/偏高/偏低反馈，唱完自动展开结算卡并保留练唱历史歌词回显。', zenixUpgradeBoundary),
			frame('zenix', 'zenbot-settings', '应用内 Zenbot 设置与 7 套配色热切换', '在 PC 1280px 视图打开应用内小人设置面板，查看 19 分件 Rig 与 7 套皮肤切换。', '已移除旧鲸鱼娘及 dizzy/sleep/dance 动作，支持极光蓝/绯红 Neon/赤陶/紫韵/玫红橙/暗夜纯黑/银白双轴无闪烁热切换。', zenixUpgradeBoundary),
			frame('zenix', 'zenbot-mobile', '390px 移动端 K 歌专注态与 Zenbot 窄屏贴地', '在 390px 移动视口分别实测一屏聚焦 K 歌台与底部贴地小人防误触穿透。', '外层透明区 pointer-events: none 完全穿透，核心热区防误触，脚底贴地误差 0–1px。', zenixUpgradeBoundary),
			frame('zenix', 'zenbot-sit', 'Zenbot 校准坐姿对照（极光蓝 / 绯红 Neon）', '对比原版极光蓝与绯红 Neon 配色下的独立校准坐姿图（sit-full.png）。', '头身比例与站姿一致、脚底贴齐基准线，蹲坐手势自然联动。', zenixUpgradeBoundary),
			frame('zenix', 'home', '完整应用的个人空间入口', '打开实际 App 并结束开屏。', '个人空间与曲库、播放历史等入口在实际应用中呈现。', musicBoundary),
			frame('zenix', 'add', '从真实曲库整理歌单', '在歌单管理中展开添加歌曲。', '四首实际音频的曲名、艺人与已添加状态进入同一整理面板。', musicBoundary),
			frame('zenix', 'queue', '查看实际播放队列', '由歌单发起播放，再打开播放队列。', '队列保留实际曲目顺序，并提供后续播放与收藏入口。', musicBoundary),
			frame('zenix', 'paused', '暂停后保留播放上下文', '关闭队列，在实际播放器点击暂停。', '播放进度与当前曲目仍然保留，控制可继续恢复播放。', musicBoundary),
			frame('zenix', 'focus', '浏览另一首，保留当前播放', '在多轨环绕中聚焦二十二。', '浏览焦点切到新的曲目，原有播放与暂停上下文仍保留。', musicBoundary),
			frame('zenix', 'liked', '自己的喜欢列表', '通过实际喜欢操作保存曲目，再打开我的喜欢。', '真实 PersonalStore 中的保存结果由完整应用列表显示。', musicBoundary)
		]
	}
}
