(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Language ----------------
     One script serves all four versions of the site. The page's <html lang>
     picks the strings below; anything missing falls back to English. */
  var LANG = (root.getAttribute('lang') || 'en').slice(0, 2);
  var UI = {
    en: {
      light: 'Light', dark: 'Dark', copied: 'Email copied', allAreas: 'all areas',
      showArea: function (a) { return 'Show ' + a + ' skills'; },
      areas: 'Areas', allOfThem: 'all of them', usedIn: 'Used in', usedWith: 'Used with',
      areaSummary: function (n, s) { return n + ' skills, ' + s + ' of them shared with other areas. Select a skill for details.'; },
      selectTitle: 'Select a skill',
      defaultText: function (n, a) { return n + ' skills in ' + a + ' areas. Lines join each skill to its areas, and a dashed ring marks a skill that belongs to more than one. Python sits in the middle because every project uses it.'; }
    },
    ko: {
      light: '라이트', dark: '다크', copied: '이메일 주소를 복사했습니다', allAreas: '모든 분야',
      showArea: function (a) { return a + ' 기술 보기'; },
      areas: '분야', allOfThem: '모든 분야', usedIn: '사용한 곳', usedWith: '함께 사용',
      areaSummary: function (n, s) { return '기술 ' + n + '개, 그중 ' + s + '개는 다른 분야에도 속합니다. 기술을 선택하면 자세히 볼 수 있습니다.'; },
      selectTitle: '기술을 선택하세요',
      defaultText: function (n, a) { return a + '개 분야, ' + n + '개 기술입니다. 선은 각 기술을 해당 분야와 잇고, 점선 원은 여러 분야에 속한 기술을 표시합니다. Python은 모든 프로젝트에 쓰여 가운데에 있습니다.'; }
    },
    ru: {
      light: 'Светлая', dark: 'Тёмная', copied: 'Адрес скопирован', allAreas: 'все области',
      showArea: function (a) { return 'Показать навыки: ' + a; },
      areas: 'Области', allOfThem: 'все', usedIn: 'Где применял', usedWith: 'Вместе с',
      areaSummary: function (n, s) { return 'Навыков: ' + n + ', из них пересекаются с другими областями: ' + s + '. Выберите навык, чтобы узнать подробнее.'; },
      selectTitle: 'Выберите навык',
      defaultText: function (n, a) { return 'Навыков: ' + n + ', областей: ' + a + '. Линии связывают каждый навык с его областями, а пунктирное кольцо отмечает навык, который относится к нескольким областям. Python в центре, потому что он есть в каждом проекте.'; }
    },
    uz: {
      light: 'Yorug‘', dark: 'Qorong‘i', copied: 'Email nusxalandi', allAreas: 'barcha sohalar',
      showArea: function (a) { return a + ' ko‘nikmalarini ko‘rsatish'; },
      areas: 'Sohalar', allOfThem: 'barchasi', usedIn: 'Qayerda ishlatilgan', usedWith: 'Birga ishlatilgan',
      areaSummary: function (n, s) { return n + ' ta ko‘nikma, shundan ' + s + ' tasi boshqa sohalarga ham tegishli. Batafsil ko‘rish uchun ko‘nikmani tanlang.'; },
      selectTitle: 'Ko‘nikmani tanlang',
      defaultText: function (n, a) { return a + ' ta sohada ' + n + ' ta ko‘nikma. Chiziqlar har bir ko‘nikmani o‘z sohasiga bog‘laydi, uzuq halqa esa bir nechta sohaga tegishli ko‘nikmani bildiradi. Python o‘rtada turibdi, chunki u har bir loyihada ishlatilgan.'; }
    }
  };
  var L = UI[LANG] || UI.en;

  /* ---------------- Theme ---------------- */
  var themeBtn = $('#themeToggle');
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function labelTheme() { if (themeBtn) themeBtn.textContent = isDark() ? L.light : L.dark; }
  if (themeBtn) {
    labelTheme();
    themeBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      labelTheme();
    });
  }

  /* ---------------- Language menu: one button, four languages ---------------- */
  var langBtn = $('#langBtn'), langMenu = $('#langMenu');
  if (langBtn && langMenu) {
    var setLang = function (open) {
      langMenu.hidden = !open;
      langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    langBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setLang(langMenu.hidden);
      if (!langMenu.hidden) { var cur = $('[aria-current]', langMenu) || $('a', langMenu); if (cur) cur.focus(); }
    });
    document.addEventListener('click', function (e) { if (!langMenu.hidden && !langMenu.contains(e.target)) setLang(false); });
    document.addEventListener('keydown', function (e) {
      if (langMenu.hidden) return;
      if (e.key === 'Escape') { setLang(false); langBtn.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var items = Array.prototype.slice.call(langMenu.querySelectorAll('a'));
        var i = items.indexOf(document.activeElement);
        items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
      }
    });
  }

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- Copy email ---------------- */
  var toast = $('#toast'), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }
  var copyBtn = $('#copyEmail');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var email = copyBtn.getAttribute('data-email');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { showToast(L.copied); },
        function () { location.href = 'mailto:' + email; });
    } else { location.href = 'mailto:' + email; }
  });

  /* ---------------- Lightbox for the paper figure ---------------- */
  var fig = $('#figure'), lb = $('#lightbox');
  if (fig && lb) {
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    var open = function () { $('img', lb).src = $('img', fig).src; lb.hidden = false; };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    lb.addEventListener('click', function () { lb.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.hidden = true; });
  }

  /* ================================================================
     Skill map
     AREAS are the hubs. Each skill lists the areas it belongs to and
     the projects where it was used (keys of PROJECTS). The same data
     builds the text list under the map.
     ================================================================ */
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var PROJECTS = {
    medprune: { name: 'MedPruneVLM (ACCV 2026)', url: '#research' },
    menu:     { name: 'Campus Menu Agent', url: '#projects' },
    voice:    { name: 'Uzbek Voice Assistant', url: '#projects' },
    cvkit:    { name: 'Computer-vision experiments', url: 'https://github.com/Tursunov-Akhmadjon/Computer_Vision_learning' },
    student:  { name: 'Flask regression service', url: 'https://github.com/Tursunov-Akhmadjon/New-setup' },
    health:   { name: 'Sleep and calorie predictor', url: 'https://github.com/Tursunov-Akhmadjon/FitnessAI' },
    supml:    { name: 'Supervised ML apps', url: 'https://github.com/Tursunov-Akhmadjon/Supervised-ML' },
    dl:       { name: 'Deep learning with Keras', url: 'https://github.com/Tursunov-Akhmadjon/DeepLearning' },
    mlfund:   { name: '16 classical ML projects', url: 'https://github.com/Tursunov-Akhmadjon/ML-Learning' },
    dmai:     { name: 'DMAI Lab research', url: '#experience' }
  };
  var ALLP = Object.keys(PROJECTS);
  // Hubs, placed clockwise from the top.
  // Each area has its own colour, defined as --a-<id> on .band-skills in style.css (colour is used only in this section).
  var AREAS = [
    { id: 'vlm',    name: 'Vision-language models', color: 'var(--a-vlm)' },
    { id: 'cv',     name: 'Computer vision', color: 'var(--a-cv)' },
    { id: 'dl',     name: 'Deep learning', color: 'var(--a-dl)' },
    { id: 'ml',     name: 'Machine learning', color: 'var(--a-ml)' },
    { id: 'data',   name: 'Data engineering', color: 'var(--a-data)' },
    { id: 'mlops',  name: 'Deployment and backend', color: 'var(--a-mlops)' },
    { id: 'agents', name: 'AI agents', color: 'var(--a-agents)' },
    { id: 'llm',    name: 'LLMs and RAG', color: 'var(--a-llm)' },
    { id: 'ft',     name: 'LLM fine-tuning', color: 'var(--a-ft)' }
  ];
  var ALLA = AREAS.map(function (a) { return a.id; });
  var SKILLS = [
    ['Python', ALLA, ALLP],
    // Computer vision
    ['YOLOv8', ['cv', 'dl'], ['cvkit']], ['Object detection', ['cv'], ['cvkit', 'dmai']], ['Pose estimation', ['cv'], ['cvkit']],
    ['Object tracking', ['cv'], ['cvkit']], ['OCR (Tesseract)', ['cv'], ['cvkit']], ['MediaPipe', ['cv'], ['cvkit']],
    ['Face anonymization', ['cv'], ['cvkit']], ['OpenCV', ['cv', 'vlm'], ['cvkit', 'medprune']],
    ['SAM-Med2D', ['cv', 'vlm'], ['medprune']], ['Image classification', ['cv', 'dl'], ['cvkit', 'dl']],
    // Vision-language
    ['LLaVA-1.5', ['vlm', 'llm'], ['medprune']], ['CLIP ViT', ['vlm', 'cv'], ['medprune']], ['Token pruning', ['vlm'], ['medprune']],
    ['Hallucination eval', ['vlm', 'llm'], ['medprune']], ['Medical VQA', ['vlm'], ['medprune']], ['Benchmark design', ['vlm'], ['medprune']],
    ['VQA-RAD / SLAKE', ['vlm'], ['medprune']], ['Eval metrics', ['vlm', 'ml'], ['medprune', 'supml']],
    // LLM & RAG
    ['RAG', ['llm'], ['voice']], ['Embeddings', ['llm'], ['voice']], ['Semantic search', ['llm'], ['voice']],
    ['Chunking', ['llm', 'data'], ['voice', 'menu']], ['Prompt engineering', ['llm', 'agents'], ['menu', 'voice']],
    ['OpenAI API', ['llm', 'agents'], ['voice', 'menu']], ['Azure OpenAI', ['llm', 'agents'], ['menu']], ['Gemini', ['llm'], ['voice']],
    ['Text-to-speech', ['llm', 'dl'], ['voice']], ['Response caching', ['llm', 'mlops'], ['voice']],
    // Agents
    ['LangChain', ['agents', 'llm'], ['menu']], ['Tool calling', ['agents'], ['menu']], ['LangSmith', ['agents', 'mlops'], ['menu']],
    ['Structured outputs', ['agents', 'data'], ['menu']], ['LLM extraction', ['agents', 'data'], ['menu']], ['API integrations', ['agents', 'mlops'], ['menu']],
    // Fine-tuning
    ['QLoRA / LoRA', ['ft', 'vlm'], ['medprune']], ['PEFT', ['ft'], ['medprune']], ['4-bit quantization', ['ft'], ['medprune']],
    ['Accelerate', ['ft', 'dl'], ['medprune']], ['Distillation', ['ft'], ['medprune']], ['Custom losses', ['ft', 'dl'], ['medprune']],
    ['Checkpointing', ['ft', 'mlops'], ['medprune']],
    // Deep learning
    ['PyTorch', ['dl', 'cv', 'vlm', 'ft'], ['medprune', 'cvkit']], ['Hugging Face', ['dl', 'vlm', 'llm', 'ft'], ['medprune', 'voice']],
    ['TensorFlow / Keras', ['dl'], ['dl']], ['CNNs', ['dl', 'cv'], ['dl', 'cvkit']], ['NLP', ['dl', 'llm'], ['dl', 'menu', 'voice']],
    // Machine learning
    ['scikit-learn', ['ml'], ['student', 'health', 'supml', 'mlfund']], ['XGBoost', ['ml'], ['student', 'supml', 'mlfund']],
    ['LightGBM', ['ml'], ['mlfund']], ['CatBoost', ['ml'], ['student']], ['PyCaret AutoML', ['ml'], ['supml']], ['SHAP', ['ml'], ['supml']],
    ['imbalanced-learn', ['ml'], ['supml', 'mlfund']], ['Feature engineering', ['ml', 'data'], ['mlfund', 'student']],
    ['Hyperparameter tuning', ['ml'], ['student']], ['ML pipelines', ['ml', 'mlops'], ['student', 'health']],
    // Data
    ['pandas', ['data', 'ml'], ['menu', 'health', 'student', 'mlfund']], ['NumPy', ['data', 'ml', 'dl'], ['mlfund', 'dl', 'student']],
    ['Web scraping', ['data'], ['menu']], ['SQL', ['data'], ['menu']], ['PostgreSQL', ['data', 'mlops'], ['menu']],
    ['Supabase', ['data', 'mlops'], ['menu']], ['ETL pipelines', ['data', 'agents'], ['menu']], ['EDA', ['data', 'ml'], ['student', 'supml']],
    ['Data visualization', ['data', 'ml'], ['supml']],
    // Deployment & backend
    ['FastAPI', ['mlops', 'llm'], ['voice']], ['REST APIs', ['mlops', 'llm'], ['voice']], ['Flask', ['mlops', 'ml'], ['student']],
    ['Streamlit', ['mlops', 'ml'], ['health', 'supml']], ['Docker', ['mlops'], ['voice']], ['AWS', ['mlops'], ['student']],
    ['GitHub Actions', ['mlops', 'data'], ['menu']], ['Git & GitHub', ['mlops'], ALLP], ['uv / Dev Containers', ['mlops'], ['menu', 'medprune', 'health']],
    ['Logging', ['mlops'], ['menu', 'student']]
  ];

  /* Translations of area, project and skill names. Tool names (PyTorch, LangChain...) stay in English. */
  var NAMES = {
    ko: {
      areas: { vlm: '비전-언어 모델', cv: '컴퓨터 비전', dl: '딥러닝', ml: '머신러닝', data: '데이터 엔지니어링',
               mlops: '배포 및 백엔드', agents: 'AI 에이전트', llm: 'LLM 및 RAG', ft: 'LLM 파인튜닝' },
      projects: { menu: '캠퍼스 메뉴 에이전트', voice: '우즈베크어 음성 어시스턴트', cvkit: '컴퓨터 비전 실습',
                  student: 'Flask 회귀 서비스', health: '수면·칼로리 예측 앱', supml: '지도 학습 ML 앱',
                  dl: 'Keras 딥러닝 실습', mlfund: '고전 ML 프로젝트 16개', dmai: 'DMAI 연구실 연구' },
      skills: { 'Object detection': '객체 탐지', 'Pose estimation': '자세 추정', 'Object tracking': '객체 추적',
                'Face anonymization': '얼굴 익명화', 'Image classification': '이미지 분류', 'Token pruning': '토큰 프루닝',
                'Hallucination eval': '환각 평가', 'Medical VQA': '의료 VQA', 'Benchmark design': '벤치마크 설계',
                'Eval metrics': '평가 지표', 'Embeddings': '임베딩', 'Semantic search': '시맨틱 검색', 'Chunking': '청킹',
                'Prompt engineering': '프롬프트 엔지니어링', 'Text-to-speech': '음성 합성(TTS)', 'Response caching': '응답 캐싱',
                'Tool calling': '도구 호출', 'Structured outputs': '구조화된 출력', 'LLM extraction': 'LLM 정보 추출',
                'API integrations': 'API 연동', '4-bit quantization': '4비트 양자화', 'Distillation': '지식 증류',
                'Custom losses': '커스텀 손실 함수', 'Checkpointing': '체크포인트 관리', 'Feature engineering': '피처 엔지니어링',
                'Hyperparameter tuning': '하이퍼파라미터 튜닝', 'ML pipelines': 'ML 파이프라인', 'Web scraping': '웹 스크래핑',
                'ETL pipelines': 'ETL 파이프라인', 'Data visualization': '데이터 시각화', 'Logging': '로깅' }
    },
    ru: {
      areas: { vlm: 'Визуально-языковые модели', cv: 'Компьютерное зрение', dl: 'Глубокое обучение', ml: 'Машинное обучение',
               data: 'Инженерия данных', mlops: 'Развёртывание и бэкенд', agents: 'AI-агенты', llm: 'LLM и RAG', ft: 'Дообучение LLM' },
      projects: { menu: 'Агент меню столовых', voice: 'Голосовой ассистент на узбекском', cvkit: 'Эксперименты с компьютерным зрением',
                  student: 'Регрессионный сервис на Flask', health: 'Прогноз сна и калорий', supml: 'ML-приложения (обучение с учителем)',
                  dl: 'Глубокое обучение на Keras', mlfund: '16 проектов по классическому ML', dmai: 'Исследования в DMAI Lab' },
      skills: { 'Object detection': 'Детекция объектов', 'Pose estimation': 'Оценка позы', 'Object tracking': 'Трекинг объектов',
                'Face anonymization': 'Анонимизация лиц', 'Image classification': 'Классификация изображений', 'Token pruning': 'Прунинг токенов',
                'Hallucination eval': 'Оценка галлюцинаций', 'Medical VQA': 'Медицинский VQA', 'Benchmark design': 'Создание бенчмарка',
                'Eval metrics': 'Метрики оценки', 'Embeddings': 'Эмбеддинги', 'Semantic search': 'Семантический поиск', 'Chunking': 'Чанкинг',
                'Prompt engineering': 'Промпт-инжиниринг', 'Text-to-speech': 'Синтез речи (TTS)', 'Response caching': 'Кэширование ответов',
                'Tool calling': 'Вызов инструментов', 'Structured outputs': 'Структурированный вывод', 'LLM extraction': 'Извлечение данных LLM',
                'API integrations': 'Интеграции API', '4-bit quantization': '4-битная квантизация', 'Distillation': 'Дистилляция',
                'Custom losses': 'Свои функции потерь', 'Checkpointing': 'Чекпоинты', 'Feature engineering': 'Конструирование признаков',
                'Hyperparameter tuning': 'Подбор гиперпараметров', 'ML pipelines': 'ML-пайплайны', 'Web scraping': 'Веб-скрейпинг',
                'ETL pipelines': 'ETL-пайплайны', 'Data visualization': 'Визуализация данных', 'Logging': 'Логирование' }
    },
    uz: {
      areas: { vlm: 'Vizual-til modellari', cv: 'Kompyuter ko‘rishi', dl: 'Chuqur o‘qitish', ml: 'Mashinali o‘qitish',
               data: 'Ma’lumotlar muhandisligi', mlops: 'Joriy etish va backend', agents: 'AI agentlar', llm: 'LLM va RAG', ft: 'LLM fine-tuning' },
      projects: { menu: 'Kampus menyu agenti', voice: 'O‘zbekcha ovozli yordamchi', cvkit: 'Kompyuter ko‘rishi bo‘yicha tajribalar',
                  student: 'Flask regressiya servisi', health: 'Uyqu va kaloriya bashorati', supml: 'Nazoratli o‘qitish ilovalari',
                  dl: 'Keras bilan chuqur o‘qitish', mlfund: 'Klassik ML bo‘yicha 16 loyiha', dmai: 'DMAI laboratoriyasidagi tadqiqot' },
      skills: { 'Object detection': 'Obyektlarni aniqlash', 'Pose estimation': 'Pozani baholash', 'Object tracking': 'Obyektlarni kuzatish',
                'Face anonymization': 'Yuzlarni yashirish', 'Image classification': 'Tasvirlarni tasniflash', 'Token pruning': 'Token pruning',
                'Hallucination eval': 'Gallyutsinatsiyani baholash', 'Medical VQA': 'Tibbiy VQA', 'Benchmark design': 'Benchmark yaratish',
                'Eval metrics': 'Baholash metrikalari', 'Embeddings': 'Embeddinglar', 'Semantic search': 'Semantik qidiruv', 'Chunking': 'Matnni bo‘laklash',
                'Prompt engineering': 'Prompt muhandisligi', 'Text-to-speech': 'Nutq sintezi (TTS)', 'Response caching': 'Javoblarni keshlash',
                'Tool calling': 'Tool calling', 'Structured outputs': 'Tuzilgan javoblar', 'LLM extraction': 'LLM bilan ma’lumot ajratish',
                'API integrations': 'API integratsiyalari', '4-bit quantization': '4-bitli kvantlash', 'Distillation': 'Distillyatsiya',
                'Custom losses': 'Maxsus loss funksiyalari', 'Checkpointing': 'Checkpointlar', 'Feature engineering': 'Feature engineering',
                'Hyperparameter tuning': 'Giperparametrlarni sozlash', 'ML pipelines': 'ML pipeline’lar', 'Web scraping': 'Veb-skreping',
                'ETL pipelines': 'ETL pipeline’lar', 'Data visualization': 'Ma’lumotlarni vizuallashtirish', 'Logging': 'Loglash' }
    }
  };
  var TR = NAMES[LANG];
  if (TR) {
    AREAS.forEach(function (a) { if (TR.areas[a.id]) a.name = TR.areas[a.id]; });
    Object.keys(TR.projects).forEach(function (k) { if (PROJECTS[k]) PROJECTS[k].name = TR.projects[k]; });
    SKILLS.forEach(function (s) { if (TR.skills[s[0]]) s[0] = TR.skills[s[0]]; });
  }
  // Label width in SVG units: Hangul and other wide scripts take about twice the width of Latin letters.
  var textW = function (s, k) {
    var w = 0;
    for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) >= 0x1100 && s.charCodeAt(i) < 0xFFEF && !(s.charCodeAt(i) >= 0x2010 && s.charCodeAt(i) <= 0x206F) ? k * 1.9 : k;
    return w;
  };

  var svg = $('#skSvg'), list = $('#skList'), panel = $('#skPanel');
  // Real label widths, measured in the page's own font (falls back to the estimate above).
  var ctx2d = document.createElement('canvas').getContext('2d');
  var SANS = getComputedStyle(root).getPropertyValue('--sans') || 'sans-serif';
  var measure = function (s, weight, size, k) {
    if (!ctx2d) return textW(s, k);
    ctx2d.font = weight + ' ' + size + 'px ' + SANS;
    return Math.max(ctx2d.measureText(s).width, 1);
  };
  function buildMap() {
    var NS = 'http://www.w3.org/2000/svg', VW = 1100, VH = 960, CX = 550, CY = 480, RX = 420, RY = 355;
    var mk = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var areaById = {};

    // ---- Hub positions on an ellipse ----
    AREAS.forEach(function (a, i) {
      var ang = -Math.PI / 2 + i * 2 * Math.PI / AREAS.length;
      a.ang = ang; a.x = CX + RX * Math.cos(ang); a.y = CY + RY * Math.sin(ang);
      a.w = measure(a.name, 700, 17, 9.4) + 36; a.h = 36;
      areaById[a.id] = a;
    });

    // ---- Skill target positions ----
    var nodes = SKILLS.map(function (s, i) {
      return { name: s[0], areas: s[1], projects: s[2], idx: i, isCore: s[1].length === ALLA.length };
    });
    var singles = {};
    nodes.forEach(function (n) { if (n.areas.length === 1) (singles[n.areas[0]] = singles[n.areas[0]] || []).push(n); });
    nodes.forEach(function (n) {
      if (n.isCore) { n.tx = CX; n.ty = CY; return; }
      if (n.areas.length === 1) {
        var a = areaById[n.areas[0]], list1 = singles[a.id], k = list1.indexOf(n), m = list1.length;
        var spread = Math.min(0.42, 2.6 / m);
        var ang = a.ang + (k - (m - 1) / 2) * spread;
        var r = 100 + (k % 2) * 50;
        n.tx = a.x + r * Math.cos(ang); n.ty = a.y + r * 0.75 * Math.sin(ang);
      } else {
        var sx = 0, sy = 0;
        n.areas.forEach(function (id) { sx += areaById[id].x; sy += areaById[id].y; });
        sx /= n.areas.length; sy /= n.areas.length;
        // pull multi-area skills slightly toward the centre so they sit between their hubs
        n.tx = sx * 0.92 + CX * 0.08; n.ty = sy * 0.92 + CY * 0.08;
      }
      var j = n.idx * 2.399;
      n.tx += 14 * Math.cos(j); n.ty += 14 * Math.sin(j);
    });
    nodes.forEach(function (n) { n.x = n.tx; n.y = n.ty; n.w = (n.isCore ? measure(n.name, 700, 20, 11) : measure(n.name, 500, 17, 8.9)) + 6; });

    // ---- Relax: keep labels from overlapping each other or the hubs ----
    function box(n) {
      // the label side is fixed once (from the target position) so labels never flip mid-layout
      if (n.right === undefined) n.right = n.tx >= CX;
      var right = n.right;
      if (n.isCore) return { l: n.x - n.w / 2, r: n.x + n.w / 2, t: n.y - 12, b: n.y + 34 };
      return right ? { l: n.x - 9, r: n.x + 14 + n.w, t: n.y - 12, b: n.y + 12 } : { l: n.x - 14 - n.w, r: n.x + 9, t: n.y - 12, b: n.y + 12 };
    }
    var hubBoxes = AREAS.map(function (a) { return { l: a.x - a.w / 2 - 6, r: a.x + a.w / 2 + 6, t: a.y - 24, b: a.y + 24 }; });
    for (var it = 0; it < 800; it++) {
      var pull = it < 400 ? 0.025 : 0.0;
      nodes.forEach(function (n) { if (n.isCore) return; n.x += (n.tx - n.x) * pull; n.y += (n.ty - n.y) * pull; });
      var boxes = nodes.map(box);
      for (var p = 0; p < nodes.length; p++) {
        var A = nodes[p], ba = boxes[p];
        for (var q = p + 1; q < nodes.length; q++) {
          var B = nodes[q], bb = boxes[q];
          var ox = Math.min(ba.r, bb.r) - Math.max(ba.l, bb.l) + 4, oy = Math.min(ba.b, bb.b) - Math.max(ba.t, bb.t) + 5;
          if (ox > 0 && oy > 0) {
            var wa = A.isCore ? 0 : 1, wb = B.isCore ? 0 : 1, tot = (wa + wb) || 1;
            if (oy < ox) { var sy2 = (A.y < B.y ? -1 : 1) * oy; A.y += sy2 * wa / tot; B.y -= sy2 * wb / tot; }
            else { var sx2 = (A.x < B.x ? -1 : 1) * ox; A.x += sx2 * wa / tot; B.x -= sx2 * wb / tot; }
          }
        }
        if (!A.isCore) {
          hubBoxes.forEach(function (hb) {
            var b2 = box(A);
            var ox2 = Math.min(b2.r, hb.r) - Math.max(b2.l, hb.l), oy2 = Math.min(b2.b, hb.b) - Math.max(b2.t, hb.t);
            if (ox2 > 0 && oy2 > 0) {
              if (oy2 < ox2) A.y += (A.y < (hb.t + hb.b) / 2 ? -1 : 1) * oy2;
              else A.x += (A.x < (hb.l + hb.r) / 2 ? -1 : 1) * ox2;
            }
          });
          var b3 = box(A);
          if (b3.l < 6) A.x += 6 - b3.l; if (b3.r > VW - 6) A.x -= b3.r - (VW - 6);
          if (b3.t < 6) A.y += 6 - b3.t; if (b3.b > VH - 6) A.y -= b3.b - (VH - 6);
        }
      }
    }

    // ---- Draw ----
    mk('ellipse', { cx: CX, cy: CY, rx: RX, ry: RY, class: 'ring' }, svg);
    var gDend = mk('g', {}, svg), gCo = mk('g', {}, svg), gNodes = mk('g', {}, svg), gHubs = mk('g', {}, svg);

    var order = 0;
    nodes.forEach(function (n) {
      n.dends = [];
      var delay = (order++ * 14) + 'ms';
      n.areas.forEach(function (id) {
        var a = areaById[id], len = Math.hypot(n.x - a.x, n.y - a.y);
        var path = mk('path', { d: 'M' + a.x + ',' + a.y + ' L' + n.x + ',' + n.y, class: 'dend' }, gDend);
        path.style.setProperty('--c', a.color);
        path.style.setProperty('--len', len.toFixed(1));
        path.style.setProperty('--dl', delay);
        path.dataset.area = id;
        n.dends.push(path);
      });
      var main = n.isCore ? null : areaById[n.areas[0]];
      var g = mk('g', { class: 'node' + (n.isCore ? ' core-skill' : ''), tabindex: '0', role: 'button',
        'aria-label': n.name + ': ' + (n.isCore ? L.allAreas : n.areas.map(function (id) { return areaById[id].name; }).join(', ')) }, gNodes);
      g.style.setProperty('--c', main ? main.color : 'var(--ink)');
      g.style.setProperty('--dl', delay);
      var b = box(n);
      mk('rect', { x: b.l, y: b.t, width: b.r - b.l, height: b.b - b.t, class: 'hit' }, g);
      if (n.areas.length > 1) {
        var ring = mk('circle', { cx: n.x, cy: n.y, r: n.isCore ? 15 : 10, class: 'multi' }, g);
        if (!n.isCore) ring.style.stroke = areaById[n.areas[1]].color;
      }
      mk('circle', { cx: n.x, cy: n.y, r: n.isCore ? 9 : 6, class: 'dotc' }, g);
      var t = n.isCore ? mk('text', { x: n.x, y: n.y + 38, 'text-anchor': 'middle' }, g)
                       : mk('text', { x: n.right ? n.x + 14 : n.x - 14, y: n.y + 6, 'text-anchor': n.right ? 'start' : 'end' }, g);
      t.textContent = n.name;
      n.el = g;
      g.addEventListener('click', function () { selectSkill(n); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectSkill(n); } });
    });

    AREAS.forEach(function (a) {
      var g = mk('g', { class: 'hub', tabindex: '0', role: 'button', 'aria-label': L.showArea(a.name) }, gHubs);
      g.style.setProperty('--c', a.color);
      mk('rect', { x: a.x - a.w / 2, y: a.y - a.h / 2, width: a.w, height: a.h, rx: a.h / 2, class: 'pill' }, g);
      var t = mk('text', { x: a.x, y: a.y + 6, 'text-anchor': 'middle' }, g); t.textContent = a.name;
      a.el = g;
      g.addEventListener('click', function () { selectArea(a.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectArea(a.id); } });
    });

    // ---- Text list: one row per area ----
    var mapBox = $('.sk-map');
    var bringMap = function () {
      if (!mapBox) return;
      var r = mapBox.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 120) mapBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };
    AREAS.forEach(function (a) {
      var mine = nodes.filter(function (n) { return n.areas.indexOf(a.id) > -1 && !n.isCore; });
      var row = document.createElement('div'); row.dataset.g = a.id; row.style.setProperty('--c', a.color);
      var dt = document.createElement('dt'), head = document.createElement('button');
      head.type = 'button'; head.className = 'sk-head'; head.setAttribute('aria-pressed', 'false');
      head.innerHTML = '<i aria-hidden="true"></i>'; head.appendChild(document.createTextNode(a.name)); dt.appendChild(head);
      var dd = document.createElement('dd');
      mine.forEach(function (n) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'sk-item'; b.textContent = n.name; b.dataset.skill = n.name;
        b.addEventListener('click', function () { selectSkill(n); bringMap(); });
        dd.appendChild(b);
      });
      head.addEventListener('click', function () { selectArea(a.id); bringMap(); });
      row.appendChild(dt); row.appendChild(dd); list.appendChild(row);
    });

    // ---- Selection ----
    var current = null;
    function clearState() {
      svg.classList.remove('focus');
      $$('.hl', svg).forEach(function (e) { e.classList.remove('hl'); });
      $$('.sel', svg).forEach(function (e) { e.classList.remove('sel'); });
      $$('.sk-item.sel, #skList > div.on').forEach(function (e) { e.classList.remove('sel'); e.classList.remove('on'); });
      $$('.sk-head').forEach(function (e) { e.setAttribute('aria-pressed', 'false'); });
      while (gCo.firstChild) gCo.removeChild(gCo.firstChild);
    }
    function projectLinks(keys) {
      return keys.map(function (k) {
        var ext = PROJECTS[k].url.indexOf('http') === 0;
        return '<a href="' + PROJECTS[k].url + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(PROJECTS[k].name) + '</a>';
      }).join(', ');
    }
    function wirePanel() {
      $$('[data-area]', panel).forEach(function (b) { b.addEventListener('click', function () { selectArea(b.dataset.area); }); });
      $$('[data-skill-pick]', panel).forEach(function (b) { b.addEventListener('click', function () { selectSkill(nodes[+b.dataset.skillPick]); }); });
    }
    function selectSkill(n) {
      if (!n) return;
      if (current === n) { current = null; clearState(); renderDefault(); return; }
      clearState(); current = n;
      svg.classList.add('focus');
      n.el.classList.add('hl', 'sel');
      n.dends.forEach(function (d) { d.classList.add('hl'); });
      n.areas.forEach(function (id) { areaById[id].el.classList.add('hl'); });
      // Skills used in the same projects, weighted so that very general skills do not dominate
      var co = nodes.filter(function (m) { return m !== n; }).map(function (m) {
        var shared = m.projects.filter(function (p) { return n.projects.indexOf(p) > -1; }).length;
        return { m: m, s: shared ? shared / Math.sqrt(m.projects.length) + (m.areas.some(function (a) { return n.areas.indexOf(a) < 0; }) ? 0.3 : 0) : 0 };
      }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
      co.forEach(function (x) {
        x.m.el.classList.add('hl');
        var mx = (n.x + x.m.x) / 2 * 0.75 + CX * 0.25, my = (n.y + x.m.y) / 2 * 0.75 + CY * 0.25;
        mk('path', { d: 'M' + n.x + ',' + n.y + ' Q' + mx + ',' + my + ' ' + x.m.x + ',' + x.m.y, class: 'co' }, gCo);
      });
      $$('.sk-item').forEach(function (b) { if (b.dataset.skill === n.name) b.classList.add('sel'); });
      panel.innerHTML =
        '<h3>' + esc(n.name) + '</h3>' +
        '<p><span class="lbl">' + L.areas + '</span>' + (n.isCore ? L.allOfThem : n.areas.map(function (id) {
          return '<button type="button" class="linkish" data-area="' + id + '">' + esc(areaById[id].name) + '</button>';
        }).join(', ')) + '</p>' +
        '<p><span class="lbl">' + L.usedIn + '</span>' + projectLinks(n.projects) + '</p>' +
        (co.length ? '<p><span class="lbl">' + L.usedWith + '</span>' + co.map(function (x) {
          return '<button type="button" class="linkish" data-skill-pick="' + x.m.idx + '">' + esc(x.m.name) + '</button>';
        }).join(', ') + '</p>' : '');
      wirePanel();
    }
    function selectArea(id) {
      var a = areaById[id];
      var again = current === a; clearState(); current = again ? null : a;
      if (again) { renderDefault(); return; }
      svg.classList.add('focus'); a.el.classList.add('hl');
      var keys = [], mine = [];
      nodes.forEach(function (n) {
        if (n.areas.indexOf(id) > -1) {
          mine.push(n); n.el.classList.add('hl');
          n.dends.forEach(function (d) { if (d.dataset.area === id) d.classList.add('hl'); });
          n.projects.forEach(function (p) { if (keys.indexOf(p) < 0) keys.push(p); });
        }
      });
      $$('#skList > div').forEach(function (r) {
        if (r.dataset.g === id) { r.classList.add('on'); $('.sk-head', r).setAttribute('aria-pressed', 'true'); }
      });
      var shared = mine.filter(function (n) { return n.areas.length > 1 && !n.isCore; }).length;
      panel.innerHTML = '<h3 style="color:' + a.color + '">' + esc(a.name) + '</h3>' +
        '<p>' + L.areaSummary(mine.length, shared) + '</p>' +
        '<p><span class="lbl">' + L.usedIn + '</span>' + projectLinks(keys) + '</p>';
      wirePanel();
    }
    function renderDefault() {
      panel.innerHTML = '<h3>' + L.selectTitle + '</h3><p>' + L.defaultText(nodes.length, AREAS.length) + '</p>';
    }
    renderDefault();

    // The overview's capability links open their area on the map.
    $$('[data-area-link]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var id = el.getAttribute('data-area-link');
        if (current !== areaById[id]) selectArea(id);
        if (mapBox) mapBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });

    // The page's one animation: the map draws itself in the first time it scrolls into view.
    if (!reduceMotion && 'IntersectionObserver' in window) {
      svg.classList.add('pre');
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { svg.classList.add('drawn'); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(svg);
    }
  }
  // Lay the map out once the web font is in, so measured widths are the real ones.
  if (svg && list && panel) {
    var built = false, go = function () { if (!built) { built = true; buildMap(); } };
    if (document.fonts && document.fonts.ready && document.fonts.status !== 'loaded') { document.fonts.ready.then(go); setTimeout(go, 1500); }
    else go();
  }
})();
