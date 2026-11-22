export default {
  language: { label: 'Language', english: 'English', spanish: 'Spanish' },
  site: {
    documentTitle: 'Luis Tena — Senior Software Engineer',
    description: 'Luis Tena is a Senior Software Engineer building backend systems, AI-enabled workflows, and end-to-end products since 2014.',
    skip: 'Skip to content', homeLabel: 'Luis Tena, home', navLabel: 'Main navigation',
    nav: { experience: 'Experience', products: 'Products', skills: 'Skills', contact: 'Contact', cv: 'View CV', game: 'Game', gameTag: '3–5 min', gameHint: 'My CV, but playable: a 3–5 min adventure', gameHintClose: 'Dismiss game hint', menu: 'Menu', home: 'Home', designs: 'Other designs' },
    header: { homeLabel: 'Luis Tena, home', navLabel: 'Portfolio navigation', gameHint: 'My CV, but playable: a 3–5 min adventure' },
    hero: {
      availability: '<span aria-hidden="true"></span>Open to senior engineering opportunities',
      role: 'Senior Software Engineer', specialties: 'Backend <span>·</span> Products <span>·</span> Applied AI',
      summary: 'I’ve built software since 2014 across backend, frontend, infrastructure, and product development. Today, I use AI to expand what small teams can deliver while owning the architecture, quality, and product decisions behind it.',
      explore: 'Explore my work', download: 'Download CV', portrait: 'Portrait of Luis Tena', location: 'Based in Venezuela', remote: 'Remote · US time-zone overlap', factsLabel: 'Career summary',
      fact1Title: 'Since 2014', fact1Text: 'Engineering software', fact2Title: 'T-shaped engineer', fact2Text: 'Deep in backend, broad across the product', fact3Title: 'Product minded', fact3Text: 'From requirements to release'
    },
    career: {
      index: '01 / Perspective', title: 'Product thinking,<br>end to end.',
      lead: 'I’m a T-shaped engineer: deep in backend and DevOps, with working range across web and mobile development, and product. That breadth helps me look beyond implementation: why a feature exists, how a user flow works, and whether the whole experience makes sense. AI extends that range, but engineering judgment still matters.',
      backendTitle: 'Backend & architecture', backendText: 'Data models, APIs, integrations, deployment, and the operational details that make a system dependable.',
      productTitle: 'Product engineering', productText: 'Turning evolving requirements into focused, usable products—and knowing when a broader idea needs a narrower scope.',
      aiTitle: 'Applied AI', aiText: 'Document workflows, retrieval, generated content, image workflows, and development automation connected to real product needs.'
    },
    experience: {
      index: '02 / Experience', title: 'Recent work,<br>built from the backend up.',
      lead: 'Senior backend roles with responsibilities that extend into architecture, product decisions, AI integrations, and developer workflows.',
      role: 'Senior Backend Engineer', present: 'Oct 2025 — Present', yesDate: 'Mar — Sep 2025',
      ubikoIntro: 'Building a multiplatform real-estate product from scratch for agencies and independent brokers offering properties for rent and sale in Venezuela.',
      ubiko1: 'Building the database and backend architecture for the new product.', ubiko2: 'Using Google Gemini and Vertex AI for property-description generation and image redecoration workflows.', ubiko3: 'Improving development workflows with MCP integrations across Linear, Slack, and GitHub, alongside local process automation with Justfiles.',
      yesIntro: 'Developed backend capabilities for an AI-first legal platform automating repetitive legal workflows for lawyers and their clients.',
      yes1: 'Worked on legal-document processing, summarization, and case-workflow generation with OpenAI APIs.', yes2: 'Built with Django, PostgreSQL, Pinecone, and AWS in a product with rapidly evolving requirements.', yes3: 'Contributed within an agile engineering team while the product direction and underlying workflows were being established.',
      stack: 'Core stack'
    },
    products: {
      index: '03 / Current products', title: 'Not just code.<br>Products with a reason to exist.', lead: 'Independent product work where product scope, architecture, and implementation evolve together.',
      status: 'In development · Target Jan 2027', scope: 'Technical scope',
      vitrinappType: 'Short-form entertainment', vitrinappTagline: 'A focused pivot into AI-produced microdramas for Latin American audiences.', vitrinappText: 'After the broader community product struggled to gain traction, I rebuilt Vitrinapp around a narrower product: mobile and web microdrama experiences supported by a shared backend.',
      vitrinapp1: 'Django-Bolt API, PostgreSQL/PostGIS, subscriptions, and notifications.', vitrinapp2: 'HLS video re-encoding and streaming designed for regional connection conditions.', vitrinapp3: 'Short-form content feed and a deliberately reduced feature set informed by the first iteration.',
      flowType: 'Competitive music gaming', flowTagline: 'A rap battle game with human and AI opponents.', flowText: 'Building player-vs-player and player-vs-AI modes, generated practice gameplay, weekly events, and RPG-inspired progression around a competitive rap experience.',
      flow1: 'AI models for dynamic gameplay and practice against an AI opponent.', flow2: 'Shared account and subscription infrastructure with Vitrinapp.', flow3: 'One identity across multiple products, with events and progression systems on the same backend.'
    },
    earlier: {
      index: '04 / Earlier work', title: 'Experience earned<br>before the AI wave.', lead: 'Products built through hands-on engineering across full-stack development, backend, frontend, data, and infrastructure.',
      vitrinappRole: 'Product engineering · Full stack', vitrinappText: 'Built an otaku community and marketplace with social features, events, contests, moderation, notifications, and subscriptions. The community platform evolved from Django REST Framework to a second version using Django-Bolt; after limited traction, its lessons directly informed the focused Vitrinapp pivot.',
      donRole: 'Frontend · DevOps', donText: 'Co-developed a React administration panel and owned Linux server setup, deployments, provisioning, and monitoring on DigitalOcean.',
      acceleratorRole: 'Backend · Data', acceleratorText: 'Developed a staff administration panel and supported an internal ETL process that collected MongoDB data for reporting.',
      softourRole: 'Backend engineering', softourText: 'Built backend functionality for a tourism product helping travelers find accommodation, transport, and restaurants by location.',
      hireRole: 'Full stack · Early product', hireText: 'Built and maintained a freelancer marketplace beginning in 2014, taking an early product from implementation through operation.',
      donAka: 'now Zupper',
      vitrinappDates: 'Sep 2024 — Mar 2025', donDates: 'Jun 2018 — Aug 2021', acceleratorDates: 'Jan 2023 — Sep 2024', softourDates: 'Sep 2017 — Mar 2018', hireDates: 'Dec 2014 — Mar 2015'
    },
    skills: {
      index: '05 / Capabilities', title: 'Technical skills,<br>organized around the work.', backend: 'Backend', ai: 'Applied AI', data: 'Data & infrastructure', product: 'Product & interfaces',
      aiText: 'OpenAI APIs, Google Gemini, Vertex AI, retrieval-augmented generation, Pinecone, document workflows, MCP, AI-assisted development workflows.',
      productText: 'React, Flutter, REST APIs, HLS video, subscriptions, notifications, requirements gathering, UX/UI definition.'
    },
    contact: {
      index: '06 / Next chapter', title: 'Open to building<br>something useful<span>.</span>', text: 'I’m open to Senior Software Engineer and Senior Backend Engineer opportunities, especially where product thinking and broad technical ownership matter.', action: 'Start a conversation'
    },
    footer: { role: 'Luis Tena · Senior Software Engineer', cv: 'Accessible HTML CV' }
  },
  experiments: {
    documentTitle: 'Other Designs — Luis Tena', description: 'Alternate portfolio experiences and visual experiments by Luis Tena.', back: '← Back to portfolio', eyebrow: 'SAME ENGINEER · DIFFERENT LENSES', title: 'Other designs<span>.</span>', intro: 'Experiments in storytelling, interaction, and visual design. The conventional portfolio and CV are always one click away.', label: 'Portfolio designs',
    gameType: 'PLAYABLE STORY · CANVAS 2D', gameTitle: 'Build. Break. Learn.', gameText: 'A narrated career adventure through real products, mistakes, and lessons.', gameAction: 'Enter the game ↗',
    gridType: 'VISUAL STUDY · SCROLL', gridTitle: 'Order. Then color.', gridText: 'A responsive Canvas grid shaped by scroll, rhythm, and degradation.', gridAction: 'Explore the grid ↗', footer: 'Luis Tena · Senior Software Engineer', cv: 'Accessible HTML CV'
  },
  grid: {
    documentTitle: 'Grid Study — Luis Tena Lab', description: 'An isolated scroll-driven grid experiment by Luis Tena, rendered with Canvas 2D.', skip: 'Skip the visual introduction', study: 'Visual study / 001', other: 'Other designs <span aria-hidden="true">↗</span>',
    activation: '001 / Activation', title1: 'Order.<br>Then<br><span>color.</span>', text1: 'A black field becomes a responsive system of cells. Scroll controls the state; the content remains ordinary, readable HTML.', scroll: 'Scroll to activate <span aria-hidden="true">↓</span>',
    rhythm: '002 / Rhythm', title2: 'Every cell<br>keeps its<br>own time.', text2: 'A bottom-to-top threshold, a horizontal offset, and deterministic variation turn one scroll position into thousands of small, independent transitions.',
    depth: '003 / Depth', title3: 'A transition<br>inside the<br>transition.', text3: 'Each cell fills from its own bottom edge. The larger wave moves across the viewport while a second transition happens inside every block.',
    restraint: '004 / Restraint', title4: 'One canvas.<br>No framework.<br>Easy to remove.', text4: 'This experiment is isolated from the recruiter portfolio. It uses native scrolling, scales its grid to the viewport, and becomes a static composition when reduced motion is preferred.', return: 'Return to the work <span aria-hidden="true">↗</span>'
  },
  cv: {
    documentTitle: 'Luis Tena — Senior Software Engineer CV', description: 'Accessible HTML resume for Luis Tena, Senior Software Engineer specializing in backend architecture, products, and applied AI.', actionsLabel: 'Resume actions', back: '← Back to portfolio', download: 'Download PDF', print: 'Print', pdfPath: '/assets/Luis_Tena-Senior_Software_Engineer.pdf',
    role: 'Senior Software Engineer — Backend, Products & Applied AI', location: 'Venezuela · Remote · US time-zone overlap', summaryTitle: 'Professional Summary',
    summary: 'Senior Software Engineer building software since 2014 across backend, frontend, infrastructure, and product development. Experienced in database and API architecture, AI-enabled workflows, cloud deployment, and taking products from evolving requirements through implementation. T-shaped engineer: deep in backend and DevOps, productive across web and mobile development with AI-assisted workflows. Open to Senior Software Engineer and Senior Backend Engineer opportunities where broad technical ownership and product judgment matter.',
    experienceTitle: 'Professional Experience', productsTitle: 'Selected Product Work', earlierTitle: 'Earlier Engineering Experience', skillsTitle: 'Technical Skills', technologies: 'Technologies',
    jobs: [
      { title: 'Ubiko — Senior Backend Engineer', date: 'October 2025 — Present', summary: 'Building a multiplatform real-estate product from scratch for Venezuelan agencies and independent brokers offering properties for rent and sale.', bullets: ['Building the database and backend architecture for the new product.', 'Using Google Gemini and Vertex AI for property-description generation and image redecoration workflows.', 'Improving development workflows with MCP integrations across Linear, Slack, and GitHub, plus local process automation with Justfiles.'], stack: 'TypeScript, NestJS, Gemini, Vertex AI, MCP.' },
      { title: 'YesLawyer — Senior Backend Engineer', date: 'March 2025 — September 2025', summary: 'Developed backend capabilities for an AI-first legal platform automating repetitive legal workflows for lawyers and clients.', bullets: ['Worked on legal-document processing, summarization, and case-workflow generation using OpenAI APIs.', 'Built with Django, PostgreSQL, Pinecone, and AWS while product requirements evolved rapidly.', 'Contributed within an agile engineering team during early product development.'], stack: 'Python, Django, PostgreSQL, Pinecone, AWS, OpenAI API, Cursor.' }
    ],
    products: [
      { title: 'Vitrinapp — Product & Software Engineer', date: 'In development · Target launch January 2027', summary: 'Rebuilt a broad otaku community product into a focused mobile and web platform for AI-produced microdramas aimed at Latin American audiences after the first iteration gained limited traction.', bullets: ['Developed a Django-Bolt API with subscriptions, notifications, and a short-form content feed.', 'Implemented HLS video re-encoding and streaming for regional connection conditions.', 'Used the earlier product’s marketplace, social, moderation, and operational lessons to reduce the new product’s scope.'] },
      { title: 'FlowBreaker — Product & Software Engineer', date: 'In development · Target launch January 2027', summary: 'Building a competitive rap game with player-vs-player and player-vs-AI modes, generated practice gameplay, weekly events, and RPG-inspired progression.', bullets: ['Using AI models to generate dynamic gameplay and practice opponents.', 'Sharing account and subscription infrastructure with Vitrinapp so one identity works across products.'] }
    ],
    earlier: [
      { title: 'Vitrinapp Community — Product / Full-Stack Engineer', date: 'September 2024 — March 2025', summary: 'Built an otaku community and marketplace with social features, events, contests, moderation, notifications, and subscriptions. The community platform evolved from Django REST Framework to a second version using Django-Bolt. Other technologies included PostgreSQL, PostGIS, Flutter, and AWS.' },
      { title: 'Don Demand (now Zupper) — Frontend & DevOps Engineer', date: 'June 2018 — August 2021', summary: 'Co-developed a React administration panel and owned Linux server setup, deployments, provisioning, and monitoring on DigitalOcean with Prometheus, Grafana, and Sentry.' },
      { title: 'Accelerator App — Backend Engineer', date: 'January 2023 — September 2024', summary: 'Developed a staff administration panel and supported an internal ETL process collecting MongoDB data for reports. Worked with TypeScript, NestJS, GraphQL, MongoDB, and AWS.' },
      { title: 'Softour — Backend Developer', date: 'September 2017 — March 2018', summary: 'Built backend functionality for a tourism web application using Node.js, Express, JavaScript, and MongoDB.' },
      { title: 'Hire in Venezuela — Full-Stack Developer', date: 'December 2014 — March 2015', summary: 'Built and maintained a freelancer marketplace using Python, Django, Bootstrap, PostgreSQL, and OpenShift.' }
    ],
    additional: 'Additional experience includes remote FastAPI backend development in 2022.',
    skills: [
      ['Backend', 'Python, TypeScript, JavaScript, Django, Django REST Framework, FastAPI, Django-Bolt, Node.js, Express, NestJS, GraphQL.'],
      ['Applied AI', 'OpenAI APIs, Google Gemini, Vertex AI, retrieval-augmented generation, Pinecone, document workflows, MCP, AI-assisted development workflows.'],
      ['Data & Infrastructure', 'PostgreSQL, PostGIS, MySQL, MongoDB, AWS, DigitalOcean, Docker, Pulumi, Linux, Nginx, Bash, GitHub CI.'],
      ['Product & Interfaces', 'React, Flutter, REST APIs, HLS video, subscriptions, notifications, requirements gathering, UX/UI definition.'],
      ['Working Style', 'Async-first, globally distributed teams; T-shaped across backend, DevOps, web and mobile development; proactive in architecture discussions and technical tradeoffs.']
    ]
  },
  game: {
    documentTitle: 'Build. Break. Learn. — Luis Tena', description: 'Build. Break. Learn. A short, narrated career adventure through the products, mistakes, and lessons of software engineer Luis Tena.', homeLabel: 'Luis Tena, home', title: 'BUILD. BREAK. LEARN.', navLabel: 'Portfolio navigation', home: 'Home', other: 'Other designs', shellLabel: 'Build. Break. Learn. career game',
    initialChapter: 'The four paths', initialObjective: 'Find your path', soundOff: 'Sound off', soundOn: 'Sound on', narrationOn: 'Turn narration on', narrationOff: 'Turn narration off', narration: 'Narration', pause: 'Pause',
    canvasLabel: 'A horizontal career adventure. Use the on-screen controls or arrow keys to move, Space to jump, and X to use your ability.', eyebrow: 'A VERY SMALL CAREER ADVENTURE', heading: 'Build.<br>Break. <em>Learn.</em>', startCopy: 'From choosing Python to directing AI. The products, mistakes, and lessons between.', playSound: 'Play with narration', continueSound: 'Continue with narration', playMuted: 'Play muted', continueMuted: 'Continue muted', chapters: 'Chapter select', controls: 'Move <kbd>←</kbd><kbd>→</kbd> · Jump <kbd>Space</kbd> · Ability <kbd>X</kbd>', time: 'About 3–4 minutes · Progress saves locally',
    pauseEyebrow: 'TAKE A BREATH', paused: 'Paused', resume: 'Keep building', restart: 'Restart chapter', transcript: 'Read transcript', motionOff: 'Reduced motion: off', motionOn: 'Reduced motion: on', return: 'Return home',
    rotatePrompt: 'Rotate your phone to landscape', rotatePromptHint: 'The adventure plays sideways — turn your phone to see the full scene.',
    gameoverEyebrow: 'A BUG, NOT AN ENDING', gameoverTitle: 'Try another approach.', gameoverText: 'Every engineer has been here.', retry: 'Retry chapter',
    completeEyebrow: 'TO BE CONTINUED', completeTitle: 'Still building.<br>Still learning.', completeText: 'AI expands what one engineer can deliver. The engineer still owns the problem, the quality, and the consequences.', viewExperience: 'View experience', download: 'Download CV', contact: 'Contact me', replay: 'Replay a chapter',
    prologue: 'PROLOGUE', chapter: 'CHAPTER', touchLabel: 'Touch game controls', left: 'Move left', right: 'Move right', ability: 'Use ability', jump: 'Jump', abilityShort: 'ABILITY', jumpShort: 'JUMP', below: 'Headphones recommended. Captions and a transcript are always available.', narrator: 'NARRATOR',
    soundHint: 'Narration is off — the story has sound. Tap to turn it on.', soundHintClose: 'Dismiss sound hint', replayLine: 'Replay this line',
    chaptersTitle: 'Choose a chapter', closeChapters: 'Close chapter select', locked: 'Complete earlier chapters to unlock', transcriptTitle: 'Story transcript', closeTranscript: 'Close transcript', transcriptIntro: 'Follow the story without audio. Cues appear as you move through each chapter.',
    lives: '{count} lives remaining', monster: ' · Monster {health}/{max}', coreProtected: 'CORE PRODUCT PROTECTED', chapterComplete: 'CHAPTER COMPLETE', defeatBoss: 'DEFEAT SCOPE CREEP FIRST', itemsRemaining: '{count} ITEM{S} STILL NEEDED', finishing: 'FINISHING THE STORY…', more: 'MORE', boss: 'SCOPE CREEP', next: 'NEXT →', lockedGoal: 'LOCKED',
    openPrompt: 'X · ENTER', backPrompt: 'X · GO BACK', exitLabel: '← STREET', javaRoom: 'MY LAPTOP · 1 GB RAM', rubyRoom: 'NICE. JUST… NICE.', loadingJvm: 'LOADING JVM…', bookLabel: 'PYTHON EBOOK', bookTaken: 'PYTHON · THE JOURNEY STARTS', door_java: 'JAVA', door_php: 'PHP', door_ruby: 'RUBY', door_python: 'PYTHON', door_servers: 'SERVERS', door_friday: 'FRIDAY',
    scopeCount: ' · Scope +{count}', scopeGrew: 'YES TO {label} · THE MONSTER GREW', saidNo: 'NO TO {label}', noLabel: 'NO', coreHead: 'CORE', scopeReadPrompt: 'READ THE GIFT', scopeBreakHint: '{key} · BREAK A HEAD', autoplayBadge: '▶ STORY MODE · ANY KEY', takeover: 'YOU HAVE CONTROL', watch: 'Watch the story', watchHint: 'Autoplay · press any key to take over',
    researchCount: ' · Research {count}/{max}', buildPrompt: 'X · BUILD ({count}/{max} research)', nobodyCame: 'NOBODY CAME', offline: 'OFFLINE · HOSTING UNPAID', research_need: 'THE NEED', research_reach: 'THE REACH', research_gap: 'THE GAP',
    gapUs: 'FIVERR · US ONLY', gapUk: 'PEOPLEPERHOUR · UK ONLY', gapBroad: 'FREELANCER · TOO BROAD', gapLatam: 'LATAM · NOTHING', hireName: 'HIRE IN VENEZUELA', zeroUsers: '0 USERS', buildSteps: 'PYTHON · DJANGO · BOOTSTRAP|DEPLOY|DOMAIN|HOSTING (SELF-PAID)|PAYPAL|LAUNCHED · JAN 2015', launchedBanner: 'LAUNCHED · JAN 2015', hostingBill: 'HOSTING BILL', noMarketing: 'NO MARKETING BUDGET', offlineLabel: 'OFFLINE',
    carryCount: ' · Carrying {count}', pickedUp: 'PICKED UP {label}', getsHeavier: '+ {label} · HEAVIER', droppedOne: 'DROPPED ONE', jsFatigue: 'JS FATIGUE', passwordKept: 'DEFAULT PASSWORD KEPT', dropRecreate: 'DROP · RECREATE', serversRoom: 'THE SERVERS I INHERITED', twoDayTest: '2-DAY DEMO · SURE, FINE', depositBtc: 'DEPOSIT BTC', dbLocked: 'DB LOCKED', ransomNote: 'PAY BITCOIN OR LOSE THE DB', keepPrompt: 'X · KEEP IT, IT IS ONLY 2 DAYS', recreatePrompt: 'X · DROP + RECREATE', venezuelaDay: 'VENEZUELA · DAY', spainNight: 'SPAIN · NIGHT', fridayEvening: 'FRIDAY EVENING', myLaptop: 'MY LAPTOP', serverA: 'SERVER A', serverB: 'SERVER B', accessOk: 'ACCESS ✓', ipPending: 'IP GRANT PENDING', pageLive: 'PAGE LIVE', relayPrompt: 'X · SEND VIA SERVER A',
    lessonRansom: 'The default password got hit, and you recovered cleanly. Never treat defaults as harmless.', lessonReact: 'You carried React, the same bet Luis made.', lessonOther: 'Luis bet on React, the safest mainstream choice at the time.',
    asyncCount: ' · Landed {count}/{max}', task_query: 'DB QUERY', task_file: 'FILE READ', task_email: 'SEND EMAIL', blockedWaiting: 'BLOCKED · WAITING', waiting: 'WAITING…', callback: 'CALLBACK', eventLoop: 'EVENT LOOP', firePrompt: 'X · FIRE, KEEP WALKING', gapPrompt: 'BUILD THE BRIDGE FIRST', gapLabel: 'MIDDLEWARE BRIDGE {count}/{max}', plankPrompt: 'X · ADD {label}', mongoLabel: 'MONGODB · SAME SHELF, DIFFERENT SHAPES', doc_stay: 'ACCOMMODATION', doc_ride: 'TRANSPORT', doc_eat: 'RESTAURANT',
    lessonBlocked: 'You waited on {count} blocking task{S} before the event loop. Luis waited too, then stopped.', lessonNeverBlocked: 'You never got blocked. Luis did, a few times, before the design clicked.',
    lessonResearchFirst: 'You researched first, then built.', lessonBuiltFirst: 'You built first, then researched. Research is cheaper than rebuilding.',
    notesCount: ' · Handoff {count}/{max}', noAnswer: 'NO ANSWER · THEY ARE ASLEEP', sentVague: 'SENT · VAGUE NOTE', sentClear: 'SENT · CLEAR NOTE', bridgeDone: 'BRIDGE DONE · MORNING THERE', dayLost: 'A DAY LOST · THEY HAD QUESTIONS', asyncGapPrompt: 'SEND A HANDOFF FIRST', asyncGapLabel: 'THE BRIDGE NEEDS A HANDOFF', needNotes: 'NOTE PIECES {count}/{max} · FIND THE REST', readyToSend: 'NOTE COMPLETE · SEND IT', slackLabel: 'SLACK', seenNoReply: 'SEEN · NO REPLY ×{count}', pingPrompt: 'X · PING THEM NOW', sendPrompt: 'X · SEND ({count}/{max} pieces)', sendLabel: 'SEND', terminalScreen: 'HANDOFF {count}/{max}', replyVague: 'WHAT DO YOU MEAN?', replyClear: 'DONE', yourClock: 'YOUR CLOCK', hoursLater: 'WHILE YOU SLEEP…', note_what: 'WHAT', note_what_head: 'THE TASK', note_why: 'WHY', note_why_head: 'THE GOAL', note_done: 'DONE WHEN', note_done_head: 'THE CHECK', zone_india: 'INDIA', zone_egypt: 'EGYPT', zone_europe: 'E. EUROPE', zone_uruguay: 'URUGUAY', zone_nigeria: 'NIGERIA', dailyTitle: 'DAILY CALL · 20–40 MIN', dailyNote: 'LIVE TIME IS FOR DRIFT AND STUCK WORK',
    lessonVague: 'You sent {count} vague note{S}. Each one cost the team a day. Context goes in the note.', lessonClearFirst: 'Your first note was clear, so the bridge was built while the team slept.',
    aiCount: ' · {count}/{max}', ctx_goal: 'GOAL', ctx_constraints: 'CONSTRAINTS', ctx_examples: 'EXAMPLES', aiContextHead: 'CONTEXT', aiRules: 'RULES + GATES', aiRulesIn: 'TESTS · CI',
    aiGenerate: 'X · GENERATE', aiReview: 'X · REVIEW', aiRegen: 'X · REGENERATE {count}', aiCommit: 'X · COMMIT', aiConfident: 'DONE · TRUST ME', aiGenerated: 'GENERATED · FAST', aiCrumbled: 'CRUMBLED · IT LOOKED FINE', aiReviewing: 'REVIEWING…', aiReviewedBad: 'REVIEWED · {count} BAD', aiReviewedOk: 'REVIEWED · ALL SOLID', aiRegenerated: 'REGENERATED · ALL SOLID', aiRegenStill: 'REGENERATED · {count} STILL BAD', aiGateCaught: 'GATE CAUGHT {count} BAD', aiCommitted: 'COMMITTED · AFTER REVIEW', aiCommittedLabel: 'COMMITTED', aiNoCommit: 'FOR NOW · I COMMIT, AFTER REVIEW',
    aiBase: 'BASE', aiNeedCards: 'MISSING CONTEXT · COLLECT {count} CARD(S)', aiStateNone: 'NOTHING BUILT YET', aiStateFresh: 'FIRST DRAFT · UNREVIEWED', aiStateBad: '{count} BAD · REGENERATE', aiStateOk: 'REVIEWED · READY TO COMMIT', aiGapPrompt: 'GENERATE A BRIDGE FIRST', aiBadBlock: 'REGENERATE THE BAD PLANKS', aiNeedCommit: 'REVIEW AND COMMIT BEFORE CROSSING', aiSensitive: 'SENSITIVE · REVIEW', aiGateOk: 'GATE ✓', aiZoneA: 'YESLAWYER · A HUGE REPO', aiZoneB: 'UBIKO · BUILT FROM SCRATCH',
    aiRagTitle: 'YESLAWYER · RAG FOR LEGAL DOCUMENTS', aiRagDocs: 'LEGAL DOCS', aiRagIndex: 'INDEX', aiRagAnswer: 'QUESTION → ANSWER', aiUbikoTitle: 'UBIKO · LISTING TEXT + ROOM RESTYLE', aiModels: 'VERTEX AI · THE RIGHT MODEL PER TASK', aiChipHouse: 'HOUSE', aiChipBath: '3 BATH', aiChipBed: '2 BED', aiListingTitle: 'BRIGHT 2-BED HOUSE', aiStyle_empty: 'EMPTY ROOM', aiStyle_luxury: 'LUXURY', aiStyle_simple: 'SIMPLE', aiStyle_modern: 'MODERN',
    lessonAiFell: 'You trusted a first draft and fell {count} time{S}. Luis did too, early on. Review before you trust.', lessonAiReviewed: 'You reviewed the draft before trusting it. AI helps with implementation; you still own the problem and the result.',
    lessonEyebrow: 'LESSON', lessonContinue: 'Continue', lessonFeatures: 'You said yes to {count} extra feature{S}. Each one grew the monster.', lessonClean: 'You said no to every distraction and protected the core.', lessonDemo: 'Watch the demo: every gift is a feature, and every yes feeds Scope Creep. The lesson is to say no.',
    levels: {
      paths: { title: 'The four paths', short: 'The four paths', subtitle: 'College · Choosing a language', objective: 'Open each door · pick your language', ability: 'OPEN', signs: [], pickups: [], lesson: 'Before following the crowd, ask whether something fits better.', lessonProof: 'Chose Python in college for its design, tooling and object model, then started learning it properly.' },
      hire: { title: 'Find the need', short: 'Hire in Venezuela', subtitle: 'Hire in Venezuela · 2014–2015', objective: 'Research first (X to build)', ability: 'BUILD', signs: [], pickups: [], lesson: 'Find the need, research the market, then build. And plan for marketing; building alone is not enough.', lessonProof: 'Nothing like it existed in LATAM. Built solo while studying, launched January 2015, self-funded hosting for about two years.' },
      softour: { title: 'A different architecture', short: 'Softour', subtitle: 'Softour · Node.js and MongoDB', objective: 'Walk on · X to fire tasks', ability: 'ASYNC', signs: [], pickups: [], lesson: 'Architecture changes how you think, not just what you type. You can dislike a language and still value its design.', lessonProof: 'College required Node.js for Softour. I was reluctant about JavaScript, but the single-threaded event loop and small middleware pieces reshaped how I built servers. MongoDB kept the tourism data flexible.' },
      production: { title: 'Mistakes and wit', short: 'First job + DevOps', subtitle: 'First job · Frontend to DevOps', objective: 'Walk on · X to drop or act', ability: 'ACT', signs: [], pickups: [], lesson: 'Own the mistake and recover safely. A bit of wit, used openly, keeps delivery moving.', lessonProof: 'Inherited the servers with no Linux background, rebuilt a compromised demo database with no real data lost, and shipped a Friday landing page through the access available, telling the office first.' },
      scope: { title: 'The scope creep monster', short: 'Delivery startup', subtitle: 'A job · Delivery startup', objective: 'Say no (X) · beat Scope Creep', ability: 'FOCUS', signs: [], pickups: [], featureLabels: ['RESTAURANTS', 'GROCERIES', 'PACKAGES', 'EVERYTHING'], lesson: 'Every feature has an engineering cost. Protect the core loop.', lessonProof: 'At a delivery startup I joined, the product tried to serve every kind of delivery. I joined late, took notes, and now question breadth before building it.' },
      async: { title: 'Across time zones', short: 'AcceleratorApp', subtitle: 'AcceleratorApp · Async-first teamwork', objective: 'Collect the note · X to send', ability: 'HANDOFF', signs: [], pickups: [], lesson: 'Clear written context beats instant replies. Trust across time zones is built in the note.', lessonProof: 'My first remote team: India, Egypt, Eastern Europe, Uruguay, Nigeria. Slack carried the work, a short daily call caught drift and blocked work.' },
      ai: { title: 'Directing AI', short: 'Directing AI', subtitle: 'YesLawyer, Ubiko, and beyond', objective: 'Add context · review · commit', ability: 'DIRECT', signs: [], pickups: [], lesson: 'AI can take on more of the implementation. My job is still to decide what the product should do, how it should work, and whether the result makes sense.', lessonProof: 'At YesLawyer I built a RAG for legal documents, plus other backend work, and reviewed every task, because early AI lost the thread in a huge repo. At Ubiko I shaped the project from scratch: small files, rules and tests first, the right model for each task. For now I commit myself after review, and I am learning to supervise agents.' }
    },
    story: [
      { id: 'paths', number: '00', title: 'The four paths', subtitle: 'College · Choosing a language', cues: [
        { id: 'paths-start', on: 'start', text: 'College. Four languages. Everyone picked fast. I looked behind every door first.' },
        { id: 'paths-java', on: 'door-java', text: 'Java. Solid, but my laptop could not run it. I could not afford a better one.' },
        { id: 'paths-php', on: 'door-php', text: 'PHP. My classmates were already in. Nobody asked if there was something better. Even its creator said it was never meant to be a real language.' },
        { id: 'paths-cve', on: 'php-cve', text: 'Years later: a big PHP CVE. Some companies paused PHP until it was fixed. Just saying.' },
        { id: 'paths-ruby', on: 'door-ruby', text: 'Ruby. It felt okay. Not great. No real reason to leave it, so I kept exploring, just in case.' },
        { id: 'paths-python', on: 'door-python', text: 'And then Python. Beautiful syntax, a coherent philosophy, pip when others lacked tooling, and sound objects from the start.' },
        { id: 'paths-book', on: 'book', text: 'I picked it up and started learning. That was the start of the journey.' }
      ] },
      { id: 'hire', number: '01', title: 'Find the need', subtitle: 'Hire in Venezuela · 2014–2015', cues: [
        { id: 'hire-start', on: 'start', text: '2014, Venezuela. A TV report said the dollar had become a product.' },
        { id: 'hire-need', on: 'need', text: 'That was a real need. People wanted to earn dollars.' },
        { id: 'hire-reach', on: 'reach', text: 'People were online. The product could reach them.' },
        { id: 'hire-gap', on: 'gap', text: 'Microjob sites existed, but none for Latin America.' },
        { id: 'hire-early', on: 'early', text: 'Shipped it. Nobody came. Build for a need, not a hunch.' },
        { id: 'hire-launch', on: 'launch', text: 'I could not hire more programmers, so I built it after classes. My first full project, from the idea to seeing it on Google.' },
        { id: 'hire-sunset', on: 'sunset', text: 'But building was not enough. Without marketing money, it could not last.' }
      ] },
      { id: 'softour', number: '02', title: 'A different architecture', subtitle: 'Softour · Node.js and MongoDB', cues: [
        { id: 'softour-start', on: 'start', text: 'JavaScript was already mandatory in the browser. Then college required Node.js for Softour. It followed me to the server.' },
        { id: 'softour-blocked', on: 'blocked', text: 'Every request waits its turn. Everything behind it waits too.' },
        { id: 'softour-blocked-3', on: 'blocked-3', text: 'Three waits in. I was reluctant about JavaScript. Then I met the event loop.' },
        { id: 'softour-loop-near', on: 'loop-near', text: 'One thread. It never waits. It just keeps going.' },
        { id: 'softour-loop', on: 'loop', text: 'Fire the task. Keep walking. The callback finds you later. I liked that design, even if I still did not love the language.' },
        { id: 'softour-fire', on: 'fire', text: 'Nothing waits. The result lands when it is ready.' },
        { id: 'softour-gap', on: 'gap', text: 'Express added middleware: small pieces, each doing one job, in order.' },
        { id: 'softour-middleware', on: 'middleware', text: 'Auth first. Then validate. Then the handler.' },
        { id: 'softour-bridge', on: 'bridge', text: 'Three small pieces, and the bridge holds.' },
        { id: 'softour-mongo', on: 'mongo', text: 'Softour covered stays, transport, restaurants. Each had its own shape. MongoDB let me keep that flexibility.' }
      ] },
      { id: 'production', number: '03', title: 'Mistakes and wit', subtitle: 'First job · Frontend to DevOps', cues: [
        { id: 'production-start', on: 'start', text: 'My first job, frontend. Every client brought another framework.' },
        { id: 'production-fatigue', on: 'fatigue', text: 'JavaScript fatigue. Carry what you want, but everything you carry slows you down.' },
        { id: 'production-react', on: 'react', text: 'React. The safest bet back then.' },
        { id: 'production-other', on: 'other', text: 'Fair choice. I bet on React, though. Reusable knowledge wins.' },
        { id: 'production-react-eco', on: 'react-eco', text: 'And even React came with its own pile: state, routing, forms, tables.' },
        { id: 'production-react-ok', on: 'react-ok', text: 'React won that war. Vue and Angular are still fine tools.' },
        { id: 'production-react-late', on: 'react-late', text: 'I bet on React, and it paid off. Vue and Angular are still fine tools.' },
        { id: 'production-servers', on: 'door-servers', text: 'Then a colleague left and I inherited the servers. I had never used Linux. Some things were already configured, so I started by repeating what worked, and learned the new parts as I went.' },
        { id: 'production-ransom', on: 'ransom', text: 'A default password, set up for a two-day demo. A bot found it and asked for Bitcoin.' },
        { id: 'production-recovered', on: 'recovered', text: 'A short sales demo, no real data lost. Recreated, lesson learned.' },
        { id: 'production-friday', on: 'door-friday', text: 'A Friday evening. A landing page had to ship, and the second server’s access was still pending.' },
        { id: 'production-relay', on: 'relay', text: 'Server B only trusted whitelisted IPs, and mine was still pending. So I hopped through server A, and emailed the Spain office about it while I did. The page went live before Monday.' }
      ] },
      { id: 'scope', number: '04', title: 'The scope creep monster', subtitle: 'A job · Delivery startup', cues: [
        { id: 'scope-start', on: 'start', text: 'My job at a delivery startup. The app began simple. Then someone said, what if it delivered everything?' },
        { id: 'scope-feature-1', on: 'feature-1', text: 'Looks like a gift. It is another head to feed. Press X to say no.' },
        { id: 'scope-feature-2', on: 'feature-2', text: 'Each one looked reasonable alone. Together, complexity nobody needed.' },
        { id: 'scope-cut', on: 'feature-cut', text: 'Saying no is a feature too.' },
        { id: 'scope-boss', on: 'boss', text: 'I joined after most decisions were made. So I took notes.' },
        { id: 'scope-clean', on: 'boss-clean', text: 'Core loop protected. Breadth has to earn its engineering cost.' },
        { id: 'scope-heavy', on: 'boss-heavy', text: 'Won, but heavier. Every yes had a price. Tip: X destroys a gift before it feeds the monster.' }
      ] },
      { id: 'async', number: '05', title: 'Across time zones', subtitle: 'AcceleratorApp · Async-first teamwork', cues: [
        { id: 'async-start', on: 'start', text: 'AcceleratorApp. My first remote team: India, Egypt, Eastern Europe, Uruguay, Nigeria.' },
        { id: 'async-ping', on: 'ping', text: 'Midnight there. Nobody is answering. A message today gets solved in someone else’s morning. Waiting will not build this: write it down.' },
        { id: 'async-note-first', on: 'note-first', text: 'What the task is. Why it matters. How we know it is done.' },
        { id: 'async-note-more', on: 'note-more', text: 'One more piece, and the note stands on its own.' },
        { id: 'async-notes-all', on: 'notes-all', text: 'Task, goal, check. Now someone far away can start without asking me.' },
        { id: 'async-send-vague', on: 'send-vague', text: 'I sent half a note, and went to sleep.' },
        { id: 'async-vague-reply', on: 'vague-reply', text: 'They woke up with questions, and a day was gone.' },
        { id: 'async-send-vague-more', on: 'send-vague-more', text: 'Another vague note, and off to sleep.' },
        { id: 'async-vague-reply-more', on: 'vague-reply-more', text: 'Another lost day. Context goes in the message.' },
        { id: 'async-send-clear', on: 'send-clear', text: 'Sent it clear, then I slept.' },
        { id: 'async-morning', on: 'morning', text: 'By morning, the bridge was done. Different accents, different training, different perspectives, and the communication was better for it.' },
        { id: 'async-daily', on: 'daily', text: 'A short daily call caught drift and stuck work. Everything else lived in writing. That is how trust crossed time zones.' }
      ] },
      { id: 'ai', number: '06', title: 'Directing AI', subtitle: 'YesLawyer, Ubiko, and beyond', cues: [
        { id: 'ai-start', on: 'start', text: 'YesLawyer. A huge repo, and AI that was not quite there yet.' },
        { id: 'ai-gen-blind', on: 'gen-blind', text: 'Fast, confident, and not all of it real.' },
        { id: 'ai-gen-ctx', on: 'gen-ctx', text: 'With context, far less slop. Never zero, so I still review.' },
        { id: 'ai-crumble', on: 'crumble', text: 'It looked fine until I trusted it. Early on, AI needed more review than acceptance.' },
        { id: 'ai-crumble-more', on: 'crumble-more', text: 'Looking right is not the same as being right.' },
        { id: 'ai-ctx-first', on: 'ctx-first', text: 'A goal, constraints, examples. Context first.' },
        { id: 'ai-ctx-all', on: 'ctx-all', text: 'I learned when to ask the model, when to do it myself, and what to review.' },
        { id: 'ai-review', on: 'review', text: 'So I reviewed every task. In a huge repo, the models lost the thread.' },
        { id: 'ai-commit', on: 'commit', text: 'For now I still make the commits myself. Reviewing is how I learn what the AI gets wrong.' },
        { id: 'ai-rag', on: 'rag', text: 'There I built the RAG that helped lawyers understand legal documents, plus other backend work.' },
        { id: 'ai-ubiko', on: 'ubiko', text: 'Ubiko. Built from scratch, so I chose the architecture and kept files small. The AI made fewer mistakes.' },
        { id: 'ai-rules', on: 'rules', text: 'Rules first: tests, scripts, gates. New code should not break old code.' },
        { id: 'ai-gate', on: 'gate', text: 'The gates caught the easy slop. A migration still gets my own review.' },
        { id: 'ai-listing', on: 'listing', text: 'Here, AI writes listing text from a property’s details, and restyles bedroom photos.' },
        { id: 'ai-models', on: 'models', text: 'Through Vertex AI. I choose the best model for each task, and check the prompts.' },
        { id: 'ai-finale', on: 'finale', text: 'The models kept getting better. My job was deciding what to hand over, and what to check myself.' }
      ] }
    ]
  }
}
