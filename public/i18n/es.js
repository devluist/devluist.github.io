export default {
  language: { label: 'Idioma', english: 'Inglés', spanish: 'Español' },
  site: {
    documentTitle: 'Luis Tena — Ingeniero de Software Sénior', description: 'Luis Tena es un ingeniero de software sénior que crea sistemas backend, flujos de trabajo con IA y productos integrales desde 2014.',
    skip: 'Saltar al contenido', homeLabel: 'Luis Tena, inicio', navLabel: 'Navegación principal',
    nav: { experience: 'Experiencia', products: 'Productos', skills: 'Habilidades', contact: 'Contacto', cv: 'Ver CV', game: 'Juego', gameTag: '3–5 min', gameHint: 'Mi CV, pero jugable: una aventura de 3–5 min', gameHintClose: 'Cerrar sugerencia del juego', menu: 'Menú', home: 'Inicio', designs: 'Otros diseños' },
    header: { homeLabel: 'Luis Tena, inicio', navLabel: 'Navegación del portafolio', gameHint: 'Mi CV, pero jugable: una aventura de 3–5 min' },
    hero: {
      availability: '<span aria-hidden="true"></span>Disponible para oportunidades de ingeniería sénior', role: 'Ingeniero de Software Sénior', specialties: 'Backend <span>·</span> Productos <span>·</span> IA aplicada',
      summary: 'Desarrollo software desde 2014 en backend, frontend, infraestructura y producto. Hoy uso IA para ampliar lo que pueden lograr equipos pequeños, mientras asumo la arquitectura, la calidad y las decisiones de producto.',
      explore: 'Explora mi trabajo', download: 'Descargar CV', portrait: 'Retrato de Luis Tena', location: 'Venezuela', remote: 'Remoto · Horario compatible con EE. UU.', factsLabel: 'Resumen profesional',
      fact1Title: 'Desde 2014', fact1Text: 'Desarrollando software', fact2Title: 'T-shaped', fact2Text: 'Profundo en backend, amplio en producto', fact3Title: 'Visión de producto', fact3Text: 'De requisitos a lanzamiento'
    },
    career: {
      index: '01 / Perspectiva', title: 'Pensamiento de producto,<br>de principio a fin.', lead: 'Soy un ingeniero T-shaped: profundo en backend y DevOps, con capacidad para trabajar en desarrollo web y móvil, y en producto. Esa amplitud me permite mirar más allá de la implementación: por qué existe una función, cómo funciona un flujo de usuario y si la experiencia completa tiene sentido. La IA amplía ese alcance, pero el criterio técnico sigue siendo esencial.',
      backendTitle: 'Backend y arquitectura', backendText: 'Modelos de datos, API, integraciones, despliegue y los detalles operativos que hacen que un sistema sea confiable.',
      productTitle: 'Ingeniería de producto', productText: 'Convertir requisitos cambiantes en productos útiles y enfocados, y saber cuándo una idea amplia necesita un alcance más concreto.',
      aiTitle: 'IA aplicada', aiText: 'Flujos con documentos, recuperación de información, contenido e imágenes generados, y automatización del desarrollo conectados a necesidades reales.'
    },
    experience: {
      index: '02 / Experiencia', title: 'Trabajo reciente,<br>construido desde el backend.', lead: 'Roles sénior de backend con responsabilidades en arquitectura, decisiones de producto, integraciones de IA y flujos de desarrollo.', role: 'Ingeniero Backend Sénior', present: 'Oct 2025 — Actualidad', yesDate: 'Mar — Sep 2025',
      ubikoIntro: 'Desarrollo desde cero de un producto inmobiliario multiplataforma para agencias y agentes independientes que ofrecen propiedades en alquiler y venta en Venezuela.',
      ubiko1: 'Construcción de la base de datos y la arquitectura backend del nuevo producto.', ubiko2: 'Uso de Google Gemini y Vertex AI para generar descripciones de propiedades y redecorar imágenes.', ubiko3: 'Mejora de flujos de desarrollo con integraciones MCP para Linear, Slack y GitHub, y automatización local con Justfiles.',
      yesIntro: 'Desarrollo de capacidades backend para una plataforma legal basada en IA que automatiza flujos repetitivos para abogados y sus clientes.',
      yes1: 'Procesamiento y resumen de documentos legales, y generación de flujos de casos con API de OpenAI.', yes2: 'Desarrollo con Django, PostgreSQL, Pinecone y AWS en un producto con requisitos que evolucionaban rápidamente.', yes3: 'Colaboración con un equipo ágil mientras se definían la dirección del producto y sus flujos de trabajo.', stack: 'Stack principal'
    },
    products: {
      index: '03 / Productos actuales', title: 'No solo código.<br>Productos con una razón de existir.', lead: 'Trabajo independiente donde el alcance, la arquitectura y la implementación evolucionan juntos.', status: 'En desarrollo · Objetivo ene 2027', scope: 'Alcance técnico',
      vitrinappType: 'Entretenimiento de formato corto', vitrinappTagline: 'Un pivote enfocado en microdramas producidos con IA para audiencias latinoamericanas.', vitrinappText: 'Después de que la plataforma comunitaria más amplia tuviera poca tracción, reconstruí Vitrinapp como un producto más concreto: experiencias de microdramas para móvil y web sobre un backend compartido.',
      vitrinapp1: 'API con Django-Bolt, PostgreSQL/PostGIS, suscripciones y notificaciones.', vitrinapp2: 'Recodificación y streaming de video HLS adaptados a las conexiones de la región.', vitrinapp3: 'Feed de contenido corto y conjunto de funciones reducido deliberadamente según lo aprendido en la primera iteración.',
      flowType: 'Videojuego musical competitivo', flowTagline: 'Un juego de batallas de rap con oponentes humanos y de IA.', flowText: 'Desarrollo de modos jugador contra jugador y jugador contra IA, prácticas generadas, eventos semanales y progresión inspirada en RPG para una experiencia competitiva de rap.',
      flow1: 'Modelos de IA para partidas dinámicas y práctica contra un oponente de IA.', flow2: 'Infraestructura de cuentas y suscripciones compartida con Vitrinapp.', flow3: 'Una identidad para varios productos, con eventos y progresión en el mismo backend.'
    },
    earlier: {
      index: '04 / Trabajo anterior', title: 'Experiencia ganada<br>antes de la ola de IA.', lead: 'Productos creados con ingeniería práctica en desarrollo full-stack, backend, frontend, datos e infraestructura.',
      vitrinappRole: 'Ingeniería de producto · Full stack', vitrinappText: 'Creé una comunidad y marketplace otaku con funciones sociales, eventos, concursos, moderación, notificaciones y suscripciones. La plataforma evolucionó de Django REST Framework a una segunda versión con Django-Bolt; tras una tracción limitada, lo aprendido guió el pivote enfocado de Vitrinapp.',
      donRole: 'Frontend · DevOps', donText: 'Codesarrollé un panel administrativo en React y asumí la configuración de servidores Linux, despliegues, aprovisionamiento y monitoreo en DigitalOcean.',
      acceleratorRole: 'Backend · Datos', acceleratorText: 'Desarrollé un panel de administración para el equipo y apoyé un proceso ETL interno que recopilaba datos de MongoDB para reportes.',
      softourRole: 'Ingeniería backend', softourText: 'Construí funciones backend para un producto turístico que ayudaba a encontrar alojamiento, transporte y restaurantes por ubicación.',
      hireRole: 'Full stack · Producto inicial', hireText: 'Construí y mantuve un marketplace para freelancers desde 2014, llevando un producto temprano desde la implementación hasta su operación.',
      donAka: 'ahora Zupper',
      vitrinappDates: 'Sep 2024 — Mar 2025', donDates: 'Jun 2018 — Ago 2021', acceleratorDates: 'Ene 2023 — Sep 2024', softourDates: 'Sep 2017 — Mar 2018', hireDates: 'Dic 2014 — Mar 2015'
    },
    skills: {
      index: '05 / Capacidades', title: 'Habilidades técnicas,<br>organizadas según el trabajo.', backend: 'Backend', ai: 'IA aplicada', data: 'Datos e infraestructura', product: 'Producto e interfaces',
      aiText: 'API de OpenAI, Google Gemini, Vertex AI, búsqueda aumentada por recuperación (RAG), Pinecone, flujos con documentos, MCP y desarrollo asistido por IA.',
      productText: 'React, Flutter, API REST, video HLS, suscripciones, notificaciones, recopilación de requisitos y definición de UX/UI.'
    },
    contact: { index: '06 / Próximo capítulo', title: 'Dispuesto a construir<br>algo útil<span>.</span>', text: 'Estoy abierto a oportunidades como Ingeniero de Software Sénior e Ingeniero Backend Sénior, especialmente donde importen la visión de producto y una amplia responsabilidad técnica.', action: 'Iniciar una conversación' },
    footer: { role: 'Luis Tena · Ingeniero de Software Sénior', cv: 'CV accesible en HTML' }
  },
  experiments: {
    documentTitle: 'Otros diseños — Luis Tena', description: 'Experiencias alternativas de portafolio y experimentos visuales de Luis Tena.', back: '← Volver al portafolio', eyebrow: 'EL MISMO INGENIERO · OTRAS PERSPECTIVAS', title: 'Otros diseños<span>.</span>', intro: 'Experimentos de narrativa, interacción y diseño visual. El portafolio convencional y el CV siempre están a un clic.', label: 'Diseños de portafolio',
    gameType: 'HISTORIA JUGABLE · CANVAS 2D', gameTitle: 'Construye. Rompe. Aprende.', gameText: 'Una aventura narrada sobre productos, errores y aprendizajes reales.', gameAction: 'Entrar al juego ↗', gameTooltip: 'Una aventura narrada — una historia jugable de lecciones reales de ingeniería de software, no un producto', gridType: 'ESTUDIO VISUAL · SCROLL', gridTitle: 'Orden. Luego color.', gridText: 'Una cuadrícula adaptable en Canvas guiada por scroll, ritmo y degradación.', gridAction: 'Explorar la cuadrícula ↗', footer: 'Luis Tena · Ingeniero de Software Sénior', cv: 'CV accesible en HTML'
  },
  grid: {
    documentTitle: 'Estudio de cuadrícula — Laboratorio de Luis Tena', description: 'Un experimento aislado de cuadrícula controlada por scroll, creado por Luis Tena con Canvas 2D.', skip: 'Saltar la introducción visual', study: 'Estudio visual / 001', other: 'Otros diseños <span aria-hidden="true">↗</span>',
    activation: '001 / Activación', title1: 'Orden.<br>Luego<br><span>color.</span>', text1: 'Un campo negro se convierte en un sistema adaptable de celdas. El scroll controla el estado; el contenido sigue siendo HTML legible y convencional.', scroll: 'Desplázate para activar <span aria-hidden="true">↓</span>',
    rhythm: '002 / Ritmo', title2: 'Cada celda<br>mantiene su<br>propio ritmo.', text2: 'Un umbral de abajo hacia arriba, un desplazamiento horizontal y una variación determinista convierten una posición de scroll en miles de transiciones pequeñas e independientes.',
    depth: '003 / Profundidad', title3: 'Una transición<br>dentro de la<br>transición.', text3: 'Cada celda se llena desde su borde inferior. La onda mayor recorre la pantalla mientras una segunda transición ocurre dentro de cada bloque.',
    restraint: '004 / Moderación', title4: 'Un canvas.<br>Sin frameworks.<br>Fácil de quitar.', text4: 'Este experimento está aislado del portafolio para reclutadores. Usa scroll nativo, adapta su cuadrícula a la pantalla y se convierte en una composición estática cuando se prefiere movimiento reducido.', return: 'Volver al trabajo <span aria-hidden="true">↗</span>'
  },
  cv: {
    documentTitle: 'Luis Tena — CV de Ingeniero de Software Sénior', description: 'Currículum HTML accesible de Luis Tena, ingeniero de software sénior especializado en arquitectura backend, productos e IA aplicada.', actionsLabel: 'Acciones del currículum', back: '← Volver al portafolio', download: 'Descargar PDF', print: 'Imprimir', pdfPath: '/assets/Luis_Tena-Ingeniero_de_Software_Senior.pdf',
    role: 'Ingeniero de Software Sénior — Backend, Productos e IA Aplicada', location: 'Venezuela · Remoto · Horario compatible con EE. UU.', summaryTitle: 'Resumen profesional',
    summary: 'Ingeniero de Software Sénior con experiencia desde 2014 en backend, frontend, infraestructura y desarrollo de producto. Experiencia en arquitectura de bases de datos y API, flujos con IA, despliegue en la nube y desarrollo de productos desde requisitos cambiantes hasta su implementación. Ingeniero T-shaped: profundo en backend y DevOps, productivo en desarrollo web y móvil con flujos asistidos por IA. Abierto a oportunidades como Ingeniero de Software Sénior e Ingeniero Backend Sénior donde importen la responsabilidad técnica y el criterio de producto.',
    experienceTitle: 'Experiencia profesional', productsTitle: 'Productos seleccionados', earlierTitle: 'Experiencia previa en ingeniería', skillsTitle: 'Habilidades técnicas', technologies: 'Tecnologías',
    jobs: [
      { title: 'Ubiko — Ingeniero Backend Sénior', date: 'Octubre de 2025 — Actualidad', summary: 'Desarrollo desde cero de un producto inmobiliario multiplataforma para agencias y agentes independientes de Venezuela que ofrecen propiedades en alquiler y venta.', bullets: ['Construcción de la base de datos y la arquitectura backend del nuevo producto.', 'Uso de Google Gemini y Vertex AI para generar descripciones de propiedades y redecorar imágenes.', 'Mejora de flujos de desarrollo con integraciones MCP para Linear, Slack y GitHub, y automatización local con Justfiles.'], stack: 'TypeScript, NestJS, Gemini, Vertex AI, MCP.' },
      { title: 'YesLawyer — Ingeniero Backend Sénior', date: 'Marzo de 2025 — Septiembre de 2025', summary: 'Desarrollo de capacidades backend para una plataforma legal basada en IA que automatiza flujos repetitivos para abogados y clientes.', bullets: ['Procesamiento y resumen de documentos legales, y generación de flujos de casos con API de OpenAI.', 'Desarrollo con Django, PostgreSQL, Pinecone y AWS mientras los requisitos del producto evolucionaban rápidamente.', 'Colaboración con un equipo ágil durante las primeras etapas del desarrollo del producto.'], stack: 'Python, Django, PostgreSQL, Pinecone, AWS, API de OpenAI, Cursor.' }
    ],
    products: [
      { title: 'Vitrinapp — Ingeniero de Producto y Software', date: 'En desarrollo · Lanzamiento previsto para enero de 2027', summary: 'Transformé una amplia plataforma comunitaria otaku en un producto móvil y web enfocado en microdramas producidos con IA para audiencias latinoamericanas, después de que la primera iteración tuviera poca tracción.', bullets: ['Desarrollo de una API con Django-Bolt, suscripciones, notificaciones y feed de contenido corto.', 'Implementación de recodificación y streaming de video HLS para las conexiones de la región.', 'Aplicación de lo aprendido sobre marketplace, funciones sociales, moderación y operación para reducir el alcance del nuevo producto.'] },
      { title: 'FlowBreaker — Ingeniero de Producto y Software', date: 'En desarrollo · Lanzamiento previsto para enero de 2027', summary: 'Desarrollo de un juego competitivo de rap con modos jugador contra jugador y jugador contra IA, prácticas generadas, eventos semanales y progresión inspirada en RPG.', bullets: ['Uso de modelos de IA para generar partidas dinámicas y oponentes de práctica.', 'Infraestructura de cuentas y suscripciones compartida con Vitrinapp para usar una misma identidad en ambos productos.'] }
    ],
    earlier: [
      { title: 'Vitrinapp Community — Ingeniero de Producto / Full-Stack', date: 'Septiembre de 2024 — Marzo de 2025', summary: 'Creé una comunidad y marketplace otaku con funciones sociales, eventos, concursos, moderación, notificaciones y suscripciones. La plataforma evolucionó de Django REST Framework a una segunda versión con Django-Bolt. También utilicé PostgreSQL, PostGIS, Flutter y AWS.' },
      { title: 'Don Demand (ahora Zupper) — Ingeniero Frontend y DevOps', date: 'Junio de 2018 — Agosto de 2021', summary: 'Codesarrollé un panel administrativo en React y asumí la configuración de servidores Linux, despliegues, aprovisionamiento y monitoreo en DigitalOcean con Prometheus, Grafana y Sentry.' },
      { title: 'Accelerator App — Ingeniero Backend', date: 'Enero de 2023 — Septiembre de 2024', summary: 'Desarrollé un panel de administración para el equipo y apoyé un proceso ETL interno que recopilaba datos de MongoDB para reportes. Trabajé con TypeScript, NestJS, GraphQL, MongoDB y AWS.' },
      { title: 'Softour — Desarrollador Backend', date: 'Septiembre de 2017 — Marzo de 2018', summary: 'Construí funciones backend para una aplicación web turística con Node.js, Express, JavaScript y MongoDB.' },
      { title: 'Hire in Venezuela — Desarrollador Full-Stack', date: 'Diciembre de 2014 — Marzo de 2015', summary: 'Construí y mantuve un marketplace para freelancers con Python, Django, Bootstrap, PostgreSQL y OpenShift.' }
    ],
    additional: 'Experiencia adicional: desarrollo backend remoto con FastAPI en 2022.',
    skills: [
      ['Backend', 'Python, TypeScript, JavaScript, Django, Django REST Framework, FastAPI, Django-Bolt, Node.js, Express, NestJS, GraphQL.'],
      ['IA aplicada', 'API de OpenAI, Google Gemini, Vertex AI, búsqueda aumentada por recuperación (RAG), Pinecone, flujos con documentos, MCP y desarrollo asistido por IA.'],
      ['Datos e infraestructura', 'PostgreSQL, PostGIS, MySQL, MongoDB, AWS, DigitalOcean, Docker, Pulumi, Linux, Nginx, Bash y GitHub CI.'],
      ['Producto e interfaces', 'React, Flutter, API REST, video HLS, suscripciones, notificaciones, recopilación de requisitos y definición de UX/UI.'],
      ['Forma de trabajo', 'Equipos asíncronos y distribuidos globalmente; perfil T-shaped en backend, DevOps, desarrollo web y móvil; participación proactiva en discusiones de arquitectura y decisiones técnicas.']
    ]
  },
  game: {
    documentTitle: 'Construye. Rompe. Aprende. — Luis Tena', description: 'Construye. Rompe. Aprende. Una breve aventura profesional narrada a través de los productos, errores y aprendizajes del ingeniero de software Luis Tena.', homeLabel: 'Luis Tena, inicio', title: 'CONSTRUYE. ROMPE. APRENDE.', navLabel: 'Navegación del portafolio', home: 'Inicio', other: 'Otros diseños', shellLabel: 'Juego profesional Construye. Rompe. Aprende.',
    initialChapter: 'Los cuatro caminos', initialObjective: 'Encuentra tu camino', soundOff: 'Sonido apagado', soundOn: 'Sonido activado', narrationOn: 'Activar narración', narrationOff: 'Desactivar narración', narration: 'Narración', pause: 'Pausa',
    canvasLabel: 'Una aventura profesional horizontal. Usa los controles en pantalla o las flechas para moverte, Espacio para saltar y X para usar tu habilidad.', eyebrow: 'UNA PEQUEÑÍSIMA AVENTURA PROFESIONAL', heading: 'Construye.<br>Rompe. <em>Aprende.</em>', startCopy: 'Desde elegir Python hasta dirigir IA. Los productos, errores y aprendizajes del camino.', playSound: 'Jugar con narración', continueSound: 'Continuar con narración', playMuted: 'Jugar sin sonido', continueMuted: 'Continuar sin sonido', chapters: 'Elegir capítulo', controls: 'Mover <kbd>←</kbd><kbd>→</kbd> · Saltar <kbd>Espacio</kbd> · Habilidad <kbd>X</kbd>', time: 'Unos 3–4 minutos · El progreso se guarda localmente',
    pauseEyebrow: 'RESPIRA UN MOMENTO', paused: 'En pausa', resume: 'Seguir construyendo', restart: 'Reiniciar capítulo', transcript: 'Leer transcripción', motionOff: 'Movimiento reducido: no', motionOn: 'Movimiento reducido: sí', return: 'Volver al inicio',
    rotatePrompt: 'Gira tu teléfono a horizontal', rotatePromptHint: 'La aventura se juega de lado — gira el teléfono para ver la escena completa.',
    gameoverEyebrow: 'UN ERROR, NO UN FINAL', gameoverTitle: 'Prueba otro enfoque.', gameoverText: 'Todo ingeniero ha estado aquí.', retry: 'Reintentar capítulo',
    completeEyebrow: 'CONTINUARÁ', completeTitle: 'Sigo construyendo.<br>Sigo aprendiendo.', completeText: 'La IA amplía lo que un ingeniero puede lograr. El ingeniero sigue siendo responsable del problema, la calidad y las consecuencias.', viewExperience: 'Ver experiencia', download: 'Descargar CV', contact: 'Contáctame', replay: 'Repetir un capítulo',
    prologue: 'PRÓLOGO', chapter: 'CAPÍTULO', touchLabel: 'Controles táctiles del juego', left: 'Mover a la izquierda', right: 'Mover a la derecha', ability: 'Usar habilidad', jump: 'Saltar', abilityShort: 'HABILIDAD', jumpShort: 'SALTAR', below: 'Se recomiendan audífonos. Los subtítulos y la transcripción siempre están disponibles.', narrator: 'NARRADOR',
    soundHint: 'La narración está apagada — la historia tiene sonido. Toca para activarlo.', soundHintClose: 'Cerrar aviso de sonido', replayLine: 'Repetir esta línea',
    chaptersTitle: 'Elige un capítulo', closeChapters: 'Cerrar selector de capítulos', locked: 'Completa los capítulos anteriores para desbloquear', transcriptTitle: 'Transcripción de la historia', closeTranscript: 'Cerrar transcripción', transcriptIntro: 'Sigue la historia sin audio. Los mensajes aparecen a medida que avanzas por cada capítulo.',
    lives: 'Quedan {count} vidas', monster: ' · Monstruo {health}/{max}', coreProtected: 'PRODUCTO PRINCIPAL PROTEGIDO', chapterComplete: 'CAPÍTULO COMPLETADO', defeatBoss: 'DERROTA PRIMERO AL MONSTRUO DEL ALCANCE', itemsRemaining: 'AÚN {count} ELEMENTO{S} PENDIENTE{S}', finishing: 'TERMINANDO LA HISTORIA…', more: 'MÁS', boss: 'ALCANCE DESBORDADO', next: 'SIGUIENTE →', lockedGoal: 'BLOQUEADO',
    openPrompt: 'X · ENTRAR', backPrompt: 'X · VOLVER', exitLabel: '← CALLE', javaRoom: 'MI LAPTOP · 1 GB RAM', rubyRoom: 'BONITO. SOLO… BONITO.', loadingJvm: 'CARGANDO JVM…', bookLabel: 'EBOOK DE PYTHON', bookTaken: 'PYTHON · EMPIEZA EL VIAJE', door_java: 'JAVA', door_php: 'PHP', door_ruby: 'RUBY', door_python: 'PYTHON', door_servers: 'SERVIDORES', door_friday: 'VIERNES',
    scopeCount: ' · Alcance +{count}', scopeGrew: 'SÍ A {label} · EL MONSTRUO CRECIÓ', saidNo: 'NO A {label}', noLabel: 'NO', coreHead: 'NÚCLEO', autoplayBadge: '▶ MODO HISTORIA · CUALQUIER TECLA', takeover: 'TIENES EL CONTROL', watch: 'Ver la historia', watchHint: 'Reproducción automática · pulsa cualquier tecla para jugar',
    researchCount: ' · Investigación {count}/{max}', buildPrompt: 'X · CONSTRUIR ({count}/{max} investigación)', nobodyCame: 'NADIE LLEGÓ', offline: 'FUERA DE LÍNEA · HOSTING SIN PAGAR', research_need: 'LA NECESIDAD', research_reach: 'EL ALCANCE', research_gap: 'EL VACÍO',
    gapUs: 'FIVERR · SOLO EE. UU.', gapUk: 'PEOPLEPERHOUR · SOLO R. U.', gapBroad: 'FREELANCER · MUY AMPLIO', gapLatam: 'LATAM · NADA', hireName: 'HIRE IN VENEZUELA', zeroUsers: '0 USUARIOS', buildSteps: 'PYTHON · DJANGO · BOOTSTRAP|DESPLIEGUE|DOMINIO|HOSTING (PAGADO POR MÍ)|PAYPAL|LANZADO · ENE 2015', launchedBanner: 'LANZADO · ENE 2015', hostingBill: 'FACTURA DE HOSTING', noMarketing: 'SIN PRESUPUESTO DE MARKETING', offlineLabel: 'FUERA DE LÍNEA',
    carryCount: ' · Cargando {count}', pickedUp: 'RECOGISTE {label}', getsHeavier: '+ {label} · MÁS PESADO', droppedOne: 'SOLTASTE UNO', jsFatigue: 'FATIGA POR JS', passwordKept: 'CONTRASEÑA PREDETERMINADA', dropRecreate: 'ELIMINAR · RECREAR', serversRoom: 'LOS SERVIDORES QUE HEREDÉ', twoDayTest: 'DEMO DE 2 DÍAS · TRANQUILO', depositBtc: 'DEPOSITA BTC', dbLocked: 'BD BLOQUEADA', ransomNote: 'PAGA BITCOIN O PIERDES LA BD', keepPrompt: 'X · DEJARLA, SOLO SON 2 DÍAS', recreatePrompt: 'X · ELIMINAR + RECREAR', venezuelaDay: 'VENEZUELA · DÍA', spainNight: 'ESPAÑA · NOCHE', fridayEvening: 'VIERNES POR LA TARDE', myLaptop: 'MI LAPTOP', serverA: 'SERVIDOR A', serverB: 'SERVIDOR B', accessOk: 'ACCESO ✓', ipPending: 'IP PENDIENTE', pageLive: 'PÁGINA ACTIVA', relayPrompt: 'X · ENVIAR POR EL SERVIDOR A',
    lessonRansom: 'La contraseña predeterminada fue atacada y te recuperaste bien. Nunca trates los valores por defecto como inofensivos.', lessonReact: 'Cargaste React, la misma apuesta de Luis.', lessonOther: 'Luis apostó por React, la opción generalista más segura en ese momento.',
    asyncCount: ' · Llegaron {count}/{max}', task_query: 'CONSULTA BD', task_file: 'LEER ARCHIVO', task_email: 'ENVIAR CORREO', blockedWaiting: 'BLOQUEADO · ESPERANDO', waiting: 'ESPERANDO…', callback: 'CALLBACK', eventLoop: 'EVENT LOOP', firePrompt: 'X · LANZAR Y SEGUIR', gapPrompt: 'CONSTRUYE EL PUENTE PRIMERO', gapLabel: 'PUENTE DE MIDDLEWARE {count}/{max}', plankPrompt: 'X · AÑADIR {label}', mongoLabel: 'MONGODB · MISMO ESTANTE, DISTINTAS FORMAS', doc_stay: 'ALOJAMIENTO', doc_ride: 'TRANSPORTE', doc_eat: 'RESTAURANTE',
    lessonBlocked: 'Esperaste {count} tarea{S} bloqueante{S} antes del event loop. Luis también esperó, hasta que dejó de hacerlo.', lessonNeverBlocked: 'Nunca te bloquearon. A Luis sí, varias veces, antes de entender el diseño.',
    lessonResearchFirst: 'Investigaste primero y luego construiste.', lessonBuiltFirst: 'Construiste primero y luego investigaste. Investigar sale más barato que reconstruir.',
    notesCount: ' · Transferencia {count}/{max}', noAnswer: 'SIN RESPUESTA · ESTÁN DORMIDOS', sentVague: 'ENVIADO · NOTA VAGA', sentClear: 'ENVIADO · NOTA CLARA', bridgeDone: 'PUENTE LISTO · AMANECIÓ ALLÁ', dayLost: 'UN DÍA PERDIDO · TENÍAN DUDAS', asyncGapPrompt: 'ENVÍA UNA TRANSFERENCIA PRIMERO', asyncGapLabel: 'EL PUENTE NECESITA UNA TRANSFERENCIA', needNotes: 'PIEZAS DE LA NOTA {count}/{max} · BUSCA EL RESTO', readyToSend: 'NOTA COMPLETA · ENVÍALA', slackLabel: 'SLACK', seenNoReply: 'VISTO · SIN RESPUESTA ×{count}', pingPrompt: 'X · ESCRÍBELES YA', sendPrompt: 'X · ENVIAR ({count}/{max} piezas)', sendLabel: 'ENVIAR', terminalScreen: 'TRANSFERENCIA {count}/{max}', replyVague: '¿QUÉ QUIERES DECIR?', replyClear: 'LISTO', yourClock: 'TU RELOJ', hoursLater: 'MIENTRAS DUERMES…', note_what: 'QUÉ', note_what_head: 'LA TAREA', note_why: 'POR QUÉ', note_why_head: 'EL OBJETIVO', note_done: 'LISTO CUANDO', note_done_head: 'LA PRUEBA', zone_india: 'INDIA', zone_egypt: 'EGIPTO', zone_europe: 'E. EUROPA', zone_uruguay: 'URUGUAY', zone_nigeria: 'NIGERIA', dailyTitle: 'DAILY · 20–40 MIN', dailyNote: 'LO EN VIVO ES PARA DESVÍOS Y BLOQUEOS',
    lessonVague: 'Enviaste {count} nota{S} vaga{S}. Cada una le costó un día al equipo. El contexto va en la nota.', lessonClearFirst: 'Tu primera nota fue clara, así que el puente se construyó mientras el equipo dormía.',
    aiCount: ' · {count}/{max}', ctx_goal: 'OBJETIVO', ctx_constraints: 'LÍMITES', ctx_examples: 'EJEMPLOS', aiContextHead: 'CONTEXTO', aiRules: 'REGLAS + GATES', aiRulesIn: 'TESTS · CI',
    aiGenerate: 'X · GENERAR', aiReview: 'X · REVISAR', aiRegen: 'X · REGENERAR {count}', aiCommit: 'X · COMMIT', aiConfident: 'LISTO · CONFÍA', aiGenerated: 'GENERADO · RÁPIDO', aiCrumbled: 'SE DESMORONÓ · SE VEÍA BIEN', aiReviewing: 'REVISANDO…', aiReviewedBad: 'REVISADO · {count} MALAS', aiReviewedOk: 'REVISADO · TODO SÓLIDO', aiRegenerated: 'REGENERADO · TODO SÓLIDO', aiRegenStill: 'REGENERADO · {count} SIGUEN MALAS', aiGateCaught: 'EL GATE ATRAPÓ {count}', aiCommitted: 'COMMIT · TRAS REVISAR', aiCommittedLabel: 'COMMIT HECHO', aiNoCommit: 'POR AHORA · YO HAGO COMMIT, TRAS REVISAR',
    aiBase: 'BASE', aiNeedCards: 'FALTA CONTEXTO · RECOGE {count} TARJETA(S)', aiStateNone: 'NADA CONSTRUIDO AÚN', aiStateFresh: 'PRIMER BORRADOR · SIN REVISAR', aiStateBad: '{count} MALAS · REGENERA', aiStateOk: 'REVISADO · LISTO PARA COMMIT', aiGapPrompt: 'GENERA UN PUENTE PRIMERO', aiBadBlock: 'REGENERA LAS TABLAS MALAS', aiNeedCommit: 'REVISA Y HAZ COMMIT ANTES DE CRUZAR', aiSensitive: 'SENSIBLE · REVISA', aiGateOk: 'GATE ✓', aiZoneA: 'YESLAWYER · UN REPO ENORME', aiZoneB: 'UBIKO · DESDE CERO',
    aiRagTitle: 'YESLAWYER · BUSCAR + RESPONDER EN DOCS LEGALES', aiRagDocs: 'DOCS LEGALES', aiRagIndex: 'BÚSQUEDA', aiRagAnswer: 'PREGUNTA → RESPUESTA', aiUbikoTitle: 'UBIKO · TEXTO DE ANUNCIO + REDECORADO', aiModels: 'VERTEX AI · EL MODELO ADECUADO POR TAREA', aiChipHouse: 'CASA', aiChipBath: '3 BAÑOS', aiChipBed: '2 HAB.', aiListingTitle: 'CASA LUMINOSA 2 HAB.', aiStyle_empty: 'HABITACIÓN VACÍA', aiStyle_luxury: 'LUJO', aiStyle_simple: 'SIMPLE', aiStyle_modern: 'MODERNO',
    lessonAiFell: 'Confiaste en un primer borrador y caíste {count} {T}. A Luis le pasó al principio. Revisa antes de confiar.', lessonAiReviewed: 'Revisaste el borrador antes de confiar en él. La IA ayuda con la implementación; tú sigues siendo responsable del problema y del resultado.',
    lessonEyebrow: 'LECCIÓN', lessonContinue: 'Continuar', lessonFeatures: 'Dijiste sí a {count} función{S} extra. Cada una hizo crecer al monstruo.', lessonClean: 'Dijiste no a cada distracción y protegiste lo esencial.', lessonDemo: 'Mira la demo: cada regalo es una función, y cada sí alimenta al monstruo del alcance. La lección es decir que no.',
    scopeReadPrompt: 'LEE EL REGALO', scopeBreakHint: '{key} · ROMPE UNA CABEZA',
    levels: {
      paths: { title: 'Los cuatro caminos', short: 'Los cuatro caminos', subtitle: 'Universidad · Elegir un lenguaje', objective: 'Abre cada puerta · elige tu lenguaje', ability: 'ABRIR', signs: [], pickups: [], lesson: 'Antes de seguir a la multitud, pregunta si hay algo que encaje mejor.', lessonProof: 'Elegí Python en la universidad por su diseño, sus herramientas y su modelo de objetos, y empecé a aprenderlo en serio.' },
      hire: { title: 'Encuentra la necesidad', short: 'Hire in Venezuela', subtitle: 'Hire in Venezuela · 2014–2015', objective: 'Investiga primero (X para construir)', ability: 'CONSTRUIR', signs: [], pickups: [], lesson: 'Encuentra la necesidad, investiga el mercado y luego construye. Y planifica el marketing; construir no basta.', lessonProof: 'No existía nada igual en LATAM. Lo construí solo mientras estudiaba, se lanzó en enero de 2015 y pagué el hosting yo mismo durante unos dos años.' },
      softour: { title: 'Una arquitectura diferente', short: 'Softour', subtitle: 'Softour · Node.js y MongoDB', objective: 'Avanza · X para lanzar tareas', ability: 'ASYNC', signs: [], pickups: [], lesson: 'La arquitectura cambia tu forma de pensar, no solo lo que escribes. Puede no gustarte un lenguaje y aun así valorar su diseño.', lessonProof: 'La universidad exigió Node.js para Softour. JavaScript no me convencía, pero el event loop de un solo hilo y las piezas pequeñas de middleware cambiaron cómo construía servidores. MongoDB mantuvo flexibles los datos de turismo.' },
      production: { title: 'Errores e ingenio', short: 'Primer empleo + DevOps', subtitle: 'Primer empleo · De frontend a DevOps', objective: 'Avanza · X para soltar o actuar', ability: 'ACTUAR', signs: [], pickups: [], lesson: 'Asume el error y recupérate de forma segura. Un poco de ingenio, usado con transparencia, mantiene la entrega en marcha.', lessonProof: 'Heredé los servidores sin saber Linux, reconstruí una base de datos de demostración comprometida sin perder datos reales, y publiqué una landing page un viernes con el acceso disponible, avisando antes a la oficina.' },
      scope: { title: 'El monstruo del alcance', short: 'Startup de entregas', subtitle: 'Un empleo · Startup de entregas', objective: 'Di que no (X) · vence al alcance', ability: 'ENFOQUE', signs: [], pickups: [], featureLabels: ['RESTAURANTES', 'MERCADO', 'PAQUETES', 'TODO'], lesson: 'Cada función tiene un costo de ingeniería. Protege el ciclo principal.', lessonProof: 'En una startup de entregas a la que me uní, el producto intentaba cubrir todo tipo de entregas. Llegué tarde, tomé notas, y hoy cuestiono la amplitud antes de construirla.' },
      async: { title: 'Entre zonas horarias', short: 'AcceleratorApp', subtitle: 'AcceleratorApp · Trabajo asíncrono', objective: 'Reúne la nota · X para enviar', ability: 'ENTREGAR', signs: [], pickups: [], lesson: 'El contexto escrito y claro vale más que las respuestas inmediatas. La confianza entre zonas horarias se construye en la nota.', lessonProof: 'Mi primer equipo remoto: India, Egipto, Europa del Este, Uruguay, Nigeria. Slack movía el trabajo y una breve llamada diaria atendía desvíos y bloqueos.' },
      ai: { title: 'Dirigiendo IA', short: 'Dirigiendo IA', subtitle: 'YesLawyer, Ubiko y más allá', objective: 'Añade contexto · revisa · haz commit', ability: 'DIRIGIR', signs: [], pickups: [], lesson: 'La IA puede asumir más partes de la implementación. Mi trabajo sigue siendo decidir qué debe hacer el producto, cómo debe funcionar y si el resultado tiene sentido.', lessonProof: 'En YesLawyer construí el buscador que encuentra los fragmentos útiles dentro de documentos legales para que la IA responda con ellos, además de otras tareas de backend, y revisé cada tarea, porque la IA de entonces perdía el hilo en un repositorio enorme. En Ubiko di forma al proyecto desde cero: archivos pequeños, reglas y tests primero, el modelo adecuado para cada tarea. Por ahora hago commit yo mismo tras revisar, y estoy aprendiendo a supervisar agentes.' }
    },
    story: [
      { id: 'paths', number: '00', title: 'Los cuatro caminos', subtitle: 'Universidad · Elegir un lenguaje', cues: [
        { id: 'paths-start', on: 'start', text: 'Universidad. Cuatro lenguajes. Todos eligieron rápido. Yo miré detrás de cada puerta primero.' },
        { id: 'paths-java', on: 'door-java', text: 'Java. Sólido, pero mi laptop no podía con él. No podía comprar una mejor.' },
        { id: 'paths-php', on: 'door-php', text: 'PHP. Mis compañeros ya estaban dentro. Nadie preguntó si había algo mejor. Hasta su creador dijo que nunca pretendió ser un lenguaje de verdad.' },
        { id: 'paths-cve', on: 'php-cve', text: 'Años después: un gran CVE en PHP. Algunas empresas pausaron PHP hasta corregirlo. Solo digo.' },
        { id: 'paths-ruby', on: 'door-ruby', text: 'Ruby. Se sentía bien. No genial. Ninguna razón real para dejarlo, así que seguí explorando, por si acaso.' },
        { id: 'paths-python', on: 'door-python', text: 'Y entonces Python. Sintaxis hermosa, una filosofía coherente, pip cuando otros no tenían herramientas, y objetos sólidos desde el inicio.' },
        { id: 'paths-book', on: 'book', text: 'Lo tomé y empecé a aprender. Ahí comenzó el viaje.' }
      ] },
      { id: 'hire', number: '01', title: 'Encuentra la necesidad', subtitle: 'Hire in Venezuela · 2014–2015', cues: [
        { id: 'hire-start', on: 'start', text: '2014, Venezuela. Un reportaje dijo que el dólar se había vuelto un producto.' },
        { id: 'hire-need', on: 'need', text: 'Era una necesidad real. La gente quería ganar dólares.' },
        { id: 'hire-reach', on: 'reach', text: 'La gente estaba en línea. El producto podía llegar a ella.' },
        { id: 'hire-gap', on: 'gap', text: 'Existían sitios de microtrabajos, pero ninguno para Latinoamérica.' },
        { id: 'hire-early', on: 'early', text: 'Lo publiqué. Nadie llegó. Construye para una necesidad, no para una corazonada.' },
        { id: 'hire-launch', on: 'launch', text: 'Sin poder contratar más programadores, lo desarrollé después de clases. Mi primer proyecto completo, desde la idea hasta verlo en Google.' },
        { id: 'hire-sunset', on: 'sunset', text: 'Pero construir no bastó. Sin dinero para marketing, no pudo sostenerse.' }
      ] },
      { id: 'softour', number: '02', title: 'Una arquitectura diferente', subtitle: 'Softour · Node.js y MongoDB', cues: [
        { id: 'softour-start', on: 'start', text: 'JavaScript ya era obligatorio en el navegador. Luego la universidad exigió Node.js para Softour. Me siguió hasta el servidor.' },
        { id: 'softour-blocked', on: 'blocked', text: 'Cada petición espera su turno. Todo lo que viene detrás también espera.' },
        { id: 'softour-blocked-3', on: 'blocked-3', text: 'Tres esperas. JavaScript no me convencía. Entonces conocí el event loop.' },
        { id: 'softour-loop-near', on: 'loop-near', text: 'Un solo hilo. Nunca espera. Simplemente sigue.' },
        { id: 'softour-loop', on: 'loop', text: 'Lanzas la tarea. Sigues caminando. El callback te encuentra después. Ese diseño me gustó, aunque el lenguaje seguía sin encantarme.' },
        { id: 'softour-fire', on: 'fire', text: 'Nada espera. El resultado llega cuando está listo.' },
        { id: 'softour-gap', on: 'gap', text: 'Express sumó el middleware: piezas pequeñas, cada una con una tarea, en orden.' },
        { id: 'softour-middleware', on: 'middleware', text: 'Primero autenticar. Luego validar. Luego el manejador.' },
        { id: 'softour-bridge', on: 'bridge', text: 'Tres piezas pequeñas, y el puente aguanta.' },
        { id: 'softour-mongo', on: 'mongo', text: 'Softour cubría alojamiento, transporte y restaurantes. Cada uno con su propia forma. MongoDB permitió mantener esa flexibilidad.' }
      ] },
      { id: 'production', number: '03', title: 'Errores e ingenio', subtitle: 'Primer empleo · De frontend a DevOps', cues: [
        { id: 'production-start', on: 'start', text: 'Mi primer empleo, frontend. Cada cliente traía otro framework.' },
        { id: 'production-fatigue', on: 'fatigue', text: 'Fatiga de JavaScript. Carga lo que quieras, pero todo lo que cargas te hace más lento.' },
        { id: 'production-react', on: 'react', text: 'React. La apuesta más segura en ese momento.' },
        { id: 'production-other', on: 'other', text: 'Buena elección. Yo aposté por React. El conocimiento reutilizable gana.' },
        { id: 'production-react-eco', on: 'react-eco', text: 'Y hasta React traía su propio montón: estado, rutas, formularios, tablas.' },
        { id: 'production-react-ok', on: 'react-ok', text: 'React ganó esa guerra. Vue y Angular siguen siendo buenas herramientas.' },
        { id: 'production-react-late', on: 'react-late', text: 'Aposté por React y salió bien. Vue y Angular siguen siendo buenas herramientas.' },
        { id: 'production-servers', on: 'door-servers', text: 'Luego un compañero se fue y heredé los servidores. Nunca había usado Linux. Había cosas ya configuradas, así que empecé repitiendo lo que funcionaba y aprendí lo nuevo sobre la marcha.' },
        { id: 'production-ransom', on: 'ransom', text: 'Una contraseña predeterminada, olvidada para una demo de dos días. Un bot la encontró y pidió Bitcoin.' },
        { id: 'production-recovered', on: 'recovered', text: 'Una demo corta para vender el proyecto, sin datos reales perdidos. Recreada, lección aprendida.' },
        { id: 'production-friday', on: 'door-friday', text: 'Un viernes por la tarde. Había que publicar una landing page y el acceso al segundo servidor seguía pendiente.' },
        { id: 'production-relay', on: 'relay', text: 'El servidor B solo confiaba en IPs autorizadas, y la mía seguía pendiente. Así que pasé por el servidor A, y avisé por correo a la oficina de España mientras lo hacía. La página salió antes del lunes.' }
      ] },
      { id: 'scope', number: '04', title: 'El monstruo del alcance', subtitle: 'Un empleo · Startup de entregas', cues: [
        { id: 'scope-start', on: 'start', text: 'Mi trabajo en una startup de entregas. La app empezó simple. Hasta que alguien dijo: ¿y si entrega de todo?' },
        { id: 'scope-feature-1', on: 'feature-1', text: 'Parece un regalo. Es otra cabeza que alimentar. Pulsa X para decir que no.' },
        { id: 'scope-feature-2', on: 'feature-2', text: 'Cada una parecía razonable sola. Juntas, complejidad que nadie necesitaba.' },
        { id: 'scope-cut', on: 'feature-cut', text: 'Decir que no también es una función.' },
        { id: 'scope-boss', on: 'boss', text: 'Llegué cuando casi todo estaba decidido. Así que tomé notas.' },
        { id: 'scope-clean', on: 'boss-clean', text: 'Ciclo principal protegido. La amplitud debe justificar su costo de ingeniería.' },
        { id: 'scope-heavy', on: 'boss-heavy', text: 'Ganaste, pero más pesado. Cada sí tuvo un precio. Consejo: X destruye un regalo antes de que alimente al monstruo.' }
      ] },
      { id: 'async', number: '05', title: 'Entre zonas horarias', subtitle: 'AcceleratorApp · Trabajo asíncrono', cues: [
        { id: 'async-start', on: 'start', text: 'AcceleratorApp. Mi primer equipo remoto: India, Egipto, Europa del Este, Uruguay, Nigeria.' },
        { id: 'async-ping', on: 'ping', text: 'Medianoche allá. Nadie responde. Un mensaje de hoy se resuelve en la mañana de otra persona. Esperar no lo va a construir: escríbelo.' },
        { id: 'async-note-first', on: 'note-first', text: 'Cuál es la tarea. Por qué importa. Cómo sabemos que terminó.' },
        { id: 'async-note-more', on: 'note-more', text: 'Una pieza más, y la nota se sostiene sola.' },
        { id: 'async-notes-all', on: 'notes-all', text: 'Tarea, objetivo, prueba. Ahora alguien lejos puede empezar sin preguntarme.' },
        { id: 'async-send-vague', on: 'send-vague', text: 'Envié media nota, y me fui a dormir.' },
        { id: 'async-vague-reply', on: 'vague-reply', text: 'Despertaron con preguntas, y se perdió un día.' },
        { id: 'async-send-vague-more', on: 'send-vague-more', text: 'Otra nota vaga, y a dormir.' },
        { id: 'async-vague-reply-more', on: 'vague-reply-more', text: 'Otro día perdido. El contexto va en el mensaje.' },
        { id: 'async-send-clear', on: 'send-clear', text: 'La envié clara, y dormí.' },
        { id: 'async-morning', on: 'morning', text: 'Por la mañana, el puente estaba listo. Distintos acentos, distinta formación, distintas perspectivas, y la comunicación fue mejor.' },
        { id: 'async-daily', on: 'daily', text: 'Una llamada diaria corta atendía desvíos y bloqueos. Todo lo demás vivía por escrito. Así cruzó la confianza las zonas horarias.' }
      ] },
      { id: 'ai', number: '06', title: 'Dirigiendo IA', subtitle: 'YesLawyer, Ubiko y más allá', cues: [
        { id: 'ai-start', on: 'start', text: 'YesLawyer. Un repositorio enorme, y una IA que todavía no estaba del todo lista.' },
        { id: 'ai-gen-blind', on: 'gen-blind', text: 'Rápido, seguro de sí mismo, y no todo era real.' },
        { id: 'ai-gen-ctx', on: 'gen-ctx', text: 'Con contexto, mucho menos relleno. Nunca cero, así que igual reviso.' },
        { id: 'ai-crumble', on: 'crumble', text: 'Se veía bien hasta que confié. Al principio, la IA pedía más revisión que aceptación.' },
        { id: 'ai-crumble-more', on: 'crumble-more', text: 'Parecer correcto no es lo mismo que serlo.' },
        { id: 'ai-ctx-first', on: 'ctx-first', text: 'Un objetivo, límites, ejemplos. Primero el contexto.' },
        { id: 'ai-ctx-all', on: 'ctx-all', text: 'Aprendí cuándo pedírselo al modelo, cuándo hacerlo yo, y qué revisar.' },
        { id: 'ai-review', on: 'review', text: 'Así que revisaba cada tarea. En un repositorio enorme, los modelos perdían el hilo.' },
        { id: 'ai-commit', on: 'commit', text: 'Por ahora hago los commits yo mismo. Revisar es como aprendo en qué se equivoca la IA.' },
        { id: 'ai-rag', on: 'rag', text: 'Ahí construí el buscador que encuentra los fragmentos útiles dentro de documentos legales y deja que la IA responda con ellos, además de otras tareas de backend.' },
        { id: 'ai-ubiko', on: 'ubiko', text: 'Ubiko. Desde cero, así que elegí la arquitectura y mantuve los archivos pequeños. La IA cometió menos errores.' },
        { id: 'ai-rules', on: 'rules', text: 'Primero las reglas: tests, scripts, gates. El código nuevo no debe romper el viejo.' },
        { id: 'ai-gate', on: 'gate', text: 'Los gates atraparon lo más obvio. Una migración igual la reviso yo.' },
        { id: 'ai-listing', on: 'listing', text: 'Aquí, la IA escribe el texto del anuncio con los datos de la propiedad, y redecora fotos de habitaciones.' },
        { id: 'ai-models', on: 'models', text: 'Con Vertex AI. Elijo el mejor modelo para cada tarea, y reviso los prompts.' },
        { id: 'ai-finale', on: 'finale', text: 'Los modelos seguían mejorando. Mi trabajo era decidir qué delegar y qué revisar yo mismo.' }
      ] }
    ]
  }
}
