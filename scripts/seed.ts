import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// ─── Types ────────────────────────────────────────────────────────────────────

type SkillDef = {
  name: string; category: string; icon: string
  top_10_outcome: string; top_1_outcome: string
  hours_to_top_10: number; hours_to_top_1: number
  pillars: [string, string, string, string, string]
}

type MissionInput = {
  title: string; description: string; output_requirement: string; core_concept: string
  pillar: string; difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Boss'
  xp_reward: number; estimated_minutes: number; min_hours_required: number
  is_boss_battle: boolean; sort_order: number
}

// ─── 100 Skills ───────────────────────────────────────────────────────────────

const SKILLS: SkillDef[] = [

  // ── Technology (25) ─────────────────────────────────────────────────────────
  { name: 'AI & Automation', category: 'Technology', icon: '◈',
    top_10_outcome: 'Build and deploy AI workflows that automate real business processes without engineering support',
    top_1_outcome: 'Design and ship AI systems that generate $1M+ in value or replace entire function teams',
    hours_to_top_10: 300, hours_to_top_1: 1000,
    pillars: ['Prompt Engineering', 'Workflow Architecture', 'API Integration', 'Model Selection', 'Business Application'] },

  { name: 'Full-Stack Engineering', category: 'Technology', icon: '◻',
    top_10_outcome: 'Build and ship complete web applications from zero to production independently',
    top_1_outcome: 'Architect scalable systems handling millions of users with a team of engineers',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Frontend Development', 'Backend & APIs', 'Databases', 'DevOps & Deployment', 'System Design'] },

  { name: 'Data Science & Machine Learning', category: 'Technology', icon: '◉',
    top_10_outcome: 'Build, train, and ship ML models that solve real business problems in production',
    top_1_outcome: 'Lead ML research initiatives and deploy models at scale that change business outcomes',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Statistical Analysis', 'Data Wrangling', 'Model Building', 'Feature Engineering', 'Experiment Design'] },

  { name: 'Cybersecurity', category: 'Technology', icon: '◬',
    top_10_outcome: 'Identify and remediate critical vulnerabilities across modern application and network stacks',
    top_1_outcome: 'Design and lead enterprise-grade security programs that withstand nation-state level attacks',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Threat Modeling', 'Network Security', 'Penetration Testing', 'Incident Response', 'Security Architecture'] },

  { name: 'Cloud Architecture', category: 'Technology', icon: '△',
    top_10_outcome: 'Design and deploy scalable, cost-efficient cloud infrastructure on AWS, Azure, or GCP',
    top_1_outcome: 'Architect multi-cloud enterprise platforms handling petabyte-scale workloads at $100M+ in infra',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['Infrastructure Design', 'Cost Optimisation', 'Security & Compliance', 'Scalability Patterns', 'Multi-Cloud Strategy'] },

  { name: 'Mobile Development', category: 'Technology', icon: '▭',
    top_10_outcome: 'Ship polished iOS and Android apps to production with real users independently',
    top_1_outcome: 'Lead mobile platform teams building apps with millions of active users and complex architectures',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['UI & Navigation', 'State Management', 'Performance Optimisation', 'Native APIs & Device Features', 'App Store Distribution'] },

  { name: 'DevOps & Platform Engineering', category: 'Technology', icon: '◧',
    top_10_outcome: 'Build and maintain CI/CD pipelines, container infrastructure, and observability stacks',
    top_1_outcome: 'Design internal developer platforms that 10x engineering velocity at scale',
    hours_to_top_10: 300, hours_to_top_1: 1000,
    pillars: ['CI/CD Pipelines', 'Container Orchestration', 'Infrastructure as Code', 'Observability & Monitoring', 'Site Reliability'] },

  { name: 'Blockchain Development', category: 'Technology', icon: '⬡',
    top_10_outcome: 'Write, test, and deploy secure smart contracts for DeFi and NFT protocols',
    top_1_outcome: 'Architect novel blockchain protocols and lead teams building category-defining onchain products',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Smart Contract Architecture', 'DeFi Mechanics', 'Security Auditing', 'Token Economics', 'Protocol Design'] },

  { name: 'Product Management', category: 'Technology', icon: '◎',
    top_10_outcome: 'Own a product area end-to-end: discovery, strategy, roadmap, and delivery with measurable outcomes',
    top_1_outcome: 'Define product vision for a category-leading product and build the team that ships it',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Discovery & User Research', 'Product Strategy', 'Roadmapping & Prioritisation', 'Stakeholder Alignment', 'Metrics & OKRs'] },

  { name: 'UX/UI Design', category: 'Technology', icon: '◐',
    top_10_outcome: 'Design end-to-end product experiences that measurably improve conversion and user satisfaction',
    top_1_outcome: 'Define design systems and product vision for category-defining products used by millions',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['User Research', 'Information Architecture', 'Visual Design', 'Prototyping & Testing', 'Design Systems'] },

  { name: 'System Design & Architecture', category: 'Technology', icon: '◫',
    top_10_outcome: 'Design distributed systems that handle high traffic, are maintainable, and pass senior engineering review',
    top_1_outcome: 'Architect foundational platform decisions at hyper-scale companies shaping how millions use technology',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Distributed Systems', 'Database Design', 'Caching Strategies', 'API Design', 'Fault Tolerance & Resilience'] },

  { name: 'No-Code Development', category: 'Technology', icon: '◱',
    top_10_outcome: 'Build fully functional, live products and automations using no-code tools without developer support',
    top_1_outcome: 'Architect no-code systems that scale to $1M ARR businesses and complex enterprise workflows',
    hours_to_top_10: 180, hours_to_top_1: 700,
    pillars: ['Tool Selection & Stack', 'Database & Logic Design', 'Workflow Automation', 'Integration Architecture', 'Scaling & Maintenance'] },

  { name: 'Data Engineering', category: 'Technology', icon: '◳',
    top_10_outcome: 'Build reliable data pipelines, warehouses, and transformation layers used by analysts and ML teams',
    top_1_outcome: 'Design and lead data platforms processing billions of events daily that power company-wide decisions',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Pipeline Architecture', 'Data Warehousing', 'Streaming Systems', 'Data Quality & Governance', 'Orchestration'] },

  { name: 'Machine Learning Engineering', category: 'Technology', icon: '◴',
    top_10_outcome: 'Take ML models from research to production with robust serving, monitoring, and retraining systems',
    top_1_outcome: 'Build ML platforms enabling dozens of data scientists to ship and monitor models at scale',
    hours_to_top_10: 380, hours_to_top_1: 1000,
    pillars: ['Model Serving', 'Feature Pipelines', 'Experiment Tracking', 'Model Monitoring & Drift', 'MLOps & Tooling'] },

  { name: 'API Design & Development', category: 'Technology', icon: '◵',
    top_10_outcome: 'Design and build production-grade APIs that third-party developers love to use',
    top_1_outcome: 'Define API platform strategy and standards for enterprise products with millions of API calls per day',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['REST & GraphQL Architecture', 'Authentication & Security', 'API Documentation', 'Versioning Strategy', 'Rate Limiting & Reliability'] },

  { name: 'Database Engineering', category: 'Technology', icon: '◶',
    top_10_outcome: 'Design, optimise, and manage production databases handling millions of rows without performance issues',
    top_1_outcome: 'Architect database systems at planetary scale and advise organisations on data infrastructure strategy',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['Schema Design', 'Query Optimisation', 'Replication & Sharding', 'Performance Tuning', 'Data Modelling'] },

  { name: 'Computer Vision', category: 'Technology', icon: '◷',
    top_10_outcome: 'Build and deploy computer vision models that solve real-world classification and detection problems',
    top_1_outcome: 'Lead computer vision research and ship perception systems for autonomous or medical-grade applications',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Image Processing', 'Model Training & Fine-tuning', 'Object Detection & Segmentation', 'Edge Deployment', 'Dataset Curation'] },

  { name: 'QA & Test Engineering', category: 'Technology', icon: '▣',
    top_10_outcome: 'Build comprehensive automated test suites that catch regressions before they reach production',
    top_1_outcome: 'Define testing strategy and quality culture across a full engineering organisation',
    hours_to_top_10: 260, hours_to_top_1: 900,
    pillars: ['Test Strategy', 'Automation Frameworks', 'Performance Testing', 'Security Testing', 'Test Data Management'] },

  { name: 'Game Development', category: 'Technology', icon: '▦',
    top_10_outcome: 'Ship a complete, playable game across a major platform with polished mechanics and monetisation',
    top_1_outcome: 'Lead development of a commercially successful game with a team of 10+ across multiple platforms',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Game Mechanics Design', 'Physics & Rendering', 'AI & Pathfinding', 'Multiplayer Architecture', 'Monetisation & Live Ops'] },

  { name: 'Site Reliability Engineering', category: 'Technology', icon: '▥',
    top_10_outcome: 'Define and maintain SLOs for critical services, respond to incidents, and drive reliability improvements',
    top_1_outcome: 'Build the SRE function for a hyper-growth company and establish reliability standards across all engineering',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['SLOs & SLAs', 'Incident Management', 'Capacity Planning', 'Automation & Toil Reduction', 'Chaos Engineering'] },

  { name: 'Solutions Architecture', category: 'Technology', icon: '▤',
    top_10_outcome: 'Design technical solutions for enterprise clients that win competitive bids and deliver measurable ROI',
    top_1_outcome: 'Lead solution design for multi-year enterprise digital transformation programs worth $10M+',
    hours_to_top_10: 300, hours_to_top_1: 1000,
    pillars: ['Requirements Analysis', 'Technology Selection', 'Integration Patterns', 'Proposal & Estimation', 'Enterprise Architecture'] },

  { name: 'Embedded Systems', category: 'Technology', icon: '▧',
    top_10_outcome: 'Program microcontrollers and build firmware for production hardware products',
    top_1_outcome: 'Architect firmware platforms for consumer electronics shipped to millions of units globally',
    hours_to_top_10: 380, hours_to_top_1: 1000,
    pillars: ['Microcontroller Programming', 'Hardware Interfacing', 'Real-Time Operating Systems', 'Power Optimisation', 'Communication Protocols'] },

  { name: 'Technical Writing', category: 'Technology', icon: '▨',
    top_10_outcome: 'Write developer documentation that dramatically reduces support burden and accelerates user success',
    top_1_outcome: 'Lead documentation strategy for a major developer platform used by 100K+ engineers',
    hours_to_top_10: 200, hours_to_top_1: 700,
    pillars: ['Audience Analysis', 'API & Code Documentation', 'Tutorials & Guides', 'Documentation Architecture', 'Style & Consistency'] },

  { name: 'Natural Language Processing', category: 'Technology', icon: '▩',
    top_10_outcome: 'Build NLP pipelines for text classification, extraction, and generation problems in production',
    top_1_outcome: 'Lead NLP research and deploy language systems that form the core of commercial AI products',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Text Classification', 'Information Extraction', 'Language Model Fine-tuning', 'Evaluation & Benchmarking', 'Production Deployment'] },

  { name: 'Technical Program Management', category: 'Technology', icon: '▪',
    top_10_outcome: 'Coordinate delivery of complex multi-team technical programs on time and within scope',
    top_1_outcome: 'Lead organisation-wide platform migrations and define program management standards across engineering',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Program Planning', 'Risk Management', 'Cross-Team Coordination', 'Technical Roadmaps', 'Metrics & Reporting'] },

  // ── Business (20) ────────────────────────────────────────────────────────────
  { name: 'High-Ticket Sales', category: 'Business', icon: '◎',
    top_10_outcome: 'Consistently close deals at $10K+ with a repeatable, coachable process',
    top_1_outcome: 'Build, lead, and systematise a sales function generating $10M+ annually',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Prospecting & Qualification', 'Discovery', 'Objection Handling', 'Closing', 'Pipeline Management'] },

  { name: 'Negotiation & Influence', category: 'Business', icon: '◑',
    top_10_outcome: 'Win most high-stakes negotiations with measurable, documented outcomes',
    top_1_outcome: 'Structure and close complex multi-party deals that others cannot',
    hours_to_top_10: 200, hours_to_top_1: 800,
    pillars: ['Preparation & Research', 'Framing & Anchoring', 'Listening & Questioning', 'Concession Strategy', 'Closing & Commitment'] },

  { name: 'Venture Fundraising', category: 'Business', icon: '◆',
    top_10_outcome: 'Close a seed round from top-tier angels and micro-VCs with a competitive term sheet',
    top_1_outcome: 'Raise a Series A from tier-1 VCs and build lasting investor relationships that compound',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Story & Narrative', 'Deck Construction', 'Investor Targeting', 'Due Diligence Prep', 'Term Sheet Negotiation'] },

  { name: 'Business Strategy', category: 'Business', icon: '◇',
    top_10_outcome: 'Diagnose competitive position and produce a strategic plan that earns board-level sign-off',
    top_1_outcome: 'Define corporate strategy for a $100M+ business and lead its execution over a multi-year horizon',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Market Analysis', 'Competitive Positioning', 'Strategic Options Development', 'Execution Planning', 'Performance Measurement'] },

  { name: 'Executive Leadership', category: 'Business', icon: '●',
    top_10_outcome: 'Lead a team of 10–50 people through a period of significant growth or transformation with measurable outcomes',
    top_1_outcome: 'Run a $50M+ business unit or serve as C-suite executive at a high-growth company',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Vision Setting', 'High-Stakes Decision Making', 'Talent Development', 'Organisational Alignment', 'External Representation'] },

  { name: 'Operations Management', category: 'Business', icon: '○',
    top_10_outcome: 'Design and run operations for a business unit that consistently hits KPIs at lower cost',
    top_1_outcome: 'Build the operational infrastructure for a scaling company from 10 to 500 people',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Process Design', 'Resource Allocation', 'KPI & Metrics Systems', 'Continuous Improvement', 'Operational Risk Management'] },

  { name: 'Project Management', category: 'Business', icon: '◯',
    top_10_outcome: 'Deliver complex, multi-stakeholder projects on time, on budget, with documented lessons learned',
    top_1_outcome: 'Lead and methodologise project delivery across an entire organisation or PMO',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Scope & Planning', 'Team Leadership', 'Risk Management', 'Stakeholder Communication', 'Delivery & Closeout'] },

  { name: 'Management Consulting', category: 'Business', icon: '★',
    top_10_outcome: 'Frame complex business problems, build a hypothesis-driven analysis, and deliver compelling slide decks to C-suite clients',
    top_1_outcome: 'Lead multi-workstream engagements at top-tier firms and build lasting client relationships that generate repeat business',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Problem Framing', 'Hypothesis-Driven Analysis', 'Slide Communication', 'Client Management', 'Recommendation Design'] },

  { name: 'Entrepreneurship', category: 'Business', icon: '☆',
    top_10_outcome: 'Validate a business idea, build an MVP, acquire first 10 paying customers, and reach ramen profitability',
    top_1_outcome: 'Build a venture-scale company from zero to $10M ARR with a team and repeatable growth engine',
    hours_to_top_10: 300, hours_to_top_1: 1000,
    pillars: ['Idea Validation', 'Business Model Design', 'Go-to-Market', 'Capital Efficiency', 'Scaling Decisions'] },

  { name: 'Business Development', category: 'Business', icon: '♦',
    top_10_outcome: 'Source, structure, and close strategic deals and partnerships that add $1M+ in pipeline or revenue',
    top_1_outcome: 'Build the BD function and partner ecosystem for a growth-stage company generating $10M+ through partnerships',
    hours_to_top_10: 260, hours_to_top_1: 900,
    pillars: ['Opportunity Identification', 'Partnership Structuring', 'Deal Negotiation', 'Relationship Management', 'Revenue Modelling'] },

  { name: 'Customer Success Management', category: 'Business', icon: '♠',
    top_10_outcome: 'Own a portfolio of accounts with 110%+ net revenue retention and measurable health scores',
    top_1_outcome: 'Build and lead a CS function driving 130%+ NRR across a $10M+ ARR base',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Onboarding Design', 'Health Scoring & Risk Detection', 'Expansion Revenue', 'Escalation Management', 'Voice of Customer'] },

  { name: 'Supply Chain & Logistics', category: 'Business', icon: '♣',
    top_10_outcome: 'Optimise a supply chain to reduce lead times and costs while maintaining service levels',
    top_1_outcome: 'Design and lead a global supply chain function for a $100M+ product business',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Demand Forecasting', 'Supplier Management', 'Inventory Optimisation', 'Risk & Resilience', 'Technology Integration'] },

  { name: 'Talent Acquisition', category: 'Business', icon: '■',
    top_10_outcome: 'Fill senior and technical roles faster than industry average with measurably better candidate quality',
    top_1_outcome: 'Build the recruiting function and employer brand for a hyper-growth company from 50 to 500 people',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Sourcing Strategy', 'Interview Design', 'Candidate Experience', 'Offer Negotiation', 'Employer Branding'] },

  { name: 'Legal & Contract Management', category: 'Business', icon: '□',
    top_10_outcome: 'Review, negotiate, and manage commercial contracts that protect business interests without blocking deals',
    top_1_outcome: 'Lead legal strategy for a scaling company and build the contract management infrastructure',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Contract Drafting & Review', 'Risk Identification', 'Negotiation Tactics', 'Regulatory Compliance', 'Dispute Resolution'] },

  { name: 'Public Speaking', category: 'Business', icon: '▪',
    top_10_outcome: 'Deliver keynote-quality talks that change audience opinion or behaviour with consistent positive reviews',
    top_1_outcome: 'Command major conference main stages and use speaking as a primary growth lever for business or career',
    hours_to_top_10: 200, hours_to_top_1: 700,
    pillars: ['Presentation Structure', 'Delivery & Body Language', 'Storytelling', 'Q&A Handling', 'Audience Engagement'] },

  { name: 'M&A Due Diligence', category: 'Business', icon: '▫',
    top_10_outcome: 'Lead a due diligence workstream that surfaces material risks and shapes deal structure',
    top_1_outcome: 'Run full-scope M&A processes from origination to close for $50M+ transactions',
    hours_to_top_10: 380, hours_to_top_1: 1000,
    pillars: ['Financial Analysis', 'Legal & IP Review', 'Commercial Assessment', 'Technology & Operations Audit', 'Integration Planning'] },

  { name: 'Strategic Partnerships', category: 'Business', icon: '▬',
    top_10_outcome: 'Identify, structure, and close strategic alliances that unlock new revenue or distribution',
    top_1_outcome: 'Build a partner ecosystem that generates 30%+ of company revenue and creates durable competitive advantage',
    hours_to_top_10: 260, hours_to_top_1: 900,
    pillars: ['Partner Identification & Prioritisation', 'Value Proposition Design', 'Deal Structuring', 'Relationship Management', 'Partnership Performance'] },

  { name: 'Organisational Design', category: 'Business', icon: '▭',
    top_10_outcome: 'Redesign a team structure that measurably improves speed, accountability, and morale',
    top_1_outcome: 'Lead company-wide org transformation for a scaling business and define the operating model for the next growth phase',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['Structure & Roles', 'Decision Rights', 'Culture Design', 'Change Communication', 'Performance Architecture'] },

  { name: 'Business Analysis', category: 'Business', icon: '▮',
    top_10_outcome: 'Elicit requirements, map processes, and translate business needs into system specifications that developers actually build',
    top_1_outcome: 'Lead business analysis for enterprise transformation programs and define the requirements function',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Requirements Elicitation', 'Process Mapping', 'Data Analysis', 'Stakeholder Management', 'Solution Design'] },

  { name: 'Executive Communication', category: 'Business', icon: '▯',
    top_10_outcome: 'Write board memos, C-suite emails, and investor updates that consistently drive decisions and build credibility',
    top_1_outcome: 'Define communication standards for a public company and represent the organisation to media, analysts, and regulators',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Written Communication', 'Executive Presentation', 'Media & PR Handling', 'Board Communication', 'Crisis Communication'] },

  // ── Finance (15) ─────────────────────────────────────────────────────────────
  { name: 'Value Investing', category: 'Finance', icon: '◇',
    top_10_outcome: 'Analyse businesses and value stocks independently with a documented investment thesis',
    top_1_outcome: 'Manage a concentrated portfolio that consistently beats the S&P over a full market cycle',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Business Analysis', 'Financial Statement Reading', 'Valuation Methods', 'Portfolio Construction', 'Mental Models'] },

  { name: 'Financial Modelling', category: 'Finance', icon: '◈',
    top_10_outcome: 'Build dynamic, auditable financial models that support investment decisions and board presentations',
    top_1_outcome: 'Design financial modelling standards and lead the FP&A function for a $500M+ business',
    hours_to_top_10: 320, hours_to_top_1: 950,
    pillars: ['Model Architecture', 'Assumptions & Drivers', 'Scenario & Sensitivity Analysis', 'Presentation & Communication', 'Quality Control'] },

  { name: 'Private Equity', category: 'Finance', icon: '◉',
    top_10_outcome: 'Execute deal screening, build LBO models, and contribute meaningfully to an investment committee process',
    top_1_outcome: 'Lead deal origination, manage a portfolio of companies, and generate top-quartile returns over a fund cycle',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Deal Sourcing', 'Due Diligence', 'LBO Modelling', 'Value Creation', 'Portfolio Management & Exit'] },

  { name: 'Corporate Finance', category: 'Finance', icon: '◎',
    top_10_outcome: 'Lead FP&A processes, manage capital structure decisions, and drive financial planning for a business unit',
    top_1_outcome: 'Serve as CFO or head of finance for a public or pre-IPO company managing $500M+ in capital',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Capital Structure', 'Financial Planning & Analysis', 'Working Capital Management', 'M&A', 'Investor Relations'] },

  { name: 'Quantitative Trading', category: 'Finance', icon: '◐',
    top_10_outcome: 'Research, backtest, and deploy a systematic trading strategy with positive Sharpe ratio in live markets',
    top_1_outcome: 'Run a quantitative fund generating consistent alpha across market regimes with robust risk controls',
    hours_to_top_10: 450, hours_to_top_1: 1000,
    pillars: ['Strategy Research', 'Backtesting & Simulation', 'Risk Management', 'Execution Systems', 'Performance Attribution'] },

  { name: 'Real Estate Investment', category: 'Finance', icon: '◑',
    top_10_outcome: 'Underwrite, acquire, and manage residential or commercial properties generating above-market returns',
    top_1_outcome: 'Build and manage a real estate portfolio worth $10M+ across multiple asset classes',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Market Analysis', 'Deal Underwriting', 'Financing Structures', 'Asset Management', 'Portfolio Strategy'] },

  { name: 'Personal Finance & Wealth Building', category: 'Finance', icon: '◒',
    top_10_outcome: 'Build a documented financial plan with clear savings rate, investment allocation, and tax strategy',
    top_1_outcome: 'Achieve financial independence and generate passive income streams that exceed living expenses',
    hours_to_top_10: 150, hours_to_top_1: 600,
    pillars: ['Cash Flow Management', 'Tax Efficiency', 'Investment Allocation', 'Insurance Planning', 'Estate Planning'] },

  { name: 'Risk Management', category: 'Finance', icon: '◓',
    top_10_outcome: 'Identify, quantify, and mitigate key operational and financial risks across a business unit',
    top_1_outcome: 'Design and lead enterprise risk management frameworks for regulated financial institutions',
    hours_to_top_10: 320, hours_to_top_1: 950,
    pillars: ['Risk Identification', 'Quantitative Assessment', 'Mitigation Strategies', 'Monitoring Systems', 'Regulatory Reporting'] },

  { name: 'Crypto & Digital Assets', category: 'Finance', icon: '◔',
    top_10_outcome: 'Invest, trade, and manage a digital assets portfolio with a documented strategy and risk framework',
    top_1_outcome: 'Lead institutional crypto investment or build a DeFi protocol with significant TVL',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Blockchain Fundamentals', 'DeFi Protocols', 'Trading Strategies', 'Security & Custody', 'Regulatory Awareness'] },

  { name: 'Options & Derivatives', category: 'Finance', icon: '◕',
    top_10_outcome: 'Trade options strategies with defined risk/reward, manage Greeks, and run systematic income strategies',
    top_1_outcome: 'Build and manage a multi-million dollar derivatives book for a fund or market-making operation',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Options Mechanics', 'Greeks & Risk Management', 'Strategy Selection', 'Portfolio Hedging', 'Advanced Structures'] },

  { name: 'Investment Banking', category: 'Finance', icon: '◖',
    top_10_outcome: 'Build pitchbooks, execute valuation analyses, and support live deal execution at an investment bank',
    top_1_outcome: 'Originate and lead $100M+ M&A and capital markets transactions and manage senior client relationships',
    hours_to_top_10: 400, hours_to_top_1: 1000,
    pillars: ['Financial Analysis', 'Valuation', 'Pitch Books', 'Deal Execution', 'Client Management'] },

  { name: 'Venture Capital', category: 'Finance', icon: '◗',
    top_10_outcome: 'Source deals, evaluate founders, and make investment recommendations that pass IC review',
    top_1_outcome: 'Lead a fund, define an investment thesis, and generate top-decile DPI across a portfolio',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Deal Sourcing', 'Thesis Development', 'Due Diligence', 'Portfolio Support', 'Fund Management'] },

  { name: 'Tax Strategy', category: 'Finance', icon: '◘',
    top_10_outcome: 'Identify and implement legal tax optimisation strategies that materially reduce effective tax rate',
    top_1_outcome: 'Design multi-jurisdiction tax structures for high-net-worth individuals and growing businesses',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Tax Planning Fundamentals', 'Entity Structure Optimisation', 'Deductions & Credits', 'International Tax', 'Compliance & Filing'] },

  { name: 'Credit Analysis', category: 'Finance', icon: '◙',
    top_10_outcome: 'Analyse corporate creditworthiness, assign internal risk ratings, and write credit memos that pass committee',
    top_1_outcome: 'Lead a credit portfolio worth $500M+ and define underwriting standards for a lending institution',
    hours_to_top_10: 320, hours_to_top_1: 950,
    pillars: ['Financial Statement Analysis', 'Industry Assessment', 'Risk Rating', 'Covenant Design', 'Portfolio Monitoring'] },

  { name: 'Accounting & Financial Reporting', category: 'Finance', icon: '◚',
    top_10_outcome: 'Prepare GAAP-compliant financial statements, manage the close process, and pass external audits cleanly',
    top_1_outcome: 'Lead finance operations and reporting for a public company through a complex period of growth or transformation',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['GAAP/IFRS Fundamentals', 'Financial Statements', 'Audit Preparation', 'Internal Controls', 'Reporting Design'] },

  // ── Marketing (15) ────────────────────────────────────────────────────────────
  { name: 'Direct Response Copywriting', category: 'Marketing', icon: '◐',
    top_10_outcome: 'Write copy that converts at 3%+ consistently across traffic sources',
    top_1_outcome: 'Write controls that beat every challenger and scale to $10M+ in attributable revenue',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['Customer Research', 'Hook & Headline', 'Body Copy Structure', 'Offer & CTA', 'Testing & Optimisation'] },

  { name: 'Growth Marketing', category: 'Marketing', icon: '●',
    top_10_outcome: 'Run profitable paid and organic funnels across 2+ channels with positive ROAS',
    top_1_outcome: 'Build growth machines generating 10x ROAS at scale with a replicable playbook',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Funnel Strategy', 'Paid Acquisition', 'Organic & SEO', 'Conversion Optimisation', 'Analytics & Attribution'] },

  { name: 'SEO & Content Marketing', category: 'Marketing', icon: '◌',
    top_10_outcome: 'Drive consistent organic traffic growth through keyword strategy, content production, and technical SEO',
    top_1_outcome: 'Build a content engine generating millions of organic sessions per month that dominates category keywords',
    hours_to_top_10: 280, hours_to_top_1: 900,
    pillars: ['Keyword Strategy', 'On-Page Optimisation', 'Link Building', 'Content Production', 'Analytics & Iteration'] },

  { name: 'Paid Advertising', category: 'Marketing', icon: '◍',
    top_10_outcome: 'Run profitable Meta and Google campaigns with positive ROAS at meaningful spend levels',
    top_1_outcome: 'Build and lead a paid media function managing $10M+ in annual ad spend with consistent CAC targets',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Campaign Architecture', 'Creative Strategy', 'Audience Targeting', 'Bid Management', 'Testing & Scaling'] },

  { name: 'Email Marketing & Automation', category: 'Marketing', icon: '◎',
    top_10_outcome: 'Build email sequences with above-average open and click rates that generate measurable revenue',
    top_1_outcome: 'Design a lifecycle email system generating 30%+ of company revenue with industry-leading deliverability',
    hours_to_top_10: 240, hours_to_top_1: 850,
    pillars: ['List Building', 'Segmentation & Personalisation', 'Deliverability', 'Automation Sequences', 'Analytics & Testing'] },

  { name: 'Social Media Marketing', category: 'Marketing', icon: '◉',
    top_10_outcome: 'Grow organic social accounts to 10K+ engaged followers and generate measurable business outcomes',
    top_1_outcome: 'Build and lead a social media function that becomes a primary customer acquisition channel at scale',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Content Strategy', 'Platform Algorithms', 'Community Engagement', 'Paid Social', 'Analytics & Reporting'] },

  { name: 'Brand Strategy', category: 'Marketing', icon: '◊',
    top_10_outcome: 'Define brand positioning, voice, and identity that clearly differentiates a business in a competitive market',
    top_1_outcome: 'Build a brand that commands premium pricing and generates a loyal customer base that advocates on your behalf',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Brand Positioning', 'Audience Definition', 'Brand Identity', 'Brand Voice & Tone', 'Market Research & Validation'] },

  { name: 'Product Marketing', category: 'Marketing', icon: '○',
    top_10_outcome: 'Launch products with clear positioning, messaging, and sales enablement that accelerates revenue',
    top_1_outcome: 'Lead product marketing for a category-defining product and define GTM standards across the organisation',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Customer Insights', 'Positioning & Messaging', 'Launch Strategy', 'Competitive Intelligence', 'Sales Enablement'] },

  { name: 'Community Building', category: 'Marketing', icon: '◌',
    top_10_outcome: 'Build and run an engaged online community of 1,000+ members that generates measurable business value',
    top_1_outcome: 'Create a community-led growth motion that becomes a primary acquisition and retention channel',
    hours_to_top_10: 240, hours_to_top_1: 850,
    pillars: ['Community Strategy', 'Platform Selection & Setup', 'Moderation & Culture', 'Growth & Engagement', 'Monetisation'] },

  { name: 'PR & Media Relations', category: 'Marketing', icon: '◍',
    top_10_outcome: 'Secure consistent media coverage in target publications and build lasting journalist relationships',
    top_1_outcome: 'Lead PR strategy for a public company and manage communications through IPO or major crisis',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Story Development', 'Media Targeting', 'Pitch Writing', 'Journalist Relationships', 'Crisis Communications'] },

  { name: 'Performance Marketing', category: 'Marketing', icon: '◑',
    top_10_outcome: 'Build attribution models and media mix strategies that maximise blended ROAS across channels',
    top_1_outcome: 'Lead performance marketing at a company managing $50M+ in annual spend with industry-leading efficiency',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Attribution Modelling', 'Media Mix Optimisation', 'LTV Analysis', 'Budget Allocation', 'Reporting Infrastructure'] },

  { name: 'Video Marketing', category: 'Marketing', icon: '◒',
    top_10_outcome: 'Produce video content that consistently outperforms average benchmarks across YouTube or paid platforms',
    top_1_outcome: 'Build a video content engine generating millions of organic views and direct attribution to revenue',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Script & Story Development', 'Production Planning', 'Editing & Post-Production', 'Distribution Strategy', 'Performance Analysis'] },

  { name: 'Affiliate Marketing', category: 'Marketing', icon: '◓',
    top_10_outcome: 'Launch and manage an affiliate program generating $100K+ in attributed revenue from quality partners',
    top_1_outcome: 'Build an affiliate channel generating 20%+ of company revenue at scale with robust fraud prevention',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Program Architecture', 'Affiliate Recruitment', 'Commission Design', 'Compliance & Fraud Prevention', 'Optimisation'] },

  { name: 'Influencer Marketing', category: 'Marketing', icon: '◔',
    top_10_outcome: 'Run influencer campaigns with measurable ROI and build repeatable partnerships at multiple budget levels',
    top_1_outcome: 'Build an influencer programme generating consistent revenue and brand equity across multiple categories',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Influencer Research & Vetting', 'Brief & Creative Direction', 'Contract Negotiation', 'Campaign Execution', 'Performance Measurement'] },

  { name: 'Market Research & Analysis', category: 'Marketing', icon: '◕',
    top_10_outcome: 'Design and execute research studies that produce insights that directly change product or marketing decisions',
    top_1_outcome: 'Lead market intelligence for a public company and brief C-suite on competitive and consumer trends',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Research Design', 'Quantitative Methods', 'Qualitative Methods', 'Competitive Analysis', 'Insight Communication'] },

  // ── Leadership & People (15) ─────────────────────────────────────────────────
  { name: 'People Management', category: 'Leadership', icon: '◖',
    top_10_outcome: 'Lead a team of 3–10 to consistent goal attainment with low attrition and high engagement scores',
    top_1_outcome: 'Build and scale a high-performance organisation from 10 to 200+ people with a culture others benchmark',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Goal Setting & OKRs', 'Performance Conversations', 'Delegation & Accountability', 'Coaching & Development', 'Team Motivation'] },

  { name: 'Executive Coaching', category: 'Leadership', icon: '◗',
    top_10_outcome: 'Coach senior leaders through complex challenges with measurable behaviour change and career outcomes',
    top_1_outcome: 'Build a coaching practice working with C-suite executives at high-growth companies with documented transformations',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Coaching Fundamentals', 'Active Listening', 'Powerful Questions', 'Goal Setting & Action Planning', 'Feedback Delivery'] },

  { name: 'Conflict Resolution', category: 'Leadership', icon: '◘',
    top_10_outcome: 'Mediate and resolve team conflicts that produce agreed outcomes with lasting change in working relationships',
    top_1_outcome: 'Lead organisational conflict resolution and design systems that prevent recurring dysfunction',
    hours_to_top_10: 200, hours_to_top_1: 750,
    pillars: ['Conflict Diagnosis', 'Active Listening & Empathy', 'Mediation Techniques', 'Win-Win Negotiation', 'Follow-Through & Accountability'] },

  { name: 'Change Management', category: 'Leadership', icon: '◙',
    top_10_outcome: 'Lead a team or business unit through a major change initiative with minimal disruption and measurable adoption',
    top_1_outcome: 'Architect and lead company-wide transformations that shift culture and operating models at scale',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Change Assessment', 'Communication Strategy', 'Stakeholder Engagement', 'Resistance Management', 'Measurement & Sustaining'] },

  { name: 'Culture Building', category: 'Leadership', icon: '◚',
    top_10_outcome: 'Diagnose culture gaps and implement rituals and practices that improve team cohesion and performance',
    top_1_outcome: 'Build a culture so distinctive it becomes a durable competitive advantage and talent magnet at scale',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Culture Diagnosis', 'Values Design', 'Rituals & Practices', 'Hiring for Culture Fit', 'Scaling Culture'] },

  { name: 'Performance Management', category: 'Leadership', icon: '◛',
    top_10_outcome: 'Design and run a review and goal-setting process that drives real performance improvement',
    top_1_outcome: 'Define performance management systems and standards across a 200+ person organisation',
    hours_to_top_10: 240, hours_to_top_1: 900,
    pillars: ['Goal Framework Design', 'Review Process Design', 'Difficult Conversations', 'Recognition Systems', 'Underperformance Management'] },

  { name: 'Mentoring & Coaching', category: 'Leadership', icon: '◜',
    top_10_outcome: 'Mentor 3+ people to documented career breakthroughs and develop a personal coaching approach',
    top_1_outcome: 'Build a mentoring programme that creates a pipeline of leaders and becomes a company competitive advantage',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Relationship Building', 'Goal Exploration', 'Knowledge Transfer', 'Accountability Structures', 'Development Planning'] },

  { name: 'Emotional Intelligence', category: 'Leadership', icon: '◝',
    top_10_outcome: 'Demonstrably improve self-regulation, empathy, and interpersonal outcomes in high-stakes professional situations',
    top_1_outcome: 'Use emotional intelligence as a strategic leadership advantage to drive exceptional team and stakeholder outcomes',
    hours_to_top_10: 200, hours_to_top_1: 750,
    pillars: ['Self-Awareness', 'Self-Regulation', 'Empathy', 'Social Skills', 'Motivational Intelligence'] },

  { name: 'Remote Team Leadership', category: 'Leadership', icon: '◞',
    top_10_outcome: 'Lead a fully distributed team to consistent performance with high engagement and low attrition',
    top_1_outcome: 'Build the operating model for a remote-first company of 100+ people that outperforms co-located competitors',
    hours_to_top_10: 240, hours_to_top_1: 850,
    pillars: ['Async Communication Design', 'Virtual Culture', 'Performance Visibility', 'Remote Onboarding', 'Team Cohesion'] },

  { name: 'Stakeholder Management', category: 'Leadership', icon: '◟',
    top_10_outcome: 'Build productive relationships with difficult stakeholders and consistently gain buy-in for complex initiatives',
    top_1_outcome: 'Manage a complex stakeholder ecosystem across regulators, board, investors, and partners simultaneously',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Stakeholder Mapping', 'Influence Strategy', 'Communication Planning', 'Managing Up', 'Conflict & Alignment'] },

  { name: 'Strategic Decision Making', category: 'Leadership', icon: '◠',
    top_10_outcome: 'Make high-stakes decisions with a structured, documented process that produces better outcomes than intuition alone',
    top_1_outcome: 'Lead consequential decisions at company or market level with a proven framework and track record',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Problem Framing', 'Information Gathering', 'Options Generation', 'Decision Criteria', 'Implementation & Review'] },

  { name: 'Crisis Management', category: 'Leadership', icon: '◡',
    top_10_outcome: 'Lead a team through a major crisis with clear communication, rapid decisions, and documented post-mortem',
    top_1_outcome: 'Manage public company crises, regulatory investigations, or existential business threats with preserved reputation',
    hours_to_top_10: 260, hours_to_top_1: 900,
    pillars: ['Threat Assessment', 'Response Coordination', 'Crisis Communication', 'Stakeholder Management', 'Post-Crisis Recovery'] },

  { name: 'Diversity, Equity & Inclusion', category: 'Leadership', icon: '◢',
    top_10_outcome: 'Implement DEI programmes that produce measurable improvement in representation and inclusion metrics',
    top_1_outcome: 'Lead DEI strategy for a 500+ person organisation that becomes a measurable competitive and talent advantage',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Bias Awareness', 'Inclusive Hiring', 'Psychological Safety', 'Equitable Systems', 'Measurement & Accountability'] },

  { name: 'Board & Investor Relations', category: 'Leadership', icon: '◣',
    top_10_outcome: 'Run board meetings, manage investor updates, and navigate governance expectations as a first-time executive',
    top_1_outcome: 'Build a high-functioning board and lead investor relations for a public or late-stage private company',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Board Communication', 'Reporting & Transparency', 'Managing Expectations', 'Governance', 'Fundraising Relationships'] },

  { name: 'Vision & Strategy Communication', category: 'Leadership', icon: '◤',
    top_10_outcome: 'Articulate a compelling vision and strategic direction that aligns a team and drives discretionary effort',
    top_1_outcome: 'Communicate vision at company, market, and societal level in a way that builds movements and attracts talent',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Narrative Development', 'Simplification & Clarity', 'Multi-Audience Delivery', 'Written Communication', 'Buy-In Generation'] },

  // ── Creative (10) ─────────────────────────────────────────────────────────────
  { name: 'Visual Design & Branding', category: 'Creative', icon: '◥',
    top_10_outcome: 'Design brand identities and visual systems that clients ship to market without revisions',
    top_1_outcome: 'Lead creative direction for global brands and build design systems used by millions',
    hours_to_top_10: 320, hours_to_top_1: 1000,
    pillars: ['Colour & Typography', 'Layout & Composition', 'Brand Identity Systems', 'Digital Design', 'Print & Production'] },

  { name: 'Video Production & Editing', category: 'Creative', icon: '◦',
    top_10_outcome: 'Produce and edit professional-quality video content that outperforms benchmarks on all major platforms',
    top_1_outcome: 'Lead production for branded content generating millions of views and direct business outcomes',
    hours_to_top_10: 300, hours_to_top_1: 950,
    pillars: ['Pre-Production Planning', 'Camera & Lighting', 'Audio Production', 'Editing & Post-Production', 'Distribution Strategy'] },

  { name: 'Podcasting', category: 'Creative', icon: '◧',
    top_10_outcome: 'Produce a podcast with 1,000+ consistent listeners and measurable business or audience outcomes',
    top_1_outcome: 'Build a top-100 podcast in a category that generates direct revenue and material business leverage',
    hours_to_top_10: 200, hours_to_top_1: 750,
    pillars: ['Show Concept & Format', 'Recording & Production', 'Interview Technique', 'Distribution & SEO', 'Monetisation & Growth'] },

  { name: 'Business Writing', category: 'Creative', icon: '◨',
    top_10_outcome: 'Write memos, proposals, and reports that drive decisions and are consistently cited as unusually clear',
    top_1_outcome: 'Define writing standards for an organisation and write content that shapes industry thinking',
    hours_to_top_10: 180, hours_to_top_1: 700,
    pillars: ['Clear Structure', 'Persuasive Argumentation', 'Executive Communication', 'Editing & Revision', 'Tone & Voice'] },

  { name: 'Presentation Design', category: 'Creative', icon: '◩',
    top_10_outcome: 'Design presentations that win pitches and board approval without needing redesigns',
    top_1_outcome: 'Lead creative direction for investor decks and keynote presentations at major industry events',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Narrative Structure', 'Visual Hierarchy', 'Data Visualisation', 'Slide Design Systems', 'Delivery Alignment'] },

  { name: 'Photography & Visual Storytelling', category: 'Creative', icon: '◪',
    top_10_outcome: 'Produce professional-quality photography across multiple genres with a consistent personal style',
    top_1_outcome: 'Lead visual storytelling for major brand campaigns or editorial projects with national distribution',
    hours_to_top_10: 280, hours_to_top_1: 950,
    pillars: ['Composition', 'Lighting', 'Technical Settings', 'Post-Processing', 'Storytelling & Direction'] },

  { name: 'Content Creation', category: 'Creative', icon: '◫',
    top_10_outcome: 'Build an audience of 10K+ engaged followers and consistently produce content that drives measurable outcomes',
    top_1_outcome: 'Build a media brand with a million-plus audience and multiple revenue streams from content',
    hours_to_top_10: 250, hours_to_top_1: 900,
    pillars: ['Content Strategy', 'Ideation Systems', 'Platform-Specific Production', 'Repurposing & Distribution', 'Analytics & Iteration'] },

  { name: 'UX Writing', category: 'Creative', icon: '◬',
    top_10_outcome: 'Write product copy that measurably improves conversion and user understanding across key flows',
    top_1_outcome: 'Define voice, tone, and content standards for a product used by millions globally',
    hours_to_top_10: 220, hours_to_top_1: 800,
    pillars: ['Voice & Tone', 'Microcopy Design', 'Error Messages & Empty States', 'Content Audit', 'User Testing & Iteration'] },

  { name: 'Scriptwriting & Narrative', category: 'Creative', icon: '◭',
    top_10_outcome: 'Write scripts that are optioned, produced, or score in the top tier of major competitions',
    top_1_outcome: 'Sell scripts to major studios and build a career as a produced writer in film or television',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Story Structure', 'Character & Voice', 'Scene Writing', 'Dialogue', 'Revision & Notes'] },

  { name: 'Creative Direction', category: 'Creative', icon: '◮',
    top_10_outcome: 'Lead creative teams to deliver work that consistently wins awards and exceeds client expectations',
    top_1_outcome: 'Define the creative vision for a global brand and build a team that sets industry standards',
    hours_to_top_10: 350, hours_to_top_1: 1000,
    pillars: ['Creative Briefing', 'Concept Development', 'Creative Team Leadership', 'Quality Standards', 'Client & Stakeholder Management'] },
]

// ─── Mission Generator ────────────────────────────────────────────────────────

const MISSION_TYPES = ['Analysis', 'Build', 'Create', 'Pitch', 'Audit', 'Deconstruct'] as const
type MissionType = typeof MISSION_TYPES[number]

function missionType(cat: string, slot: number): MissionType {
  const maps: Record<string, MissionType[]> = {
    Technology:  ['Analysis', 'Build',    'Build',    'Audit',    'Build',    'Deconstruct'],
    Business:    ['Analysis', 'Pitch',    'Create',   'Audit',    'Pitch',    'Deconstruct'],
    Finance:     ['Analysis', 'Build',    'Analysis', 'Audit',    'Build',    'Deconstruct'],
    Marketing:   ['Audit',    'Create',   'Build',    'Create',   'Analysis', 'Deconstruct'],
    Leadership:  ['Analysis', 'Create',   'Pitch',    'Create',   'Pitch',    'Deconstruct'],
    Creative:    ['Deconstruct','Create', 'Build',    'Create',   'Build',    'Deconstruct'],
  }
  return (maps[cat] ?? maps.Business)[slot]
}

function generateMissions(skill: SkillDef): MissionInput[] {
  const [p1, p2, p3, p4, p5] = skill.pillars
  const n = skill.name
  const cat = skill.category

  return [
    {
      title: `${p1}: First Principles`,
      description: `Research how the top 10% of ${n} practitioners approach ${p1.toLowerCase()}. Find 3 real-world examples, annotate what makes each effective, and identify the 5 most important concepts a beginner must internalise before doing any real work.`,
      output_requirement: `A structured breakdown of the 5 core ${p1} principles, each with a real example and a one-sentence explanation of why getting it wrong is expensive.`,
      core_concept: `The foundational theory of ${p1} and the mental model that separates practitioners who plateau from those who compound.`,
      pillar: p1, difficulty: 'Foundational', xp_reward: 50, estimated_minutes: 30,
      min_hours_required: 0, is_boss_battle: false, sort_order: 0,
    },
    {
      title: `Your First ${p2} Output`,
      description: `Create a real, usable output in ${p2.toLowerCase()} from scratch. Do not use a template. Start from a blank page and produce something you would not be embarrassed to show a senior practitioner.`,
      output_requirement: `A complete, original ${p2} output (document, model, script, plan, design, or equivalent) with a 3-sentence self-critique identifying what a professional would change first.`,
      core_concept: `How ${p2} works in practice and why the gap between understanding the concept and producing real work is where most people get stuck.`,
      pillar: p2, difficulty: 'Foundational', xp_reward: 50, estimated_minutes: 30,
      min_hours_required: 0, is_boss_battle: false, sort_order: 1,
    },
    {
      title: `${p3} in a Real Scenario`,
      description: `Take a real, current problem in ${n} and apply ${p3.toLowerCase()} to it. The problem must be drawn from an actual company, case study, or your own work — not a hypothetical. Document your reasoning at each step.`,
      output_requirement: `A structured analysis or solution applying ${p3} to the problem, with a clearly stated recommendation and the top 2 risks you see in your own approach.`,
      core_concept: `How ${p3} bridges theory and practice, and what changes when you apply it under real constraints.`,
      pillar: p3, difficulty: 'Intermediate', xp_reward: 100, estimated_minutes: 45,
      min_hours_required: 20, is_boss_battle: false, sort_order: 2,
    },
    {
      title: `Build a ${p4} Framework`,
      description: `Design a reusable personal framework for ${p4.toLowerCase()} that you could hand to a junior practitioner and they could execute. It must be specific enough to be actionable, not a set of general principles.`,
      output_requirement: `A framework document covering: when to use it, step-by-step process, common failure modes, and a worked example showing the framework applied to a real situation.`,
      core_concept: `The difference between knowing how to do ${p4} once and having a system that produces consistent results.`,
      pillar: p4, difficulty: 'Intermediate', xp_reward: 100, estimated_minutes: 45,
      min_hours_required: 20, is_boss_battle: false, sort_order: 3,
    },
    {
      title: `Advanced ${p5} Execution`,
      description: `Tackle a ${p5.toLowerCase()} challenge at the difficulty level of a senior practitioner in ${n}. This means handling ambiguity, making judgment calls where there is no clear right answer, and defending your choices under scrutiny.`,
      output_requirement: `A complete ${p5} deliverable at professional standard, plus a reflection covering the 3 hardest judgment calls you made and what evidence or logic drove each decision.`,
      core_concept: `What separates competent execution of ${p5} from expert-level work, and the mental shifts required to close that gap.`,
      pillar: p5, difficulty: 'Advanced', xp_reward: 150, estimated_minutes: 60,
      min_hours_required: 50, is_boss_battle: false, sort_order: 4,
    },
    {
      title: `The ${n} Practitioner Test`,
      description: `Complete a full end-to-end ${n} project that requires all five pillars (${skill.pillars.join(', ')}) working together. This is not a drill — the output must be something you could submit to a client, employer, or investor without modification.`,
      output_requirement: `A complete, polished, client-ready deliverable demonstrating mastery across all five pillars. Include a one-page written commentary explaining the decisions that most demonstrate your level.`,
      core_concept: `Integration — the ability to deploy all components of ${n} simultaneously under real constraints, without scaffolding or a safety net.`,
      pillar: p1, difficulty: 'Boss', xp_reward: 300, estimated_minutes: 90,
      min_hours_required: 100, is_boss_battle: true, sort_order: 5,
    },
  ]
}

// ─── Seed Runner ──────────────────────────────────────────────────────────────

async function seed() {
  console.log(`\nSeeding ${SKILLS.length} skills...\n`)

  // Clear existing data in correct order
  for (const table of ['missions', 'pillars', 'skills'] as const) {
    console.log(`Clearing ${table}...`)
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000')
    if (error) { console.error(`Error clearing ${table}:`, error); process.exit(1) }
  }

  let totalMissions = 0

  for (const skill of SKILLS) {
    process.stdout.write(`Inserting: ${skill.name}... `)

    const { data: insertedSkill, error: skillErr } = await supabase
      .from('skills')
      .insert({ name: skill.name, category: skill.category, icon: skill.icon,
        top_10_outcome: skill.top_10_outcome, top_1_outcome: skill.top_1_outcome,
        hours_to_top_10: skill.hours_to_top_10, hours_to_top_1: skill.hours_to_top_1 })
      .select('id').single()

    if (skillErr || !insertedSkill) { console.error('failed:', skillErr); process.exit(1) }

    const { error: pillarErr } = await supabase.from('pillars').insert(
      skill.pillars.map((name, i) => ({ skill_id: insertedSkill.id, name, sort_order: i }))
    )
    if (pillarErr) { console.error('pillar failed:', pillarErr); process.exit(1) }

    const missions = generateMissions(skill)
    const { error: missionErr } = await supabase.from('missions').insert(
      missions.map(m => ({ ...m, skill_id: insertedSkill.id,
        type: missionType(skill.category, m.sort_order) }))
    )
    if (missionErr) { console.error('mission failed:', missionErr); process.exit(1) }

    totalMissions += missions.length
    console.log(`✓ (${missions.length} missions)`)
  }

  console.log(`\n✓ Seed complete`)
  console.log(`  Skills:   ${SKILLS.length}`)
  console.log(`  Pillars:  ${SKILLS.length * 5}`)
  console.log(`  Missions: ${totalMissions}`)
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1) })
