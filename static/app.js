function preferredLanguage() {
  try { return sessionStorage.getItem("lrdl.language") === "zh" ? "zh" : "en"; }
  catch { return "en"; }
}

const appState = {
  language: preferredLanguage(),
  report: null,
  config: null,
  summary: null,
  charts: {},
  apiOnline: false,
  summaryBase: null,
};

const deployment = {
  basePath: "",
  apiBase: "",
  staticApiBase: "",
  publicSiteUrl: "",
  preferStaticApi: false,
  ...(window.LRDL_CONFIG || {}),
};
deployment.basePath = normalizeBasePath(deployment.basePath);
deployment.apiBase = String(deployment.apiBase || "").replace(/\/$/, "");
deployment.staticApiBase = String(deployment.staticApiBase || "").replace(/\/$/, "");
deployment.publicSiteUrl = String(deployment.publicSiteUrl || "").replace(/\/$/, "");

const staticApiFiles = {
  "/api/config": "config.json",
  "/api/summary": "summary.json",
  "/api/responses": "responses.json",
  "/api/export.csv": "export.csv",
};

const routeByPath = {
  "/": "home",
  "/index.html": "home",
  "/survey": "survey",
  "/dashboard": "dashboard",
  "/research": "research",
  "/evidence": "evidence",
  "/downloads": "downloads",
  "/contact": "contact",
};

const i18n = {
  en: {
    subtitle: "Quantifying social connection, reward timing, conflict response, and risk preference",
    navHome: "Home",
    navDashboard: "Dashboard",
    navQuestionnaire: "Survey",
    navResearch: "Research",
    navData: "Data Lab",
    navEvidence: "Evidence",
    navDownloads: "Downloads",
    navFaq: "FAQ",
    liveSystem: "Interactive study",
    methodTag: "Psychology + statistics",
    eyebrow: "Behavioral decision science research system",
    headline: "Loneliness, social connection and risk",
    lead: "How do loneliness and social connection relate to choosing immediate rewards, spending impulsively and taking risks?",
    heroPromise: "Take a 3-minute behavioral test and receive a risk-decision profile based on loneliness, social connection, and reward preference.",
    hypothesisLabel: "Primary hypothesis",
    hypothesisText: "Higher loneliness predicts a higher Risk Decision Index, while social connection buffers the pattern.",
    cockpitKicker: "Quant cockpit",
    cockpitTitle: "From social signals to risk estimates",
    privacyTitle: "Data & privacy",
    privacyInfo: "Only simulated profiles appear in the tables and downloads. No survey answers are collected centrally.",
    privacyDevice: "On a shared device, choose Score without saving. Anyone with access to this browser can access its saved data.",
    privacyLink: "Research methods",
    startTest: "Start Decision Test",
    startTestShort: "Start Test",
    exportCsv: "Export synthetic CSV",
    openStatistics: "View statistics",
    openWorkflow: "View workflow details",
    openCharts: "View model charts",
    pulseEyebrow: "Research pulse",
    pulseTitle: "Why this topic belongs at the intersection of psychology and statistics.",
    metricSample: "Synthetic pilot n",
    metricLive: "Saved in this browser",
    metricAlpha: "Loneliness alpha",
    pipelineEyebrow: "End-to-end research workflow",
    pipelineTitle: "Survey, scoring, analysis, and reporting work as one visible research pipeline.",
    agent1: "Data Intake Agent",
    agent1Text: "Compares synthetic pilot data with published benchmarks.",
    agent2: "Scoring Agent",
    agent2Text: "Converts questionnaire items and choices into 0-100 psychological and behavioral indices.",
    agent3: "Modeling Agent",
    agent3Text: "Runs reliability, correlation, OLS, logistic tendency, and ANOVA summaries.",
    agent4: "Report Agent",
    agent4Text: "Feeds the dashboard, participant report, PDF paper, workbook, slide deck, and video script.",
    resultEyebrow: "Model outputs",
    resultTitle: "The synthetic pilot shows a positive loneliness-risk gradient.",
    modelTable: "OLS model table",
    modelNote: "Standardized predictors estimate the composite Risk Decision Index.",
    testEyebrow: "Interactive questionnaire",
    testTitle: "Complete the risk-decision test and generate a profile.",
    testNote: "This educational test scores answers in your browser. Saving keeps a local copy only. The research team receives no responses.",
    sectionSignals: "Social signals",
    sectionLoneliness: "Loneliness and connection battery",
    sectionChoices: "Choice tasks",
    submitSave: "Save in this browser",
    startAnother: "Start a new response",
    scoreOnly: "Score without saving",
    profileEyebrow: "Personal profile",
    dataEyebrow: "Pilot data",
    dataTitle: "Simulated profiles and decision scores",
    shareTitle: "Share-ready questionnaire",
    shareText: "The QR code and link are generated from the current website address.",
    copyLink: "Copy link",
    copiedLink: "Copied",
    evidenceEyebrow: "Evidence base",
    evidenceTitle: "Every construct is tied to a measurement or mechanism source.",
    footer: "Synthetic pilot results · Browser-only saves · No central collection",
  },
  zh: {
    subtitle: "量化社交连接、即时奖励、冲突反应与风险偏好",
    navHome: "首页",
    navDashboard: "数据看板",
    navQuestionnaire: "问卷",
    navResearch: "研究设计",
    navData: "数据实验室",
    navEvidence: "文献依据",
    navDownloads: "下载",
    navFaq: "FAQ",
    liveSystem: "互动研究",
    methodTag: "心理学 + 统计学",
    eyebrow: "行为决策科学研究系统",
    headline: "孤独感、社交连接与风险决策",
    lead: "孤独感与社交连接，和即时奖励偏好、冲动消费及风险选择有什么关系？",
    heroPromise: "用约 3 分钟完成行为测试，并获得基于孤独感、社交连接和奖励偏好的风险决策画像。",
    hypothesisLabel: "核心假设",
    hypothesisText: "更高的孤独感会预测更高的风险决策指数，而社交连接感会起到缓冲作用。",
    cockpitKicker: "量化驾驶舱",
    cockpitTitle: "从社交信号到风险估计",
    privacyTitle: "数据与隐私",
    privacyInfo: "表格和下载文件只展示模拟样本。本站不集中收集问卷答卷。",
    privacyDevice: "在共用设备上，请选择“仅评分不保存”。使用此浏览器的人可以访问本机保存的数据。",
    privacyLink: "研究方法",
    startTest: "开始决策测试",
    startTestShort: "开始测试",
    exportCsv: "导出模拟数据 CSV",
    openStatistics: "查看统计图",
    openWorkflow: "查看流程详情",
    openCharts: "查看模型图表",
    pulseEyebrow: "研究引入",
    pulseTitle: "为什么这个主题属于心理学与统计学的交叉。",
    metricSample: "模拟试点样本 n",
    metricLive: "本浏览器已保存",
    metricAlpha: "孤独量表 alpha",
    pipelineEyebrow: "端到端研究流程",
    pipelineTitle: "问卷、评分、分析和报告组成一个可见的研究流程。",
    agent1: "数据收集 Agent",
    agent1Text: "对照模拟试点数据与已发表的参考数据。",
    agent2: "评分 Agent",
    agent2Text: "把问卷和选择任务转换为 0-100 的心理与行为指标。",
    agent3: "建模 Agent",
    agent3Text: "运行信度、相关、OLS、logistic 倾向模型和 ANOVA 摘要。",
    agent4: "报告 Agent",
    agent4Text: "驱动仪表盘、个人报告、PDF 论文、Excel、PPT 和视频脚本。",
    resultEyebrow: "模型输出",
    resultTitle: "模拟试点数据显示孤独感越高，风险决策指数越高。",
    modelTable: "OLS 模型表",
    modelNote: "用标准化预测变量估计综合风险决策指数。",
    testEyebrow: "互动问卷",
    testTitle: "完成风险决策测试并生成个人画像。",
    testNote: "本测试仅用于教学。评分和保存均在当前浏览器内完成，研究团队不会收到你的答卷。",
    sectionSignals: "社交信号",
    sectionLoneliness: "孤独感与连接感量表",
    sectionChoices: "选择任务",
    submitSave: "保存在此浏览器",
    startAnother: "填写新问卷",
    scoreOnly: "仅评分不保存",
    profileEyebrow: "个人画像",
    dataEyebrow: "试点数据",
    dataTitle: "模拟样本与决策得分",
    shareTitle: "可分享问卷",
    shareText: "二维码和链接会根据当前网站地址自动生成。",
    copyLink: "复制链接",
    copiedLink: "已复制",
    evidenceEyebrow: "证据基础",
    evidenceTitle: "每个变量都对应测量或机制来源。",
    footer: "模拟试点结果 · 仅在浏览器保存 · 不集中收集",
  },
};

if (deployment.review) {
  Object.assign(i18n.en, {
    reviewBanner: "Local rehearsal only · Fictional answers only · No production connection",
    reviewTitle: "Optional research submission · Test only",
    reviewConsent: "I agree to send fictional answers and scores to this computer’s SQLite test database for workflow testing. They persist after restart until the test owner removes them. Ages 16–24 in this simulation.",
    sendReview: "Submit fictional response",
    testNote: "Scoring and browser saves stay on this device. Only the separate research button sends fictional answers to the local server.",
    footer: "Synthetic pilot · Local rehearsal · No public response collection"
  });
  Object.assign(i18n.zh, {
    reviewBanner: "本机演练 · 仅填虚构数据 · 未连接正式环境",
    reviewTitle: "可选研究提交 · 仅供测试",
    reviewConsent: "我同意将虚构答卷和得分发送至本机 SQLite 测试库，用于验证流程。重启后保留，直至测试负责人移除。模拟年龄限 16–24 岁。",
    sendReview: "提交虚构研究答卷",
    testNote: "评分和浏览器保存仅在本设备完成。只有单独点击研究提交按钮才会将虚构答卷发往本机测试服务。",
    footer: "模拟试点 · 本地演练 · 不公开收集答卷"
  });
}

const itemText = {
  en: {
    lq: [
      "I often feel that I lack close social contact.",
      "I feel left out of important conversations.",
      "I wish I had more people I could rely on.",
      "I often feel disconnected even when I am online.",
      "I feel that my relationships are less satisfying than I want.",
      "I feel unseen in my peer group.",
      "I spend more time alone than I would prefer.",
    ],
    sci: [
      "I have people I can contact when I need advice.",
      "I feel included in at least one group or community.",
      "My online interactions usually make me feel connected.",
      "I can talk honestly with someone when I feel stressed.",
      "I have regular face-to-face contact with people I trust.",
      "I feel that I belong in my current school, work, or social setting.",
    ],
  },
  zh: {
    lq: [
      "我经常觉得缺少亲密的社交联系。",
      "我觉得自己被排除在重要对话之外。",
      "我希望有更多可以依靠的人。",
      "即使在线上，我也常常觉得与他人有距离感。",
      "我觉得目前的人际关系没有达到我的期待。",
      "我在同伴群体中常常觉得自己不被看见。",
      "我独处的时间比我希望的更多。",
    ],
    sci: [
      "需要建议时，我有人可以联系。",
      "我觉得自己属于至少一个群体或社区。",
      "我的线上互动通常会让我感觉更有连接感。",
      "压力大时，我可以和某个人坦诚交流。",
      "我会定期和信任的人面对面交流。",
      "我觉得自己属于当前的学校、工作或社交环境。",
    ],
  },
};

const taskText = {
  en: {
    now: "Now",
    later: "Later",
    safe: "Safe",
    risky: "Risky",
    low: "Low",
    high: "High",
    delay: [
      ["$20 today or $35 in 30 days?", "$20 today", "$35 later"],
      ["$15 today or $28 in 14 days?", "$15 today", "$28 later"],
      ["$40 today or $70 in 60 days?", "$40 today", "$70 later"],
      ["$8 today or $18 in 7 days?", "$8 today", "$18 later"],
      ["$55 today or $95 in 90 days?", "$55 today", "$95 later"],
      ["$30 today or $45 in 21 days?", "$30 today", "$45 later"],
    ],
    risk: [
      ["Keep a guaranteed small gain or try a larger uncertain gain?", "Guaranteed", "Uncertain"],
      ["Use a familiar route or take a shortcut with a chance of delay?", "Familiar", "Shortcut"],
      ["Choose a stable project or a bold project with uncertain reward?", "Stable", "Bold"],
      ["Follow a known study plan or gamble on a last-minute strategy?", "Known", "Gamble"],
      ["Save the money or invest in a volatile opportunity?", "Save", "Volatile"],
    ],
    spend: [
      "I would buy something quickly if it made me feel socially included.",
      "I make unplanned purchases when I feel emotionally low.",
      "Limited-time online deals are hard for me to ignore.",
      "I would spend money to avoid feeling left out.",
      "I later regret purchases made during stressful or lonely moments.",
    ],
    conflict: [
      "When a friend does not reply, I withdraw instead of checking in calmly.",
      "In conflict, I send a reactive message before thinking it through.",
      "I avoid direct conversation even when clarification would help.",
      "I interpret neutral silence as rejection.",
      "I escalate tone when I feel excluded.",
    ],
  },
  zh: {
    now: "现在",
    later: "以后",
    safe: "安全",
    risky: "风险",
    low: "低",
    high: "高",
    delay: [
      ["今天拿 20 美元，还是 30 天后拿 35 美元？", "今天 20", "以后 35"],
      ["今天拿 15 美元，还是 14 天后拿 28 美元？", "今天 15", "以后 28"],
      ["今天拿 40 美元，还是 60 天后拿 70 美元？", "今天 40", "以后 70"],
      ["今天拿 8 美元，还是 7 天后拿 18 美元？", "今天 8", "以后 18"],
      ["今天拿 55 美元，还是 90 天后拿 95 美元？", "今天 55", "以后 95"],
      ["今天拿 30 美元，还是 21 天后拿 45 美元？", "今天 30", "以后 45"],
    ],
    risk: [
      ["选择确定的小收益，还是尝试更大的不确定收益？", "确定", "不确定"],
      ["走熟悉路线，还是走可能延误的捷径？", "熟悉", "捷径"],
      ["选择稳定项目，还是回报不确定的大胆项目？", "稳定", "大胆"],
      ["按计划学习，还是赌一个临时策略？", "计划", "赌一把"],
      ["存钱，还是投入波动较大的机会？", "存钱", "波动机会"],
    ],
    spend: [
      "如果能让我感觉融入群体，我会快速购买某件东西。",
      "情绪低落时，我会有计划外消费。",
      "限时优惠很难让我忽视。",
      "为了避免被排除在外，我愿意花钱。",
      "我会后悔在压力或孤独时做出的消费。",
    ],
    conflict: [
      "朋友不回复时，我会退缩，而不是冷静确认。",
      "冲突中，我会先发一条反应强烈的信息。",
      "即使澄清有帮助，我也会避免直接沟通。",
      "我会把中性的沉默理解成拒绝。",
      "当我觉得被排除时，我的语气会升级。",
    ],
  },
};

const staticTextDefaults = new WeakMap();
const zhStaticCopy = {
  "Study design video · Backend shown is optional": "研究设计视频 · 后端为可选方案",
  "Personal scores stay in this browser. The CSV contains simulated data.": "个人评分保留在本浏览器。CSV 仅含模拟数据。",
  "Download the paper, reports, video and synthetic pilot CSV.": "下载论文、报告、视频和模拟数据 CSV。",
  "The CSV contains synthetic pilot data only. Saved profiles stay in this browser.": "CSV 仅含模拟试点数据。已保存的画像保留在当前浏览器。",
  "website + QR + browser scoring": "网站、二维码和浏览器评分",
  "scores responses in your browser": "在浏览器内评分",
  "In the synthetic pilot, higher loneliness scores are associated with higher risk scores. Social connection shows the opposite pattern. The models and CSV exclude all browser saves.": "模拟样本中，孤独感与风险得分正相关，社交连接感与风险得分负相关。模型与 CSV 均不包含浏览器保存的答卷。",
  "The Netlify site scores answers in your browser. The CSV contains only synthetic pilot data. Central collection would require a separate backend.": "本站在浏览器内评分。CSV 只含模拟数据，当前未连接集中收集答卷的后端。",
  "Synthetic CSV": "模拟数据 CSV",
  "Download synthetic pilot data": "下载模拟试点数据",
  "CSV · 420 simulated records": "CSV · 420 条模拟记录",
  "Saved profiles stay in this browser. Clearing site data removes them. The team cannot retrieve them.": "画像仅保存在此浏览器，清除网站数据后会消失，研究团队无法恢复。",
  "Yes. Choose “Score without saving” to see your profile without keeping a copy.": "可以。选择“仅评分不保存”即可查看画像。",
  "Does the CSV include my answers?": "CSV 会包含我的答卷吗？",
  "No. Only synthetic pilot rows appear in the CSV and statistical models.": "不会。CSV 和统计模型仅使用模拟数据。",
  "3 min test": "3 分钟测试",
  "Survey + choices": "问卷 + 选择任务",
  "Instant profile": "即时画像",
  "Research use only": "仅用于研究展示",
  "Public health": "公共健康",
  "Social connection is now treated as a population-level concern.": "社交连接已被视为群体层面的公共健康议题。",
  "Global lens": "全球视角",
  "WHO frames social connection as a cross-country wellbeing issue.": "世界卫生组织将社交连接视为跨国家的福祉议题。",
  "Youth data": "青少年数据",
  "CDC youth surveys provide a benchmark for adolescent risk context.": "CDC 青少年调查为青少年风险行为背景提供参考。",
  "Social psychology": "社会心理学",
  "Ages 16-24": "16-24 岁",
  "Loneliness": "孤独感",
  "Risk Decision Index": "风险决策指数",
  "Digital peer networks": "数字同伴网络",
  "L": "L",
  "S": "S",
  "R": "R",
  "C": "C",
  "I": "I",
  "Stress": "压力",
  "Risk decision": "风险决策",
  "Connection": "连接感",
  "Impulsivity": "冲动性",
  "Loneliness z": "孤独感 z",
  "Connection z": "连接感 z",
  "About this study": "关于本研究",
  "A research-oriented behavioral assessment, not a clinical diagnosis.": "这是面向研究的行为评估，不是临床诊断。",
  "Research question": "研究问题",
  "Does loneliness change how people choose risk?": "孤独感会改变人们如何选择风险吗？",
  "Primary focus: loneliness and social connection as predictors of immediate rewards, impulsive spending, high-risk choices, and conflict-defense responses.": "核心关注：孤独感和社交连接是否能预测即时奖励、冲动消费、高风险选择和冲突防御反应。",
  "Measurement": "测量方式",
  "Survey items + behavioral choice tasks": "问卷题项 + 行为选择任务",
  "The test uses Likert batteries, social-signal inputs, delay choices, spending scenarios, risky options, and conflict-response sliders.": "测试包含李克特量表、社交信号输入、延迟选择、消费情境、风险选项和冲突反应滑块。",
  "Boundary": "研究边界",
  "Educational research tool only": "仅作为教育研究工具",
  "Scores estimate a decision-profile index for research and class presentation. They are not mental-health diagnosis or clinical advice.": "分数用于估计研究和课堂展示中的决策画像指数，不是心理健康诊断或临床建议。",
  "Operational research OS": "运行中的研究系统",
  "One public interface connects participation, scoring, evidence, and exportable research assets.": "一个公开界面连接参与、评分、证据和可导出的研究材料。",
  "Take the behavioral test": "完成行为测试",
  "Open a focused survey route with social-signal questions and decision scenarios.": "进入独立问卷页面，完成社交信号问题和决策情境任务。",
  "Generate personal scores": "生成个人分数",
  "Receive standardized loneliness, connection, reward, spending, risk, and conflict indicators.": "获得孤独感、连接感、奖励、消费、风险和冲突指标的标准化分数。",
  "Analyze group-level data": "分析群体数据",
  "Use reliability checks, OLS, ANOVA, decision types, and chart panels for interpretation.": "使用信度检验、OLS、ANOVA、决策类型和图表面板进行解释。",
  "Export research package": "导出研究包",

  "How it works": "如何使用",
  "Start with participation, end with interpretable research outputs.": "从参与测试开始，到可解释的研究输出结束。",
  "Answer a short survey": "回答简短问卷",
  "Social contact, digital behavior, loneliness, and connection are measured with numeric inputs and Likert items.": "用数字输入和李克特题项测量社交接触、数字行为、孤独感和连接感。",
  "Complete decision scenarios": "完成决策情境",
  "Delay choices, spending choices, risky options, and conflict responses turn abstract psychology into behavioral data.": "延迟选择、消费选择、风险选项和冲突反应把抽象心理变量转化为行为数据。",
  "Receive standardized scores": "获得标准化分数",
  "The site returns 0-100 indicators and a decision-profile type that can be viewed immediately.": "网站会返回 0-100 指标和可立即查看的决策画像类型。",
  "Export or analyze data": "导出或分析数据",

  "Psychological mechanism": "心理机制",
  "Perceived isolation can amplify social-threat monitoring and short-horizon emotion regulation.": "感知到的孤立可能增强社会威胁监测和短期情绪调节需求。",
  "Behavioral measurement": "行为测量",
  "Delay choices, spending items, risky options, and conflict scenarios turn the construct into data.": "延迟选择、消费题项、风险选项和冲突情境把概念转化为数据。",
  "Statistical test": "统计检验",
  "Regression and ANOVA estimate whether the loneliness-risk gradient survives controls.": "回归和 ANOVA 用来估计孤独感与风险之间的梯度是否在控制变量后仍然存在。",
  "Survey Agent": "问卷 Agent",
  "collects behavioral and self-report responses": "收集行为和自陈反应",
  "Scoring Agent": "评分 Agent",
  "converts answers into standardized indicators": "把答案转化为标准化指标",
  "Analysis Agent": "分析 Agent",
  "runs OLS, ANOVA, and reliability checks": "运行 OLS、ANOVA 和信度检验",
  "Report Agent": "报告 Agent",
  "generates downloadable research materials": "生成可下载研究材料",
  "Question boundary": "问题边界",
  "field + population + predictor + outcome + context": "领域 + 人群 + 自变量 + 结果 + 背景",
  "Measurement": "测量",
  "custom items + behavioral tasks": "自定义题项 + 行为任务",
  "Modeling": "建模",
  "alpha + correlation + OLS + logit + ANOVA": "alpha + 相关 + OLS + logit + ANOVA",
  "Public study": "公开研究",

  "Interpretation": "解释",
  "Term": "变量",
  "Estimate": "估计值",
  "p": "p 值",
  "ANOVA F": "ANOVA F",
  "Eta squared": "Eta 平方",
  "Age": "年龄",
  "Population": "人群",
  "High school student": "高中生",
  "Undergraduate student": "本科生",
  "Early career adult": "职场早期成人",
  "Other": "其他",
  "Platform opens per day": "每天打开社交平台次数",
  "Messages sent per day": "每天发送消息数",
  "In-person conversations per week": "每周线下对话次数",
  "Shared meals or social events per week": "每周共同用餐或社交活动次数",
  "Group activities per month": "每月集体活动次数",
  "Trusted contacts": "可信任联系人数量",
  "Stress 0-100": "压力 0-100",
  "Sleep hours": "睡眠小时数",
  "Simulation ID": "模拟编号",
  "Source": "来源",
  "Risk Index": "风险指数",
  "Type": "类型",
  "Research package": "研究材料包",
  "Download the paper, Word report, deck, workbook, video, and data exports.": "下载论文、Word 报告、演示文稿、工作簿、视频和数据导出。",

  "For participants": "面向参与者",

  "Profile": "个人画像",
  "Generate personal risk-decision profile": "生成个人风险决策画像",
  "Web result · instant": "网页结果 · 即时",



  "For researchers / instructors": "面向研究者 / 指导老师",
  "Academic materials for explaining the design, data pipeline, models, and presentation logic.": "用于解释研究设计、数据管线、模型和展示逻辑的学术材料。",
  "Paper PDF": "论文 PDF",
  "Full academic research paper": "完整学术研究论文",
  "Word report": "Word 报告",
  "Editable DOCX research report": "可编辑 DOCX 研究报告",
  "Slide deck": "演示文稿",
  "Presentation-ready PPTX": "可直接展示的 PPTX",
  "Workbook": "工作簿",
  "Data tables and analysis sheets": "数据表和分析表",
  "Intro video": "介绍视频",
  "Research overview video": "研究概览视频",
  "Full package": "完整包",
  "All final deliverables": "所有最终交付文件",
  "Questions people usually ask before taking the test.": "测试前常见问题。",
  "Is this a psychological diagnosis?": "这是心理诊断吗？",
  "No. The website is an educational research instrument. It estimates a decision-profile index and should not be used as clinical or mental-health diagnosis.": "不是。这个网站是教育研究工具，用来估计决策画像指数，不应作为临床或心理健康诊断。",
  "How long does the test take?": "测试需要多久？",
  "Most participants can finish in about three minutes. The survey combines short social-signal questions, loneliness and connection items, and brief decision scenarios.": "大多数参与者约 3 分钟可以完成。问卷包含社交信号问题、孤独感和连接感题项，以及简短决策情境。",
  "Is my response anonymous?": "我的回答是匿名的吗？",

  "Can I retake the test?": "我可以重新测试吗？",

  "What population is the study designed for?": "这项研究面向什么人群？",
  "The primary target group is late adolescents and emerging adults, especially students and young adults in digitally mediated school or college communities.": "主要目标人群是青少年后期和新兴成年人，尤其是处在数字化学校或大学社群中的学生和年轻成人。",
  "Why does the study measure social media behavior?": "为什么测量社交媒体行为？",
  "What does the Risk Decision Index mean?": "风险决策指数是什么意思？",

  "Can this be used for a school research presentation?": "可以用于学校研究展示吗？",
  "Project contact": "项目联系",
  "Project lead": "项目负责人",
  "Project type": "项目类型",
  "Behavioral research prototype / class-ready lab product": "行为研究原型 / 可课堂展示的实验室产品",
  "Data note": "数据说明",
  "This public prototype is for educational research presentation; avoid submitting sensitive personal information.": "这个公开原型用于教育研究展示，请避免提交敏感个人信息。",
};

function normalizeBasePath(path) {
  if (!path || path === "/") return "";
  const clean = String(path).replace(/\/+$/, "");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

function stripQuery(path) {
  return String(path).split("?")[0];
}

function pathWithoutBase(path) {
  if (/^https?:\/\//.test(path)) return path;
  let clean = path.startsWith("/") ? path : `/${path}`;
  clean = clean.replace(/\/+$/, "") || "/";
  if (deployment.basePath && (clean === deployment.basePath || clean.startsWith(`${deployment.basePath}/`))) {
    clean = clean.slice(deployment.basePath.length).replace(/\/+$/, "") || "/";
  }
  return clean;
}

function pagePath(path) {
  if (location.protocol === "file:" && path.startsWith("/")) {
    return path.startsWith("/outputs/") ? ".." + path : "#" + path;
  }
  if (/^https?:\/\//.test(path)) return path;
  const clean = pathWithoutBase(path);
  if (!deployment.basePath) return clean;
  if (clean === "/") return `${deployment.basePath}/`;
  return `${deployment.basePath}${clean}`;
}

function staticApiUrl(path) {
  if (!deployment.staticApiBase && !deployment.basePath) return null;
  const clean = pathWithoutBase(stripQuery(path));
  const file = staticApiFiles[clean];
  if (!file) return null;
  if (deployment.staticApiBase) return `${deployment.staticApiBase}/${file}`;
  return pagePath(`/api/${file}`);
}

function backendApiUrl(path) {
  const clean = pathWithoutBase(stripQuery(path));
  const query = String(path).includes("?") ? `?${String(path).split("?").slice(1).join("?")}` : "";
  return deployment.apiBase ? `${deployment.apiBase}${clean}${query}` : `${clean}${query}`;
}

function apiDownloadUrl(path) {
  if (deployment.review) return "/api/pilot.csv";
  if (location.protocol === "file:") return "../data/synthetic_participants.csv";
  if (deployment.apiBase && appState.apiOnline && !deployment.preferStaticApi) return backendApiUrl(path);
  return staticApiUrl(path) || backendApiUrl(path);
}

function normalizedPathname() {
  if (location.protocol === "file:") return location.hash.slice(1) || "/";
  return pathWithoutBase(window.location.pathname);
}

function t(key) {
  return i18n[appState.language][key] ?? i18n.en[key] ?? key;
}

function currentRoute() {
  return routeByPath[normalizedPathname()] ?? "home";
}

function applyRoute() {
  const route = currentRoute();
  document.body.dataset.route = route;
  document.body.classList.add("route-mode");
  document.querySelectorAll("[data-pages]").forEach((section) => {
    const pages = section.dataset.pages.split(/\s+/);
    section.classList.toggle("is-route-visible", pages.includes(route));
  });
  document.querySelectorAll("[data-route-link]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.routeLink === route);
  });
  const testSection = document.querySelector("#questionnaire");
  if (testSection) {
    testSection.classList.toggle("is-collapsed", route !== "survey");
  }
  requestAnimationFrame(() => {
    Object.values(appState.charts).forEach((chart) => chart.resize());
  });
}

async function fetchWithTimeout(url, options, timeoutMs, format = 'json') {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const body = format === 'text' ? await response.text() : await response.json().catch(error => {
      if (response.ok) throw error;
      return {};
    });
    return {response, body};
  } finally {
    window.clearTimeout(timer);
  }
}

async function getJson(url, options = {}) {
  const clean = pathWithoutBase(stripQuery(url));
  if (deployment.preferStaticApi && (!options.method || options.method === 'GET') && window.LRDL_SNAPSHOT?.[clean]) {
    return window.LRDL_SNAPSHOT[clean];
  }
  const method = String(options.method || "GET").toUpperCase();
  if (method !== "GET" && clean.startsWith("/api/") && (!deployment.apiBase || deployment.preferStaticApi)) {
    throw new Error("Backend API unavailable; using browser scoring.");
  }
  const candidates = [];
  if (clean.startsWith("/api/") && deployment.apiBase && !deployment.preferStaticApi) {
    candidates.push({ url: backendApiUrl(url), source: "backend" });
  }
  if (method === "GET" && clean.startsWith("/api/")) {
    const fallback = staticApiUrl(url);
    if (fallback) candidates.push({ url: fallback, source: "static" });
  }
  if (!candidates.length) candidates.push({ url, source: "local" });

  let lastError;
  for (const candidate of candidates) {
    try {
      const {response,body} = await fetchWithTimeout(candidate.url, options, candidate.source === "backend" ? 15000 : 6000);
      if (!response.ok) {
        const error = new Error(`${response.status} ${response.statusText}`);
        error.status = response.status;
        if (method !== "GET" && response.status >= 400 && response.status < 500) {
          error.message = body.error || error.message;
          error.submissionConflict = response.status === 409;
          error.submissionRejected = true;
        }
        throw error;
      }
      if (candidate.source === "backend") appState.apiOnline = true;
      if (candidate.source === "static" && clean.startsWith("/api/")) appState.apiOnline = false;
      return body;
    } catch (error) {
      if (error.submissionRejected) throw error;
      lastError = error;
      if (candidate.source === "backend") appState.apiOnline = false;
    }
  }
  throw lastError || new Error(`Request failed: ${url}`);
}

function initDeploymentLinks() {
  document.querySelectorAll("a[href^='/']").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    const localHref = pathWithoutBase(href);
    if (localHref.startsWith("/api/")) {
      link.href = apiDownloadUrl(href);
      return;
    }
    link.href = pagePath(localHref);
  });
}

async function getCsvText(path) {
  const url = apiDownloadUrl(path);
  const {response,body} = await fetchWithTimeout(url, {}, 3500, "text");
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return body;
}

function applyLanguage() {
  const form = document.querySelector("#surveyForm");
  const answers = form ? new FormData(form) : [];
  document.documentElement.lang = appState.language;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  const languageLabel = document.querySelector("#languageToggle span");
  if (languageLabel) languageLabel.textContent = appState.language === "en" ? "中文" : "EN";
  renderLikert();
  renderTasks();
  for (const [name, value] of answers) {
    const input = form.elements.namedItem(name);
    if (!input || typeof value !== "string") continue;
    input.value = value;
    if (input.type === "range") input.dispatchEvent(new Event("input"));
    if (input.type === "hidden") input.closest(".task")?.querySelectorAll(".choice-buttons button").forEach((button) => {
      const active = button.dataset.value === value;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  applyStaticLanguage();
  if (appState.report && !document.querySelector("#reportOutput").hidden) {
    renderReport(appState.report, false);
  }
  if (appState.summary) renderCharts(appState.summary);
  if (window.lucide) window.lucide.createIcons();
  applyRoute();
}

function applyStaticLanguage() {
  // Option text is translated; its submitted value must remain stable across languages.
  document.querySelectorAll("select option:not([value])").forEach((option) => {
    option.value = option.textContent;
  });
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script, style, canvas, [data-i18n], #likertGrid, #choiceTasks, #responsePreview tbody, #sourceList")) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    },
  );
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!staticTextDefaults.has(node)) staticTextDefaults.set(node, node.nodeValue);
    const original = staticTextDefaults.get(node);
    if (appState.language === "en") {
      node.nodeValue = original;
      return;
    }
    const key = original.trim().replace(/\s+/g, " ");
    const translated = zhStaticCopy[key];
    if (!translated) {
      node.nodeValue = original;
      return;
    }
    const leading = original.match(/^\s*/)?.[0] ?? "";
    const trailing = original.match(/\s*$/)?.[0] ?? "";
    node.nodeValue = `${leading}${translated}${trailing}`;
  });
}

function renderLikert() {
  const grid = document.querySelector("#likertGrid");
  const lq = itemText[appState.language].lq;
  const sci = itemText[appState.language].sci;
  const rows = [];
  lq.forEach((text, idx) => rows.push({ name: `lq${idx + 1}`, text, value: 3 }));
  sci.forEach((text, idx) => rows.push({ name: `sci${idx + 1}`, text, value: 3 }));
  grid.innerHTML = rows
    .map(
      (item) => `
      <label class="likert-item">
        <span>${item.text}</span>
        <select name="${item.name}">
          ${[1, 2, 3, 4, 5].map((v) => `<option value="${v}" ${v === item.value ? "selected" : ""}>${v}</option>`).join("")}
        </select>
      </label>`,
    )
    .join("");
}

function renderTasks() {
  const grid = document.querySelector("#choiceTasks");
  const copy = taskText[appState.language];
  const html = [];
  copy.delay.forEach((task, idx) => {
    // Immediate is displayed first; only this choice scores one.
    html.push(choiceTask(`delay_immediate_choice_${idx + 1}`, task[0], task[1], task[2], 1));
  });
  copy.risk.forEach((task, idx) => {
    html.push(choiceTask(`risk_choice_${idx + 1}`, task[0], task[1], task[2], 0));
  });
  copy.spend.forEach((text, idx) => {
    html.push(rangeTask(`spend${idx + 1}`, text, copy.low, copy.high, 3));
  });
  copy.conflict.forEach((text, idx) => {
    html.push(rangeTask(`conflict_defense_${idx + 1}`, text, copy.low, copy.high, 3));
  });
  grid.innerHTML = html.join("");
  grid.querySelectorAll(".choice-buttons button").forEach((button) => {
    button.addEventListener("click", () => {
      const task = button.closest(".task");
      task.querySelectorAll("button").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      task.querySelector("input[type=hidden]").value = button.dataset.value;
    });
  });
  grid.querySelectorAll("input[type=range]").forEach(bindRangeLabel);
}

function choiceTask(name, prompt, left, right, leftValue) {
  const rightValue = 1 - leftValue;
  return `
    <div class="task">
      <p>${prompt}</p>
      <input type="hidden" name="${name}" value="0">
      <div class="choice-buttons">
        <button type="button" data-value="${leftValue}" aria-pressed="${leftValue === 0}" class="${leftValue === 0 ? "active" : ""}">${left}</button>
        <button type="button" data-value="${rightValue}" aria-pressed="${rightValue === 0}" class="${rightValue === 0 ? "active" : ""}">${right}</button>
      </div>
    </div>`;
}

function rangeTask(name, prompt, low, high, value) {
  return `
    <label class="task">
      <p>${prompt}</p>
      <input name="${name}" type="range" min="1" max="5" value="${value}">
      <span class="range-value">${low} ${value} ${high}</span>
    </label>`;
}

function bindRangeLabel(input) {
  const update = () => {
    const label = input.parentElement.querySelector(".range-value");
    if (label) label.textContent = input.value;
  };
  input.addEventListener("input", update);
  update();
}

function collectForm() {
  const form = document.querySelector("#surveyForm");
  const data = Object.fromEntries(new FormData(form).entries());
  data.language = appState.language;
  for (const key of Object.keys(data)) {
    if (data[key] !== "" && !Number.isNaN(Number(data[key]))) data[key] = Number(data[key]);
  }
  return data;
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function scale0100(value, min = 1, max = 5) {
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

function payloadNumber(payload, key, fallback = 0) {
  const value = Number(payload[key] ?? fallback);
  return Number.isFinite(value) ? value : fallback;
}

function payloadItems(payload, prefix, count, fallback = 3) {
  return Array.from({ length: count }, (_, index) => payloadNumber(payload, `${prefix}${index + 1}`, fallback));
}

function payloadBinary(payload, prefix, count) {
  return Array.from({ length: count }, (_, index) => (payloadNumber(payload, `${prefix}${index + 1}`, 0) >= 1 ? 1 : 0));
}

function classifyLocal(scores) {
  if (scores.risk_decision_index < 38 && scores.social_connection_score >= 55) return "Social-buffered deliberator";
  if (scores.immediate_reward_bias >= 67 && scores.impulsive_spending_score >= 60) return "Reward-sensitive accelerator";
  if (scores.high_risk_choice_score >= 70) return "Risk-seeking chooser";
  if (scores.conflict_defense_score >= 65) return "Conflict-defensive responder";
  return "Balanced decision-maker";
}

function interpretLocal(scores) {
  const risk = scores.risk_decision_index;
  const loneliness = scores.loneliness_score;
  const connection = scores.social_connection_score;
  const riskText = risk >= 70 ? "high" : risk >= 50 ? "moderate" : "lower";
  let mechanism = "The profile is mixed and should be interpreted as educational, not diagnostic.";
  if (loneliness >= 65 && connection < 45) mechanism = "Your answers suggest higher loneliness alongside a lower sense of connection.";
  else if (loneliness >= 65) mechanism = "Loneliness is elevated, but some connection resources remain visible.";
  else if (connection >= 60) mechanism = "You reported a relatively strong sense of connection.";
  return `Your composite risk-decision profile is ${riskText}. ${mechanism}`;
}

function scorePayloadLocal(payload) {
  const scores = {
    loneliness_score: scale0100(mean(payloadItems(payload, "lq", 7))),
    social_connection_score: scale0100(mean(payloadItems(payload, "sci", 6))),
    immediate_reward_bias: mean(payloadBinary(payload, "delay_immediate_choice_", 6)) * 100,
    impulsive_spending_score: scale0100(mean(payloadItems(payload, "spend", 5))),
    high_risk_choice_score: mean(payloadBinary(payload, "risk_choice_", 5)) * 100,
    conflict_defense_score: scale0100(mean(payloadItems(payload, "conflict_defense_", 5))),
  };
  scores.risk_decision_index =
    0.35 * scores.immediate_reward_bias
    + 0.25 * scores.impulsive_spending_score
    + 0.25 * scores.high_risk_choice_score
    + 0.15 * scores.conflict_defense_score;
  Object.keys(scores).forEach((key) => {
    scores[key] = Number(scores[key].toFixed(1));
  });
  scores.decision_type = classifyLocal(scores);
  scores.interpretation = interpretLocal(scores);
  return scores;
}

function localRows() {
  try {
    const rows = JSON.parse(window.localStorage.getItem("lrdlLocalSubmissions") || "[]");
    return Array.isArray(rows) ? rows.filter((row) => row && typeof row === "object" && !Array.isArray(row)) : [];
  } catch {
    return [];
  }
}

async function saveLocalRow(payload, scores, requestId) {
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const bytes = crypto.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256',encoded)) : null;
  const fingerprint = bytes ? [...bytes].map(n => n.toString(16).padStart(2,'0')).join('') : null;
  const rows = localRows();
  const previous = rows.find(row => row.submission_id === requestId);
  if (previous) {
    const changed = previous.fingerprint && fingerprint
      ? previous.fingerprint !== fingerprint
      : previous.age !== payload.age || previous.population !== payload.population ||
        Object.keys(scores).some(key => Object.hasOwn(previous,key) && previous[key] !== scores[key]);
    if (changed) {
      const error = new Error('Answers have changed');
      error.submissionConflict = true;
      throw error;
    }
    return previous;
  }
  const row = {
    submission_id: requestId,
    fingerprint,
    participant_id: `Browser Participant ${rows.length + 1}`,
    source_type: "browser_session",
    scoring_version: "immediate-v2",
    age: payload.age ?? "",
    population: payload.population ?? "",
    loneliness_score: scores.loneliness_score,
    social_connection_score: scores.social_connection_score,
    immediate_reward_bias: scores.immediate_reward_bias,
    impulsive_spending_score: scores.impulsive_spending_score,
    high_risk_choice_score: scores.high_risk_choice_score,
    conflict_defense_score: scores.conflict_defense_score,
    risk_decision_index: scores.risk_decision_index,
    decision_type: scores.decision_type,
  };
  rows.unshift(row);
  window.localStorage.setItem("lrdlLocalSubmissions", JSON.stringify(rows.slice(0, 80)));
  return row;
}

function summaryWithLocalRows(summary) {
  const rows = localRows();
  const copy = typeof structuredClone === "function" ? structuredClone(summary) : JSON.parse(JSON.stringify(summary));
  copy.source_counts = copy.source_counts || {};
  copy.source_counts.live_submission = Number(copy.source_counts.live_submission || 0) + rows.length;
  return copy;
}

function destroyChart(id) {
  if (appState.charts[id]) {
    appState.charts[id].destroy();
    delete appState.charts[id];
  }
}

function renderCharts(summary) {
  const stats = summary.seeded_stats;
  animateNumber("#sampleN", summary.source_counts.synthetic_pilot, 0);
  animateNumber("#liveN", summary.source_counts.live_submission, 0);
  document.querySelector("#alphaLonely").textContent = stats.cronbach_alpha.loneliness_custom_7_item;
  document.querySelector("#anovaF").textContent = Number(stats.anova.F).toFixed(2);
  document.querySelector("#etaSquared").textContent = Number(stats.anova.eta_squared).toFixed(3);
  const loneliness = stats.ols.find((row) => row.term === "loneliness_z");
  const connection = stats.ols.find((row) => row.term === "social_connection_z");
  if (loneliness) document.querySelector("#heroLonelinessBeta").textContent = `+${Number(loneliness.estimate).toFixed(2)}`;
  if (connection) document.querySelector("#heroConnectionBeta").textContent = Number(connection.estimate).toFixed(2);

  const zh = appState.language === "zh";
  const groups = stats.group_summary;
  const terms = stats.ols.filter(row => row.term !== "Intercept");
  plot("group", zh ? "孤独感分组 · 风险决策指数均值" : "Mean risk index by loneliness group",
    groups.map(g => [g.loneliness_group, g.risk_decision_index]));
  plot("coef", zh ? "线性回归系数" : "OLS coefficients",
    terms.map(row => [row.term.replaceAll("_", " "), row.estimate]));
  plot("type", zh ? "决策类型 · 模拟人数" : "Decision profiles · simulated counts",
    stats.decision_type_counts.map(d => [d.decision_type, d.n]));
  renderModelTable(stats.ols);
}

// Keep numerical labels available without an external chart runtime.
function plot(id, title, rows) {
  const canvas = document.getElementById(id + "Chart");
  const min = Math.min(0, ...rows.map(r => r[1]));
  const max = Math.max(0, ...rows.map(r => r[1]));
  const span = max - min || 1;
  canvas.setAttribute("aria-label", title + ". " + rows.map(r => r.join(": ")).join(", "));
  const resize = () => {
    const w = canvas.clientWidth;
    if (!w) return;
    const h = 44 + rows.length * 47;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.style.cssText = "width:100%;height:" + h + "px!important";
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);
    ctx.fillStyle = "#102747";
    ctx.font = "bold 15px system-ui";
    ctx.fillText(title, 10, 22, w - 20);
    rows.forEach(([label, value], i) => {
      const y = 50 + i * 47, scale = (w - 20) / span;
      ctx.fillStyle = "#203750";
      ctx.font = "13px system-ui";
      ctx.fillText(label, 10, y, w - 80);
      ctx.textAlign = "right";
      ctx.fillText(id === "type" ? value : Number(value).toFixed(2), w - 10, y);
      ctx.textAlign = "left";
      ctx.fillStyle = "#e6eff8";
      ctx.fillRect(10, y + 8, w - 20, 9);
      ctx.fillStyle = id === "coef" ? (value < 0 ? "#00887f" : "#dc4664") : ["#00887f","#3274db","#df8512","#dc4664"][i % 4];
      ctx.fillRect(10 - min * scale, y + 8, value * scale, 9);
      ctx.fillStyle = "#304663";
      ctx.fillRect(10 - min * scale, y + 6, 1, 13);
    });
  };
  destroyChart(id);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement);
  appState.charts[id] = {resize, destroy: () => observer.disconnect()};
  resize();
}

function animateNumber(selector, target, decimals = 0) {
  const el = document.querySelector(selector);
  if (!el) return;
  const start = Number(el.textContent) || 0;
  const duration = 650;
  const begin = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - begin) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = start + (target - start) * eased;
    el.textContent = value.toFixed(decimals);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initAmbientCanvas() {
  const canvas = document.querySelector("#ambientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0.5, y: 0.25, active: false };
  let particles = [];

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(58, Math.min(120, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * (0.18 + (index % 5) * 0.02),
      vy: (Math.random() - 0.5) * (0.18 + (index % 7) * 0.018),
      r: 1.3 + Math.random() * 2.4,
      hue: index % 4,
      phase: Math.random() * Math.PI * 2,
    }));
    if (reduceMotion) draw(0);
  }

  function colorFor(particle, alpha) {
    const colors = [
      `rgba(39, 100, 255, ${alpha})`,
      `rgba(15, 186, 167, ${alpha})`,
      `rgba(42, 189, 245, ${alpha})`,
      `rgba(244, 162, 26, ${alpha})`,
    ];
    return colors[particle.hue];
  }

  function draw(time = 0) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;

    const sweep = reduceMotion ? width * 0.55 : ((time / 9000) % 1) * width * 1.45 - width * 0.22;
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.2;
    for (let i = -2; i < 5; i += 1) {
      const x = sweep + i * 92;
      const gradient = ctx.createLinearGradient(x - 160, 0, x + 220, height);
      gradient.addColorStop(0, "rgba(39, 100, 255, 0)");
      gradient.addColorStop(0.5, "rgba(42, 189, 245, 0.28)");
      gradient.addColorStop(1, "rgba(15, 186, 167, 0)");
      ctx.strokeStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x - 180, 0);
      ctx.lineTo(x + 220, height);
      ctx.stroke();
    }
    ctx.restore();

    particles.forEach((particle, i) => {
      if (!reduceMotion) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        const drift = Math.sin(time / 1800 + particle.phase) * 0.12;
        particle.x += drift;
        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;
      }

      for (let j = i + 1; j < particles.length; j += 1) {
        const other = particles[j];
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 150) continue;
        const alpha = (1 - distance / 150) * 0.26;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = colorFor(particle, alpha);
        ctx.stroke();
      }

      if (pointer.active) {
        const px = pointer.x * width;
        const py = pointer.y * height;
        const distance = Math.hypot(particle.x - px, particle.y - py);
        if (distance < 180) {
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(px, py);
          ctx.strokeStyle = `rgba(39, 100, 255, ${(1 - distance / 180) * 0.28})`;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fillStyle = colorFor(particle, 0.58);
      ctx.fill();
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  resize();
  if (!reduceMotion) requestAnimationFrame(draw);
}

function initPointerSpotlight() {
  const selectors = [
    ".news-strip a",
    ".overview-grid article",
    ".pulse-grid article",
    ".work-grid article",
    ".workflow-preview div",
    ".launch-card",
    ".download-card",
    ".download-group",
    ".source-list article",
    ".faq-list details",
  ].join(",");
  document.querySelectorAll(selectors).forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      element.style.setProperty("--mx", `${x}%`);
      element.style.setProperty("--my", `${y}%`);
    }, { passive: true });
  });
}

function initSignalCanvas() {
  const canvas = document.querySelector("#signalCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = [
    { x: 0.16, y: 0.62, color: "#fb7185", label: "L" },
    { x: 0.34, y: 0.28, color: "#93c5fd", label: "S" },
    { x: 0.56, y: 0.56, color: "#f9d56e", label: "R" },
    { x: 0.78, y: 0.28, color: "#67e8f9", label: "C" },
    { x: 0.84, y: 0.66, color: "#86efac", label: "I" },
  ];
  const links = [
    [0, 2],
    [1, 2],
    [2, 3],
    [2, 4],
    [0, 1],
    [3, 4],
  ];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(time = 0) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);
    const pulse = reduceMotion ? 0.55 : (Math.sin(time / 520) + 1) / 2;

    ctx.save();
    ctx.translate(width * 0.55, height * 0.5);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.12)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      const w = width * (0.28 + i * 0.16);
      const h = height * (0.2 + i * 0.11);
      ctx.beginPath();
      ctx.ellipse(0, 0, w, h, -0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    links.forEach(([from, to], idx) => {
      const a = nodes[from];
      const b = nodes[to];
      const ax = a.x * width;
      const ay = a.y * height;
      const bx = b.x * width;
      const by = b.y * height;
      const progress = reduceMotion ? 0.65 : (Math.sin(time / 720 + idx) + 1) / 2;
      const gradient = ctx.createLinearGradient(ax, ay, bx, by);
      gradient.addColorStop(0, "rgba(251, 113, 133, 0.22)");
      gradient.addColorStop(0.48, "rgba(103, 232, 249, 0.62)");
      gradient.addColorStop(1, "rgba(249, 213, 110, 0.26)");
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "rgba(103, 232, 249, 0.24)";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(ax + (bx - ax) * progress, ay + (by - ay) * progress, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? "#fb7185" : "#67e8f9";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    nodes.forEach((node, idx) => {
      const x = node.x * width;
      const y = node.y * height;
      const radius = 19 + (idx % 2 === 0 ? pulse * 4 : (1 - pulse) * 3);
      ctx.beginPath();
      ctx.arc(x, y, radius + 11, 0, Math.PI * 2);
      ctx.fillStyle = `${node.color}24`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.shadowColor = node.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = node.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 14px Manrope, Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label, x, y + 0.5);
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  function syncStage() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    resize();
    if (reduceMotion) draw(0);
  }
  syncStage();
  if ("ResizeObserver" in window) new ResizeObserver(syncStage).observe(canvas);
  window.addEventListener("resize", syncStage);
  if (!reduceMotion) requestAnimationFrame(draw);
}

function initReveal() {
  const elements = document.querySelectorAll(
    ".section-heading, .overview-grid article, .work-grid article, .workflow-preview div, .agent-grid article, .method-timeline, .chart-card, .model-interpretation, .model-table-wrap, fieldset, .form-actions, .share-panel, .table-shell, .source-list article, .download-group",
  );
  elements.forEach((el) => el.classList.add("reveal"));
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  elements.forEach((el) => observer.observe(el));
}

function initShareLink() {
  const publicBase = deployment.publicSiteUrl || `${window.location.origin}${deployment.basePath}`;
  const link = `${publicBase}/survey`;
  const linkEl = document.querySelector("#surveyPublicLink");
  const copyButton = document.querySelector("#copySurveyLink");
  const qrEl = document.querySelector("#surveyQrCode");
  if (linkEl) {
    linkEl.href = link;
    linkEl.textContent = link;
  }
  if (qrEl && window.QRCode) {
    qrEl.innerHTML = "";
    new window.QRCode(qrEl, {
      text: link,
      width: 220,
      height: 220,
      colorDark: "#1C2430",
      colorLight: "#FFFFFF",
      correctLevel: window.QRCode.CorrectLevel.M,
    });
  } else if (qrEl) {
    qrEl.textContent = "QR unavailable";
  }
  copyButton?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      linkEl?.focus();
    }
    const label = copyButton.querySelector("span");
    if (label) label.textContent = t("copiedLink");
    window.setTimeout(() => {
      if (label) label.textContent = t("copyLink");
    }, 1200);
  });
}

function initDetailsCharts() {
  document.querySelectorAll("details[data-chart-details]").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      requestAnimationFrame(() => {
        Object.values(appState.charts).forEach((chart) => chart.resize());
      });
    });
  });
}

function initTestRouting() {
  const testSection = document.querySelector("#questionnaire");
  if (!testSection) return;
  const openLegacyHash = () => {
    if (window.location.hash !== "#questionnaire") return;
    window.history.replaceState(null, "", pagePath("/survey"));
    applyRoute();
    window.setTimeout(() => testSection.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };
  document.querySelectorAll("[data-start-test]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (normalizedPathname() !== "/survey") return;
      event.preventDefault();
      applyRoute();
      testSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  if (window.location.hash === "#questionnaire") {
    window.setTimeout(openLegacyHash, 120);
  }
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#questionnaire") openLegacyHash();
  });
}

function renderModelTable(rows) {
  const tbody = document.querySelector("#modelTableEl tbody");
  if (!tbody) return;
  tbody.innerHTML = rows
    .map(
      (row) => `<tr>
        <td>${row.term.replaceAll("_", " ")}</td>
        <td>${Number(row.estimate).toFixed(2)}</td>
        <td>${formatP(row.p_approx)}</td>
      </tr>`,
    )
    .join("");
}

function formatP(p) {
  if (Number(p) < 0.001) return "&lt;.001";
  return Number(p).toFixed(3);
}

function renderSources(config) {
  const list = document.querySelector("#sourceList");
  if (!list) return;
  list.innerHTML = config.sources
    .map(
      (source) => `<article>
        <h3>${source.id.replaceAll("_", " ")}</h3>
        <p>${source.citation}</p>
        <p><strong>Used for:</strong> ${source.used_for}</p>
        <a ${deployment.review ? "" : `href="${source.url}"`} target="_blank" rel="noreferrer">${source.url}</a>
      </article>`,
    )
    .join("");
}

async function renderResponses() {
  const data = await getJson(deployment.review ? "/api/pilot" : "/api/responses?limit=25");
  const rows = data.synthetic.filter(r => r.source_type === "synthetic_pilot").slice(0, 30);
  const tbody = document.querySelector("#responsePreview tbody");
  if (!tbody) return;
  tbody.replaceChildren(...rows.map((row) => {
    const tr = document.createElement("tr");
    for (const key of ["participant_id", "source_type", "age", "loneliness_score", "social_connection_score", "risk_decision_index", "decision_type"]) {
      const td = document.createElement("td");
      td.textContent = String(row[key] ?? "");
      tr.append(td);
    }
    return tr;
  }));
}

const profileNamesZh = {
  "Social-buffered deliberator": "社会支持下的审慎型",
  "Reward-sensitive accelerator": "即时奖励敏感型",
  "Risk-seeking chooser": "风险偏好型",
  "Conflict-defensive responder": "冲突防御型",
  "Balanced decision-maker": "均衡决策型",
};

function interpretZh(scores) {
  const {risk_decision_index: risk, loneliness_score: loneliness, social_connection_score: connection} = scores;
  const level = risk >= 70 ? "较高" : risk >= 50 ? "中等" : "较低";
  let detail = "各项指标呈现不同倾向，没有明显的单一模式。";
  if (loneliness >= 65 && connection < 45) detail = "孤独感较强，同时感受到的社交支持较少。";
  else if (loneliness >= 65) detail = "孤独感较强，但仍能感受到一定的社交支持。";
  else if (connection >= 60) detail = "你的回答显示，你感受到的社交连接较强。";
  return `根据本次选择，你的综合风险决策指数处于${level}水平。${detail}结果仅供学习参考，不用于心理诊断。`;
}

function renderReport(scores, scroll = true) {
  const output = document.querySelector("#reportOutput");
  if (!output) return;
  output.hidden = false;
  appState.report = scores;
  const zh = appState.language === "zh";
  document.querySelector("#profileType").textContent = zh ? profileNamesZh[scores.decision_type] : scores.decision_type;
  document.querySelector("#profileInterpretation").textContent = zh ? interpretZh(scores) : scores.interpretation;
  const labels = [
    [zh ? "孤独感" : "Loneliness", "loneliness_score"],
    [zh ? "社交连接感" : "Social connection", "social_connection_score"],
    [zh ? "即时奖励偏好" : "Immediate reward", "immediate_reward_bias"],
    [zh ? "冲动消费" : "Impulsive spending", "impulsive_spending_score"],
    [zh ? "高风险选择" : "High-risk choice", "high_risk_choice_score"],
    [zh ? "冲突防御倾向" : "Conflict defense", "conflict_defense_score"],
    [zh ? "风险决策指数" : "Risk Decision Index", "risk_decision_index"],
  ];
  document.querySelector("#scoreBars").innerHTML = labels
    .map(([label, key]) => {
      const value = Number(scores[key] ?? 0);
      return `<div class="score-bar">
        <span>${label}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(0, Math.min(100, value))}%"></div></div>
        <strong>${value.toFixed(1)}</strong>
      </div>`;
    })
    .join("");
  if (scroll) output.scrollIntoView({ behavior: "smooth", block: "center" });
}

const browserOnly = () => !deployment.apiBase || deployment.preferStaticApi;
const attemptKey = 'lrdl.surveyAttempt.v2:' + (browserOnly() ? 'browser' : deployment.apiBase);
let surveyAttempt = null;
let submitting = false;
let receiptProtocolReady = false;

async function verifySubmissionProtocol() {
  if (receiptProtocolReady) return;
  // A legacy endpoint ignores the identifier and might accept a retry twice.
  try {
    const capabilities = await getJson('/api/submissions/capabilities');
    if (capabilities?.idempotent_submissions === 1) {
      receiptProtocolReady = true;
      return;
    }
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  const error = new Error('The server does not support submission receipts.');
  error.submissionProtocolUnsupported = true;
  throw error;
}

function newSubmissionId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = [...bytes].map(value => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
}
function attemptForSurvey() {
  if (surveyAttempt) return surveyAttempt;
  try { surveyAttempt = JSON.parse(sessionStorage.getItem(attemptKey)); } catch {}
  if (!surveyAttempt || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(surveyAttempt.id)) {
    surveyAttempt = {id: newSubmissionId(), language: appState.language};
    try { sessionStorage.setItem(attemptKey, JSON.stringify(surveyAttempt)); } catch {}
  }
  return surveyAttempt;
}
function statusMessage(form, text, error=false) {
  const id = error ? 'surveySubmissionStatus' : 'surveySaveReceipt';
  const status = document.getElementById(id) || document.createElement('p');
  status.id = id;
  status.setAttribute('role', error ? 'alert' : 'status');
  status.textContent = text;
  if (!status.isConnected) form.insertAdjacentElement('afterend', status);
}
function showNewResponse(form) {
  let button = document.getElementById('startAnotherSurvey');
  if (!button) {
    button = document.createElement('button');
    button.id = 'startAnotherSurvey';
    button.type = 'button';
    button.className = 'secondary-action';
    button.dataset.i18n = 'startAnother';
    button.addEventListener('click', () => {
      if (submitting) return;
      surveyAttempt = null;
      try { sessionStorage.removeItem(attemptKey); } catch {}
      form.reset();
      document.querySelector("#sendReview").disabled = true;
      renderLikert();
      renderTasks();
      form.querySelectorAll('input[type=range]').forEach(input => input.dispatchEvent(new Event('input')));
      document.getElementById('surveySubmissionStatus')?.remove();
      document.getElementById('surveySaveReceipt')?.remove();
      document.getElementById('reportOutput').hidden = true;
      button.remove();
      form.elements.age.focus();
    });
    form.querySelector('.form-actions').append(button);
  }
  button.textContent = t('startAnother');
}
async function refreshAfterSave() {
  try {
    if (!browserOnly() || !appState.summaryBase) appState.summaryBase = await getJson('/api/summary');
    appState.summary = summaryWithLocalRows(appState.summaryBase);
    renderCharts(appState.summary);
    await renderResponses();
  } catch {
    // Dashboard reads may be retried on refresh. They do not affect the committed receipt.
  }
}
async function score(save, research = false) {
  if (submitting) return;
  const form = document.querySelector('#surveyForm');
  form.elements.age.required = true;
  if (!form.reportValidity()) return;
  const consent = document.querySelector("#reviewConsent");
  const send = document.querySelector("#sendReview");
  if (research && (!deployment.review || !consent.checked)) return;
  if (research && (form.elements.age.valueAsNumber < 16 || form.elements.age.valueAsNumber > 24)) {
    statusMessage(form, appState.language === "zh" ? "研究演练仅接收 16–24 岁的虚构答卷。" : "Use a fictional age of 16–24 for the research rehearsal.", true);
    return;
  }
  const payload = collectForm();
  if (!save) {
    renderReport(scorePayloadLocal(payload));
    return;
  }
  submitting = true;
  send.disabled = true;
  const saveButton = form.querySelector('button[type=submit]');
  saveButton.disabled = true;
  form.querySelector('#scoreOnly').disabled = true;
  document.getElementById('surveySubmissionStatus')?.remove();
  document.getElementById('surveySaveReceipt')?.remove();
  document.getElementById('reportOutput').hidden = true;
  const zh = appState.language === 'zh';
  let scores;
  try {
    const attempt = attemptForSurvey();
    payload.language = attempt.language;
    if (!research) {
      scores = scorePayloadLocal(payload);
      await saveLocalRow(payload, scores, attempt.id);
      statusMessage(form, zh ? '已保存在此浏览器中。' : 'Saved in this browser.');
    } else {
      payload.consent = true;
      payload.consent_version = "review-v1";
      await verifySubmissionProtocol();
      const reply = await getJson('/api/submit', {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,submission_id:attempt.id})
      });
      if (reply.saved !== true || reply.submission_id !== attempt.id || !reply.scores) throw new Error('Unconfirmed receipt');
      scores = reply.scores;
      consent.checked = false;
      statusMessage(form, reply.already_saved
        ? (zh ? "本机已有这份测试答卷，未重复保存。" : "Already saved. No duplicate created.")
        : (zh ? "虚构答卷已写入本机测试库。" : "Fictional response saved in local test database."));
    }
  } catch (error) {
    let text;
    if (error.submissionProtocolUnsupported) {
      text = zh ? '此服务器尚未支持可重试的问卷保存，本次没有发送答卷。' :
        'This server does not support safe submission retries yet. Your answers were not sent.';
    } else if (error.submissionConflict) {
      text = zh ? '这份问卷已保存过不同的答案。若要独立提交更改后的答案，请开始新问卷。' :
        'This questionnaire already has saved answers. Start a new response to submit different answers separately.';
      showNewResponse(form);
    } else if (error.submissionRejected) {
      text = zh ? '请检查问卷后重试。该次请求已被拒绝。' : 'Check the questionnaire and try again. This request was rejected.';
    } else if (!research) {
      text = zh ? '当前浏览器无法保存答卷。请检查浏览器存储后重试。' : 'Unable to save in this browser. Check browser storage and retry.';
    } else {
      text = zh ? '尚未收到服务器保存回执。请使用相同答案重试，已收到的答卷只计一次。' :
        'No confirmation from the server yet. Retry with the same answers; an accepted response counts once.';
    }
    statusMessage(form,text,true);
    return;
  } finally {
    submitting = false;
    send.disabled = !consent.checked;
    saveButton.disabled = false;
    form.querySelector('#scoreOnly').disabled = false;
  }
  renderReport(scores);
  showNewResponse(form);
  void refreshAfterSave();
}

async function boot() {
  initDeploymentLinks();
  applyRoute();
  if (deployment.review) {
    document.querySelectorAll('a[href^="http"],a[href^="mailto:"],a[href^="tel:"]').forEach(a => a.removeAttribute("href"));
    document.getElementById("reviewBanner").hidden = false;
    document.querySelectorAll("#surveyForm input[type=number]").forEach(input => input.required = true);
    document.getElementById("reviewPanel").hidden = false;
    const send = document.getElementById("sendReview");
    const consent = document.getElementById("reviewConsent");
    consent.checked = false;
    consent.addEventListener("change", () => { send.disabled = submitting || !consent.checked; });
    send.addEventListener("click", () => score(true, true));
  }
  applyLanguage();
  renderLikert();
  renderTasks();
  document.querySelectorAll("input[type=range]").forEach(bindRangeLabel);
  if (location.protocol === "file:") {
    window.addEventListener("hashchange", () => {
      applyRoute();
      window.scrollTo(0, 0);
    });
  } else window.addEventListener("popstate", applyRoute);
  document.querySelector("#languageToggle")?.addEventListener("click", () => {
    appState.language = appState.language === "en" ? "zh" : "en";
    try { sessionStorage.setItem("lrdl.language", appState.language); } catch {}
    applyLanguage();
  });
  document.querySelector("#surveyForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    await score(true);
  });
  document.querySelector("#scoreOnly")?.addEventListener("click", async () => score(false));
  initShareLink();
  initDetailsCharts();
  initTestRouting();
  if (window.lucide) window.lucide.createIcons();
  initAmbientCanvas();
  initPointerSpotlight();
  initSignalCanvas();
  initReveal();
  applyRoute();
  const tasks = [
    getJson("/api/summary").then(summary => {
      appState.summaryBase = summary;
      appState.summary = summaryWithLocalRows(summary);
      renderCharts(appState.summary);
    }),
    getJson("/api/config").then(config => {
      appState.config = config;
      renderSources(config);
    }),
    renderResponses()
  ];
  for (const result of await Promise.allSettled(tasks)) {
    if (result.status === "rejected") console.warn("Study data unavailable", result.reason);
  }
  initDeploymentLinks();
}

boot().catch((error) => {
  console.error(error);
  applyRoute();
});
