// All site copy lives here. Rule: no metric appears unless it was measured or stated by the owner of the project.

export const LINKS = {
  telegram: 'https://t.me/R_O_R_K',
  telegramHandle: '@R_O_R_K',
  upwork: 'https://www.upwork.com/freelancers/~0158bd6223f01bde41',
  github: 'https://github.com/Rork96',
};

export const NAV: [string, string][] = [
  ['/#work', 'Work'],
  ['/#demos', 'Live demos'],
  ['/#services', 'Services'],
  ['/#process', 'Process'],
  ['/#about', 'About'],
];

export const NAV_UK: [string, string][] = [
  ['/uk#services', 'Послуги'],
  ['/uk#work', 'Кейси'],
  ['/uk#savings', 'Калькулятор'],
  ['/uk#process', 'Як працюю'],
  ['/uk#about', 'Про мене'],
  ['/uk#contact', 'Контакт'],
];

export const STACK_MARQUEE = [
  'n8n', 'Claude API', 'Gemini', 'FastAPI', 'Supabase', 'Telegram Bot API', 'Notion', 'Google Sheets',
  'Apps Script', 'Stripe', 'Docker', 'Cloudflare', 'Vercel', 'Next.js', 'Astro', 'React', 'TypeScript', 'Python', 'Tailscale', 'Grafana',
];

export const SERVICES = [
  { n: '01', title: 'Lead intake & qualification', text: 'Every form, email or DM becomes a scored lead in your sheet or CRM. Hot ones ping your phone in seconds, spam never reaches you.', flow: ['Form', 'Score', 'Sheets', 'Telegram'], note: 'One-time build. Support plan optional.' },
  { n: '02', title: 'Documents to data', text: 'Invoices, receipts and PDFs are read by an LLM, checked against simple rules and written as clean rows. Anything odd is flagged for a human.', flow: ['PDF', 'LLM', 'Check', 'Sheets'], note: 'Built in n8n with a model of your choice.' },
  { n: '03', title: 'Answer bots on your own docs', text: 'A website or Telegram assistant that answers from your price list, policies and FAQ, shows the source, and hands off to you when unsure.', flow: ['Question', 'Search docs', 'Answer', 'Handoff'], note: 'Answers only from your content.' },
  { n: '04', title: 'Chat to tasks & custom AI apps', text: 'Work chats turned into owned tasks on a board, or a full app when a workflow is not enough: API, front end, model, deployed and monitored.', flow: ['Telegram', 'n8n', 'Supabase', 'Notion'], note: 'Bot API webhooks. Python, TypeScript, Docker.' },
];

export type Project = {
  slug: string; cat: 'demo' | 'auto' | 'product' | 'data' | 'infra'; title: string; summary: string;
  flow: string[]; stack: string[]; status: string; metric?: [string, string];
  problem: string; solution: string[]; result: string; links?: [string, string][]; demo?: string; meta?: string;
};

export const CATEGORIES: Record<Project['cat'], string> = {
  demo: 'Live demo', auto: 'Automation', product: 'AI product', data: 'Data', infra: 'Infrastructure',
};

export const PROJECTS: Project[] = [
  {
    slug: 'lead-qualifier', cat: 'demo', title: 'AI Lead Qualifier',
    summary: 'Reads an incoming enquiry, pulls out contact, budget and timeline, scores it and routes it: hot leads to your phone, spam to the bin.',
    flow: ['Enquiry', 'Extract', 'Score', 'Route'], stack: ['n8n', 'Claude API', 'Google Sheets', 'Telegram Bot API'],
    status: 'Live demo on this site', demo: 'lead',
    problem: 'Small service businesses get leads from forms, email and DMs. Replies go out hours late, good leads cool down, and the owner spends evenings sorting spam from real requests.',
    solution: ['Every enquiry is parsed into fields: name, email, phone, budget, timeline, service.', 'A scoring step rates fit and urgency against the business’s own rules and flags spam and sales pitches.', 'Hot leads trigger an instant Telegram alert with a drafted reply; warm leads go to a follow-up list; spam is archived.'],
    result: 'The demo below runs the full pipeline in your browser. Rule-based scoring stands in for the LLM step, so it works with zero API keys, the same way every build starts here.',
  },
  {
    slug: 'docs-answer-bot', cat: 'demo', title: 'Answer Bot on Your Docs',
    summary: 'A support assistant that answers only from the business’s own FAQ and policies, cites the source, and hands off to a person when it is not sure.',
    flow: ['Question', 'Retrieve', 'Answer', 'Handoff'], stack: ['Retrieval (BM25)', 'Claude API', 'Supabase pgvector', 'Telegram Bot API'],
    status: 'Live demo on this site', demo: 'docs',
    problem: 'The same ten questions arrive every day: prices, hours, cancellations, insurance. Generic chatbots make things up, which is worse than no answer.',
    solution: ['The business’s documents are split into short passages and indexed.', 'Each question retrieves the best passages; the answer is built only from them and shows where it came from.', 'If nothing matches well enough, the bot says so and passes the question to a person.'],
    result: 'The demo uses a sample knowledge base for a fictional dental clinic. Retrieval runs in your browser; in production an LLM writes the reply from the same retrieved passages.',
  },
  {
    slug: 'invoice-to-row', cat: 'demo', title: 'Invoice to Spreadsheet Row',
    summary: 'Turns invoice text into a validated row: vendor, number, dates, subtotal, tax, total. Totals that do not add up are flagged before anything is written.',
    flow: ['Invoice', 'Extract', 'Validate', 'Row'], stack: ['n8n', 'Gemini', 'Python', 'Google Sheets'],
    status: 'Live demo on this site', demo: 'invoice',
    problem: 'Bookkeeping starts with someone typing invoice numbers and totals into a sheet. It is slow, and one typo in a total breaks the month’s numbers.',
    solution: ['Fields are extracted from the invoice text into a fixed schema.', 'Validation checks that subtotal plus tax equals the total and that dates make sense.', 'Clean rows are appended; anything that fails a check goes to a review list instead.'],
    result: 'The demo extracts and validates sample invoices in your browser. The production build reads PDFs with an LLM and appends to Google Sheets through n8n.',
    links: [['Related repo on GitHub', 'https://github.com/Rork96/Invoice-PDF-extraction-workflow']],
  },
  {
    slug: 'ai-phone-receptionist', cat: 'demo', title: 'AI Phone Receptionist',
    summary: 'A voice agent that answers the phone, books appointments, answers price and hours questions, takes cancellations and hands off to a person. English and Ukrainian.',
    flow: ['Call', 'Understand', 'Check slots', 'Book + notify'], stack: ['ElevenLabs Agents', 'n8n', 'Google Calendar', 'Telegram Bot API', 'Twilio / SIP'],
    status: 'Live demo on this site', demo: 'voice',
    problem: 'Clinics, salons and trades miss calls while they work. A missed call is often a lost booking, and a receptionist for evenings and weekends costs more than most small businesses can carry.',
    solution: ['A voice agent picks up every call, says it is an AI assistant, and talks in the caller’s language.', 'It checks free slots, offers two options, confirms name and phone, and books through a webhook into the calendar.', 'The owner gets a Telegram alert for each booking or cancellation, and callers who ask for a person are transferred.'],
    result: 'The demo below is a full call in your browser: speak or type, and watch the tool calls and booking payload on the right. A rule-based dialog stands in for the LLM so it runs with zero API keys. The “Book a call” button on this site runs the real ElevenLabs agent.',
    meta: 'A voice agent that answers calls, books appointments, answers price and hours questions and hands off to a person, in English and Ukrainian. Try it live.',
  },
  {
    slug: 'review-replies', cat: 'demo', title: 'Review Reply Assistant',
    summary: 'Reads each new Google review, finds the tone and what it is about, drafts a reply in the owner’s voice and sends bad reviews to the owner first.',
    flow: ['Review', 'Tone', 'Draft', 'Approve'], stack: ['n8n', 'Claude API', 'Google Business Profile API', 'Telegram Bot API'],
    status: 'Live demo on this site', demo: 'reviews',
    problem: 'Reviews decide which local business people call, and unanswered ones look like nobody cares. Owners mean to reply, then a week passes, and the angry review sits there alone.',
    solution: ['Each new review is read for rating, tone and topics: waiting, staff, price, quality, booking.', 'A reply is drafted in the owner’s voice that answers what the person actually wrote.', 'Good reviews get a one-tap draft. Mixed and bad ones go to the owner for approval, and urgent ones, like a billing complaint, ping the owner right away.'],
    result: 'The demo below drafts replies in your browser. Rules stand in for the LLM so it runs with zero API keys. Nothing is ever posted without the owner’s approval.',
    links: [['Demo code on GitHub', 'https://github.com/Rork96/small-business-automation-demos']],
  },
  {
    slug: 'follow-up-sequences', cat: 'demo', title: 'Missed-Call Text-Back & Follow-Ups',
    summary: 'Texts every caller you miss within a minute, follows up on open quotes and asks for a review after the job, stopping the moment the customer replies.',
    flow: ['Event', 'Schedule', 'Quiet hours', 'Stop on reply'], stack: ['n8n', 'Twilio SMS', 'Google Calendar', 'CRM webhook'],
    status: 'Live demo on this site', demo: 'followup',
    problem: 'A missed call usually means the customer calls the next business on the list. Quotes go quiet because nobody follows up, and happy customers are never asked for a review.',
    solution: ['A missed call, a sent quote or a finished job starts its own short sequence of texts and emails.', 'Nothing goes out between 9 PM and 8 AM; messages in that window move to the morning.', 'Any reply from the customer stops the sequence, so nobody gets chased after they answered.'],
    result: 'The demo below builds the real schedule for three events in your browser. In production the trigger comes from your phone system or CRM and texts go through an SMS provider.',
    links: [['Demo code on GitHub', 'https://github.com/Rork96/small-business-automation-demos']],
  },
  {
    slug: 'weekly-digest', cat: 'demo', title: 'Weekly Business Digest',
    summary: 'Turns a week of leads, calls, quotes and reviews into one short Monday report: what came in, how fast you replied, and what needs attention.',
    flow: ['Events', 'Count', 'Check', 'Send'], stack: ['n8n', 'Google Sheets', 'Python', 'Email / Telegram'],
    status: 'Live demo on this site', demo: 'digest',
    problem: 'Owners feel busy but cannot say how many leads came in, how long people waited for a reply or how much is sitting in open quotes.',
    solution: ['Leads, calls, quotes and reviews are collected from the tools the business already uses.', 'The week is counted: leads per source, median first-reply time, missed calls, quotes won and open, average rating.', 'Anything that needs a person, like slow replies or open quotes, is listed first, and the digest arrives every Monday.'],
    result: 'The demo below builds the digest from a sample week that you can edit. In production it runs on a schedule and sends to email or Telegram.',
    links: [['Demo code on GitHub', 'https://github.com/Rork96/small-business-automation-demos']],
  },
  {
    slug: 'instant-quote', cat: 'demo', title: 'Instant Quote Builder',
    summary: 'Turns a job request into an itemized estimate from your own price list, with options and tax, plus a message ready to send while the customer is still deciding.',
    flow: ['Job', 'Price list', 'Tax', 'Message'], stack: ['n8n', 'Google Sheets', 'Claude API', 'Twilio SMS'],
    status: 'Live demo on this site', demo: 'quote',
    problem: 'Trades and home services lose jobs because the estimate arrives a day or two later. By then the customer has booked whoever answered first.',
    solution: ['The job is read from the enquiry and matched to the business’s own price list, kept in a sheet the owner can edit.', 'Options like after-hours work or travel are added as separate lines, and the tax the owner picks is applied.', 'A short message with the total and how long the price holds is drafted for the owner to send with one tap.'],
    result: 'The demo below builds estimates from a sample price list in your browser. It pairs with the follow-up sequence, which checks in if the customer goes quiet.',
    links: [['Demo code on GitHub', 'https://github.com/Rork96/small-business-automation-demos']],
  },
  {
    slug: 'call-notes', cat: 'demo', title: 'Call Notes to Follow-Up',
    summary: 'Reads a sales or client call transcript, pulls out what was agreed, who does what by when and the open questions, then drafts the recap email.',
    flow: ['Transcript', 'Decisions', 'Actions', 'Recap'], stack: ['n8n', 'Claude API', 'Whisper / call recorder', 'CRM API'],
    status: 'Live demo on this site', demo: 'notes',
    problem: 'After a call everyone remembers it differently. Notes are half written, the recap email goes out a day late, and the promise to send a price list by Friday is forgotten.',
    solution: ['The call is recorded and transcribed by the tool the business already uses.', 'Decisions, action items with an owner and a date, and open questions are pulled out of the transcript.', 'A recap email is drafted for a person to check and send, and the action items land in the CRM with their dates.'],
    result: 'The demo below works on a sample transcript, or on your own text written as “Name: words”. Rules stand in for the LLM so it runs with zero API keys.',
    links: [['Demo code on GitHub', 'https://github.com/Rork96/small-business-automation-demos']],
  },
  {
    slug: 'weekly-task-automator', cat: 'auto', title: 'Weekly Task Automator',
    summary: 'Collects weekly tasks from several Google Sheets tabs and sends each manager a personalised HTML email with their list. Built for a real Tim Hortons restaurant.',
    flow: ['Sheets tabs', 'Apps Script', 'Group', 'Email'], stack: ['Google Apps Script', 'Google Sheets', 'Gmail'],
    status: 'Used in real operations', metric: ['3–6 h', 'of manual work saved each week'],
    problem: 'Weekly tasks for managers lived across several spreadsheet tabs. Someone had to compile and send each person their list by hand every week.',
    solution: ['A Google Apps Script reads the task tabs and groups tasks by manager.', 'Each manager gets a personalised HTML email with only their tasks.', 'Runs on a schedule, so the list arrives without anyone compiling it.'],
    result: 'In use in day-to-day restaurant operations, saving an estimated 3 to 6 hours a week of manual compiling.',
    links: [['Code on GitHub', 'https://github.com/Rork96/Tim-Hortons-Weekly-Task-Automator']],
  },
  {
    slug: 'telegram-to-notion', cat: 'auto', title: 'Telegram to Notion Tasks',
    summary: 'Selected work chats of a marketing agency in Ukraine become tasks routed to each employee’s Notion board, with live status.',
    flow: ['Telegram', 'n8n', 'Supabase', 'Notion'], stack: ['Telegram Bot API', 'n8n', 'Supabase', 'Notion API'],
    status: 'Client project, in progress',
    problem: 'Requests were scattered across several Telegram chats. Tasks got lost and the manager had no single view of who was doing what.',
    solution: ['A bot in the selected chats receives messages through Bot API webhooks.', 'n8n turns messages into structured tasks and assigns an owner.', 'Supabase is the source of truth; the team’s existing Notion board shows live status.'],
    result: 'An earlier prototype that read chats through a user account was blocked by Telegram. The rebuild runs on the official Bot API only.',
  },
  {
    slug: 'lead-intake-pipeline', cat: 'auto', title: 'Lead Intake Pipeline',
    summary: 'A web form that writes every lead to Google Sheets and alerts the owner in Telegram and by email.',
    flow: ['Form', 'Sheets', 'Telegram', 'Email'], stack: ['n8n', 'Google Sheets', 'Telegram Bot API', 'Email'],
    status: 'Open source on GitHub',
    problem: 'Leads from the website form sat in an inbox nobody checked during the day.',
    solution: ['The form posts to an n8n webhook.', 'n8n appends the lead to Google Sheets.', 'The owner gets a Telegram alert and an email summary at the same moment.'],
    result: 'A reusable starting point for every lead-handling build.',
    links: [['Workflow on GitHub', 'https://github.com/Rork96/n8n-lead-intake-workflow']],
    meta: 'An n8n workflow that writes every web form lead to Google Sheets and alerts the owner in Telegram and by email within seconds. Open source on GitHub.',
  },
  {
    slug: 'jobifai', cat: 'product', title: 'JobifAI',
    summary: 'An AI resume optimizer. Results stream in live over server-sent events; payments run through Stripe.',
    flow: ['Resume', 'Gemini', 'SSE', 'Stripe'], stack: ['FastAPI', 'Gemini', 'Supabase', 'Stripe', 'SSE', 'Docker ARM64'],
    status: 'Shipped',
    problem: 'Job seekers rewrite the same resume for every posting.',
    solution: ['FastAPI backend calls Gemini to tailor a resume to a job description.', 'Output streams to the browser as it is generated, over server-sent events.', 'Supabase for accounts and data, Stripe for payments, Docker on ARM64.'],
    result: 'A complete SaaS loop: sign-up, AI generation, payment.',
    links: [['Code on GitHub', 'https://github.com/Rork96/JobifAI']],
    meta: 'JobifAI is an AI resume optimizer built with FastAPI, Gemini and Supabase. Results stream in live over server-sent events, and payments run through Stripe.',
  },
  {
    slug: 'career-copilot', cat: 'product', title: 'Career Copilot',
    summary: 'A Telegram Mini App that parses a PDF resume and writes tailored resumes, cover letters and interview prep with Gemini.',
    flow: ['PDF', 'Parser', 'Gemini', 'Mini App'], stack: ['FastAPI', 'React', 'Gemini', 'Telegram Mini Apps', 'Docker Compose'],
    status: 'Shipped, self-hosted on Pi 5',
    problem: 'Applying for jobs means a new cover letter and prep notes for every role.',
    solution: ['A PDF parser pulls the candidate’s experience out of their resume.', 'Gemini writes a tailored resume, cover letter and interview prep.', 'Everything runs inside Telegram as a Mini App, self-hosted with Docker Compose.'],
    result: 'Runs on a Raspberry Pi 5 in the homelab.',
    links: [['Code on GitHub', 'https://github.com/Rork96/career-copilot']],
    meta: 'Career Copilot: a Telegram Mini App that parses a PDF resume and writes tailored resumes, cover letters and interview prep with Gemini. Self-hosted on a Pi 5.',
  },
  {
    slug: 'fitness-mini-app', cat: 'product', title: 'Fitness Mini App',
    summary: 'A 21-day fitness program inside Telegram: workout logging, rest timer, calorie onboarding. Its successor, BeetFit, is in development.',
    flow: ['Telegram', 'Next.js', 'API', 'Store'], stack: ['Next.js 15', 'TypeScript', 'Tailwind'],
    status: 'Shipped. BeetFit in development',
    problem: 'Fitness apps ask people to install yet another app.',
    solution: ['Built as a Telegram Mini App, so it opens inside a chat.', 'Workout logging, a rest timer and calorie onboarding for a 21-day course.', 'Next.js 15 and TypeScript, deployed on Vercel.'],
    result: 'Live and usable; the web version of the course is public.',
    links: [['Open the course', 'https://fitness-miniapp-mu.vercel.app/course'], ['Code on GitHub', 'https://github.com/Rork96/fitness-miniapp']],
  },
  {
    slug: 'google-trends-analysis', cat: 'data', title: 'Google Trends Snapshot Analysis',
    summary: 'Separates short-term search spikes from stable long-term demand in Canada, using public Google Trends data.',
    flow: ['Trends', 'Snapshot', 'Compare', 'Insight'], stack: ['Python', 'Google Trends data'],
    status: 'Open source on GitHub',
    problem: 'A trending topic is not the same as lasting demand, and businesses often chase the wrong one.',
    solution: ['Snapshots of Google Trends data for Canada.', 'Short-term spikes are compared with long-term search interest.', 'The output shows which topics are hype and which are steady.'],
    result: 'A method to check demand before building content or a product around it.',
    links: [['Code on GitHub', 'https://github.com/Rork96/google-trends-snapshot-analysis']],
    meta: 'A Python analysis of public Google Trends data that separates short search spikes from stable long-term demand in Canada. Open source, method on GitHub.',
  },
  {
    slug: 'pi5-homelab', cat: 'infra', title: 'Pi 5 Homelab',
    summary: 'A self-hosted ARM64 server for experiments: containers, a private network, public tunnels and monitoring.',
    flow: ['Tunnel', 'Docker', 'Services', 'Grafana'], stack: ['Docker Compose', 'Tailscale', 'Cloudflare Tunnel', 'Grafana', 'Portainer', 'Supabase', 'n8n'],
    status: 'Running. For experiments, not client workloads',
    problem: 'Testing automations and AI apps on paid cloud servers gets expensive fast.',
    solution: ['A Raspberry Pi 5 runs everything in Docker Compose.', 'Tailscale for private access, Cloudflare Tunnel for public endpoints.', 'Grafana and Portainer for monitoring and management.'],
    result: 'Hosts Career Copilot and the n8n test environment.',
    links: [['Setup on GitHub', 'https://github.com/Rork96/secure-ai-homelab-pi5']],
    meta: 'A self-hosted Raspberry Pi 5 server for AI experiments: Docker containers, a Tailscale private network, Cloudflare tunnels and Grafana monitoring.',
  },
];

export const PROCESS: [string, string, string][] = [
  ['01', 'Map', 'A free 20–30 minute review of the process you want gone. If AI is the wrong tool for it, I say so.'],
  ['02', 'Build on a copy', 'I build against sample data in mock mode first. Nothing touches your real accounts until it works.'],
  ['03', 'Launch', 'We switch it on with your accounts and watch the first real runs together.'],
  ['04', 'Support', 'Optional monthly support: fixes, changes and new steps as your business moves.'],
];

export const PRINCIPLES: [string, string][] = [
  ['No AI for the sake of AI.', 'Some problems need a spreadsheet formula. You get the simplest thing that works.'],
  ['Mock mode first.', 'Every external call has a fake twin, so the whole workflow runs and gets tested with zero keys. The demos on this site work the same way.'],
  ['Only real numbers.', 'If it was not measured, it is not on this site. No invented stats, no borrowed logos.'],
];

export const STACK: [string, string[]][] = [
  ['Automation', ['n8n', 'Telegram Bot API', 'Google Sheets', 'Apps Script', 'Notion']],
  ['AI', ['Claude API', 'Gemini', 'Retrieval / RAG']],
  ['Backend', ['Python', 'FastAPI', 'Supabase', 'Stripe']],
  ['Frontend', ['TypeScript', 'React', 'Next.js', 'Astro', 'Tailwind']],
  ['Infra', ['Docker', 'Cloudflare', 'Vercel', 'Tailscale', 'Grafana']],
];

export const FAQ: [string, string][] = [
  ['What kind of tasks can you automate?', 'Anything repetitive that follows rules: moving data between apps, sorting incoming requests, creating tasks from chats or emails, filling reports, sending reminders. If a person does it the same way every day, it is a good candidate.'],
  ['How much does it cost?', 'It depends on the scope. The first process review is free. After it you get a fixed quote for the first working version, so you know the price before work starts.'],
  ['How long does a first version take?', 'Small automations ship as a working first version fast, so you can test them on real data. Bigger systems are split into small steps, each one usable on its own.'],
  ['Who owns the code and the accounts?', 'You do. Automations run in your own accounts (n8n, Supabase, Notion, Telegram and so on), and you get the code and documentation.'],
  ['Which languages do you work in?', 'English, Ukrainian, Polish and Russian.'],
];

export const LANGUAGES = ['English', 'Ukrainian', 'Polish', 'Russian'];

// Typical processes by industry. These describe what gets automated, not past clients;
// `case` links to a real build where one exists.
export const INDUSTRIES: { en: [string, string[]]; uk: [string, string[]]; case?: string }[] = [
  { en: ['Clinics & dental', ['Appointment reminders', 'Answer bot for prices, hours, insurance', 'Intake forms into your records']],
    uk: ['Клініки та стоматології', ['Нагадування про записи', 'Бот про ціни, години, страховку', 'Анкети пацієнтів у ваші записи']], case: 'docs-answer-bot' },
  { en: ['Trades & home services', ['Instant reply to every new lead', 'Quote follow-ups that do not slip', 'Jobs straight into the calendar']],
    uk: ['Ремонт і послуги для дому', ['Миттєва відповідь на кожну заявку', 'Нагадування по кошторисах', 'Замовлення одразу в календар']], case: 'follow-up-sequences' },
  { en: ['Restaurants & cafés', ['Weekly tasks sent to each manager', 'Supplier invoices into a sheet', 'Shift and checklist reminders']],
    uk: ['Ресторани та кафе', ['Задачі на тиждень кожному менеджеру', 'Рахунки постачальників у таблицю', 'Нагадування про зміни і чеклисти']], case: 'weekly-task-automator' },
  { en: ['Hotels & motels', ['Booking questions answered day and night', 'Calls answered when the desk is busy', 'Housekeeping tasks from one chat']],
    uk: ['Готелі та мотелі', ['Відповіді на питання про бронювання цілодобово', 'Дзвінки, коли рецепція зайнята', 'Задачі покоївкам з одного чату']], case: 'ai-phone-receptionist' },
  { en: ['Agencies & small offices', ['Work chats into owned tasks', 'Status reports that write themselves', 'Client requests routed to the right person']],
    uk: ['Агенції та невеликі офіси', ['Робочі чати в задачі з відповідальними', 'Звіти про статус без ручної роботи', 'Запити клієнтів одразу потрібній людині']], case: 'telegram-to-notion' },
  { en: ['Bookkeeping & admin', ['Receipts and invoices into clean rows', 'Totals checked before they are saved', 'Monthly folders sorted automatically']],
    uk: ['Бухгалтерія та адміністрування', ['Чеки й рахунки в чисті рядки', 'Перевірка сум перед записом', 'Щомісячні папки сортуються самі']], case: 'invoice-to-row' },
];

// Service pages (/services/<slug>). Same claims as the home page and the cases; no invented numbers.
export const SERVICE_PAGES: {
  slug: string; n: string; title: string; seoTitle: string; intro: string; meta?: string;
  signs: string[]; steps: [string, string][]; cases: string[]; faq: [string, string][];
}[] = [
  {
    slug: 'lead-qualification', n: '01', title: 'Lead intake & qualification', seoTitle: 'AI lead qualification for small service businesses',
    intro: 'Every form, email or DM becomes a scored lead in your sheet or CRM. Hot leads reach your phone in seconds with a drafted reply, warm ones go to a follow-up list, and spam never reaches you.',
    signs: ['Leads wait hours for a first reply', 'Someone copies enquiries into a sheet by hand', 'Spam and sales pitches bury real requests', 'Follow-ups depend on someone remembering'],
    steps: [['Capture', 'Your website form, inbox and chats post into one workflow.'], ['Extract', 'Name, contact, service, budget and timeline are pulled into fields.'], ['Score', 'Each lead is rated against your own rules: fit, urgency, spam.'], ['Route', 'Hot leads ping your phone with a drafted reply; the rest land in the right list.']],
    cases: ['lead-qualifier', 'follow-up-sequences', 'instant-quote'],
    faq: [['Which CRM does it work with?', 'A Google Sheet is often enough to start. If you already use a CRM with an API, leads go there instead.'], ['Does it reply to people by itself?', 'Only if you want it to. The safe default is a drafted reply that you send with one tap.']],
    meta: 'Every form, email or DM becomes a scored lead in your sheet or CRM. Hot leads reach your phone in seconds with a drafted reply, and spam never reaches you.',
  },
  {
    slug: 'documents-to-data', n: '02', title: 'Documents to data', seoTitle: 'Invoice and receipt data extraction into Google Sheets',
    intro: 'Invoices, receipts and PDFs are read by an LLM, checked against simple rules and written as clean rows. Anything that does not add up is flagged for a person before it is saved.',
    signs: ['Someone types invoice totals into a sheet every week', 'Typos in totals break the month’s numbers', 'Receipts pile up in an inbox or a folder', 'Month-end means a long evening of copying'],
    steps: [['Collect', 'Files arrive from an inbox, a shared folder or an upload form.'], ['Read', 'An LLM extracts vendor, number, dates, subtotal, tax and total.'], ['Check', 'Rules verify that the numbers add up and the dates make sense.'], ['Write', 'Clean rows are added to your sheet; failed checks go to a review list.']],
    cases: ['invoice-to-row', 'weekly-digest'],
    faq: [['Which model reads the documents?', 'A model of your choice. The workflow is built in n8n, so the model can be swapped later.'], ['What happens with a bad scan?', 'It fails a check and goes to the review list instead of being saved with wrong numbers.']],
    meta: 'Invoices, receipts and PDFs read by an LLM, checked against simple rules and saved as clean rows in Google Sheets. Totals that do not add up get flagged.',
  },
  {
    slug: 'answer-bot', n: '03', title: 'Answer bots on your own docs', seoTitle: 'AI answer bot that answers only from your own documents',
    intro: 'A website or Telegram assistant that answers from your price list, policies and FAQ, shows where each answer came from, and hands the question to you when it is not sure.',
    signs: ['The same questions arrive every day', 'Answers depend on who is on shift', 'You tried a chatbot and it made things up', 'Customers wait until morning for simple answers'],
    steps: [['Index', 'Your documents are split into short passages and indexed.'], ['Retrieve', 'Each question finds the passages that match best.'], ['Answer', 'The reply is built only from those passages and shows the source.'], ['Hand off', 'If nothing matches well enough, the question goes to a person.']],
    cases: ['docs-answer-bot', 'review-replies', 'ai-phone-receptionist'],
    faq: [['Can it invent prices or policies?', 'It is built to answer only from retrieved passages and to say so when it does not know.'], ['Where can it run?', 'On your website, in Telegram, or as a voice agent on the phone.']],
    meta: 'A website or Telegram bot that answers from your price list, policies and FAQ, shows the source of each answer, and hands the question to you when unsure.',
  },
  {
    slug: 'chat-to-tasks', n: '04', title: 'Chat to tasks & custom AI apps', seoTitle: 'Turn Telegram work chats into tasks in Notion',
    intro: 'Work chats turned into owned tasks on a board, or a full app when a workflow is not enough: API, front end, model, deployed and monitored.',
    signs: ['Requests get lost in busy chats', 'Nobody knows who owns which task', 'Status updates mean asking everyone', 'A spreadsheet has turned into an app it was never meant to be'],
    steps: [['Listen', 'A bot in selected chats receives messages through the official Bot API.'], ['Structure', 'n8n turns messages into structured tasks and assigns an owner.'], ['Store', 'Supabase keeps every task as the source of truth.'], ['Show', 'Your existing Notion board shows live status.']],
    cases: ['telegram-to-notion', 'call-notes', 'jobifai'],
    faq: [['Why the official Bot API?', 'Automating a personal account gets blocked. A bot through the official API is the stable option.'], ['Can you build a full app?', 'Yes: back end, front end, model calls, payments and deployment, as in the AI product cases.']],
  },
];
