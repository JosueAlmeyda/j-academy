class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { splash: true, register: false, notice: '', role: null, group: 0, tab: 'Video', topic: null, answer: null, done: {}, video: null, course: null, bim: 0, uni: false, nombre: '', apellido: '', avatar: 0, earned: {}, panel: false, teacher: '', tAvatar: 4, teaches: {}, names: {}, extra: {}, links: {}, files: {}, newTopic: '', linkDraft: null, linkMsg: '', pdfMsg: '', latex: {}, draft: '', taskFiles: {} };
  }
  componentDidMount() {
    this.timer = setTimeout(() => this.setState({ splash: false }), 1800);
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
  }
  // Vista básica de LaTeX: fracciones, raíces, potencias, subíndices y símbolos comunes
  group(src, i) {
    while (src[i] === ' ') i++;
    if (src[i] === '{') {
      let depth = 0;
      for (let j = i; j < src.length; j++) {
        if (src[j] === '{') depth++;
        if (src[j] === '}' && --depth === 0) return [src.slice(i + 1, j), j + 1];
      }
      return [src.slice(i + 1), src.length];
    }
    if (src[i] === '\\') {
      const m = src.slice(i).match(/^\\([a-zA-Z]+|.)/);
      if (m) return [m[0], i + m[0].length];
    }
    return [src[i] || '', i + 1];
  }
  tokens(src) {
    const symbols = { times: '×', cdot: '·', div: '÷', pm: '±', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', approx: '≈', infty: '∞', pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', lambda: 'λ', mu: 'μ', omega: 'ω', Omega: 'Ω', sum: '∑', int: '∫', angle: '∠', circ: '°', perp: '⊥', parallel: '∥', triangle: '△', rightarrow: '→', to: '→', Rightarrow: '⇒', in: '∈', cup: '∪', cap: '∩', left: '', right: '', quad: '  ' };
    const out = [];
    const push = (kind, text) => {
      const last = out[out.length - 1];
      if (kind === 'text' && last && last.kind === 'text') last.text += text;
      else out.push({ kind: kind, text: text });
    };
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') {
        const m = src.slice(i).match(/^\\([a-zA-Z]+|.)/);
        if (!m) { i++; continue; }
        const name = m[1];
        i += m[0].length;
        if (name === 'frac' || name === 'dfrac') {
          const a = this.group(src, i);
          const b = this.group(src, a[1]);
          out.push({ kind: 'frac', num: this.plain(a[0]), den: this.plain(b[0]) });
          i = b[1];
        } else if (name === 'sqrt') {
          let index = '';
          const n = src.slice(i).match(/^\[([^\]]*)\]/);
          if (n) { index = n[1]; i += n[0].length; }
          const a = this.group(src, i);
          if (index) push('sup', index);
          push('text', '√(' + this.plain(a[0]) + ')');
          i = a[1];
        } else if (Object.prototype.hasOwnProperty.call(symbols, name)) {
          push('text', symbols[name]);
        } else if (name.length === 1) {
          push('text', /[,;: ]/.test(name) ? ' ' : name);
        } else {
          push('text', name);
        }
      } else if (ch === '^' || ch === '_') {
        const a = this.group(src, i + 1);
        const value = this.plain(a[0]);
        if (ch === '^' && value === '°') push('text', '°');
        else push(ch === '^' ? 'sup' : 'sub', value);
        i = a[1];
      } else {
        if (ch !== '$' && ch !== '{' && ch !== '}') push('text', ch);
        i++;
      }
    }
    return out;
  }
  plain(src) {
    return this.tokens(src).map((t) => t.kind === 'frac' ? '(' + t.num + ')/(' + t.den + ')' : t.kind === 'sup' ? '^' + t.text : t.kind === 'sub' ? '_' + t.text : t.text).join('');
  }
  lines(src) {
    return src.split(/\n|\\\\/).filter((l) => l.trim()).map((l) => ({
      parts: this.tokens(l).map((t) => ({ text: t.text, num: t.num, den: t.den, isText: t.kind === 'text', isSup: t.kind === 'sup', isSub: t.kind === 'sub', isFrac: t.kind === 'frac' }))
    }));
  }
  download(name, data) {
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  renderVals() {
    const s = this.state;
    const groups = [
      { name: '1.º', sub: 'Ecuaciones lineales', topic: 'Ecuaciones lineales', q: 'Resuelve: 3x + 5 = 20', opts: ['3','4','5','6','7'], ok: 2 },
      { name: '2.º', sub: 'Sistemas de ecuaciones', topic: 'Sistemas de ecuaciones', q: 'Si x + y = 10 y x − y = 4, halla x.', opts: ['3','5','6','7','8'], ok: 3 },
      { name: '3.º', sub: 'Ecuaciones cuadráticas', topic: 'Ecuaciones cuadráticas', q: 'Halla la mayor raíz de x² − 5x + 6 = 0.', opts: ['1','2','3','5','6'], ok: 2 },
      { name: '4.º', sub: 'Razones trigonométricas', topic: 'Razones trigonométricas', q: 'Si sen θ = 3/5 y θ es agudo, halla cos θ.', opts: ['3/4','4/5','5/4','5/3','2/5'], ok: 1 },
      { name: '5.º', sub: 'Geometría analítica', topic: 'Geometría analítica', q: 'Halla la pendiente de la recta que pasa por (1; 2) y (3; 8).', opts: ['2','3','4','5','6'], ok: 1 },
      { name: 'Pre', sub: 'Logaritmos', topic: 'Logaritmos', q: 'Resuelve: log₂ x + log₂ (x − 2) = 3', opts: ['2','3','4','6','8'], ok: 2 }
    ];
    const g = groups[s.group];
    const pal = (on) => ({ bg: on ? '#1d4ed8' : '#ffffff', fg: on ? '#ffffff' : '#172033' });
    const labels = ['A','B','C','D','E'];
    const cells = [0,1,2,3,null,4];
    const options = cells.map((i) => i === null ? { show: false } : {
      show: true,
      label: labels[i] + ') ' + g.opts[i],
      bg: s.answer === i ? (i === g.ok ? '#bbf7d0' : '#fecaca') : '#ffffff',
      pick: () => this.setState({ earned: i === g.ok && s.role === 'Alumno' ? Object.assign({}, s.earned, { ['ejercicio-' + s.group]: true }) : s.earned, answer: i, done: i === g.ok ? Object.assign({}, s.done, { [s.group]: true }) : s.done })
    });
    const math = ['Aritmética','Álgebra','Geometría','Trigonometría','Razonamiento matemático'];
    const names = s.group < 2 ? ['Aritmética','Álgebra','Geometría','Estadística'] : (s.group === 5 ? math.concat(['Física','Química','Biología']) : math);
    const isPre = s.group === 5;
    const periods = isPre ? ['UNI','San Marcos','Católica','Particulares'] : ['I bimestre','II bimestre','III bimestre','IV bimestre'];
    const sample = [1,1,1,3,2,1][s.group];
    const solved = !!s.done[s.group];
    const withSample = s.course === sample && s.bim === 0;
    const courses = names.map((n, i) => Object.assign({ name: n, on: i === s.course, pick: () => this.setState({ course: i, bim: isPre ? s.bim : 0, topic: null }) }, pal(i === s.course)));
    const bims = periods.map((r, i) => Object.assign({ name: r, on: i === s.bim && (!isPre || s.uni), pick: () => this.setState(isPre ? { bim: i, uni: true, course: null, topic: null } : { bim: i, topic: null }) }, pal(i === s.bim && (!isPre || s.uni))));
    const listKey = [s.group, s.course, s.bim].join('-');
    const total = 3 + (s.extra[listKey] || 0);
    const nameOf = (n) => {
      const own = (s.names[listKey + '-' + n] || '').trim();
      return own || (withSample && n === 1 ? g.topic : 'Tema ' + n + ' (por definir)');
    };
    const topics = Array.from({ length: total }, (_, i) => i + 1).map((n) => {
      const ready = withSample && n === 1;
      return { name: nameOf(n), ready: ready, state: ready ? (solved ? 'Práctica completada' : 'Sin completar') : 'Ejercicios próximamente', open: () => this.setState({ topic: n, tab: 'Video', answer: null, linkDraft: null, linkMsg: '', pdfMsg: '', draft: '' }) };
    });
    const tKey = listKey + '-' + s.topic;
    const videoId = s.links[tKey];
    const files = s.files[tKey] || [];
    const count = withSample && solved ? 1 : 0;
    const grade = s.group === 5 ? 'Preuniversitario' : g.name + ' de secundaria';
    const hairA = 'M18 42 Q16 14 40 14 Q64 14 62 42 Q52 24 40 28 Q28 24 18 42 Z';
    const hairB = 'M16 62 Q10 12 40 12 Q70 12 64 62 L56 62 Q64 30 40 28 Q16 30 24 62 Z';
    const hairC = 'M18 36 L22 16 L32 24 L40 10 L48 24 L58 16 L62 36 Q40 22 18 36 Z';
    const looks = [['#93c5fd',hairA,'#3f2a1d'],['#f9a8d4',hairB,'#3f2a1d'],['#86efac',hairC,'#111827'],['#fcd34d',hairB,'#111827'],['#c4b5fd',hairA,'#111827'],['#fca5a5',hairC,'#7c2d12']];
    const look = looks[s.avatar];
    const stars = Object.keys(s.earned).length;
    const key = [s.group, s.course, s.bim, s.topic].join('-');
    const tasks = [1,2].map((n) => {
      const id = key + '-tarea' + n;
      const ok = !!s.earned[id];
      return { title: 'Mini tarea ' + n, label: ok ? 'Cumplida ★' : 'Marcar como cumplida', bg: ok ? '#bbf7d0' : '#ffffff', fg: ok ? '#14532d' : '#1d4ed8', complete: () => this.setState({ earned: Object.assign({}, this.state.earned, { [id]: true }) }) };
    });
    const tLook = looks[s.tAvatar];
    const teaching = ['Aritmética','Álgebra','Geometría','Trigonometría','Razonamiento matemático','Estadística','Física','Química','Biología'].map((n) => Object.assign({ name: n, on: !!s.teaches[n], pick: () => this.setState({ teaches: Object.assign({}, this.state.teaches, { [n]: !this.state.teaches[n] }) }) }, pal(!!s.teaches[n])));
    const kinds = { 'Ejercicios': 'Ejercicio', 'Mini tareas': 'Tarea', 'Juegos': 'Juego' };
    const kind = kinds[s.tab];
    const lKey = tKey + '|' + s.tab;
    const published = s.latex[lKey] || [];
    const entries = published.map((src, i) => {
      const id = lKey + '|' + i;
      return {
        title: kind + ' publicado ' + (i + 1),
        lines: this.lines(src),
        download: () => this.download(kind + '-' + (i + 1) + '.tex', new Blob([src], { type: 'text/plain' })),
        canComplete: s.tab === 'Mini tareas' && s.role === 'Alumno',
        label: s.earned[id] ? 'Cumplida ★' : 'Marcar como cumplida',
        complete: () => this.setState({ earned: Object.assign({}, this.state.earned, { [id]: true }) })
      };
    });
    const tFiles = s.taskFiles[tKey] || [];
    const taskPdfs = tFiles.map((f, i) => {
      const id = tKey + '|pdf|' + i;
      const ok = !!s.earned[id];
      return { name: f.name, download: () => this.download(f.name, f), label: ok ? 'Cumplida ★' : 'Marcar como cumplida', bg: ok ? '#bbf7d0' : '#ffffff', fg: ok ? '#14532d' : '#1d4ed8', complete: () => this.setState({ earned: Object.assign({}, this.state.earned, { [id]: true }) }) };
    });
    return {
      taskPdfs: taskPdfs,
      addTaskPdf: (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!/\.pdf$/i.test(file.name)) return this.setState({ pdfMsg: 'Solo se admiten archivos PDF.' });
        this.setState({ taskFiles: Object.assign({}, this.state.taskFiles, { [tKey]: tFiles.concat(file) }), pdfMsg: 'Mini tarea cargada.' });
      },
      isLatex: s.topic !== null && !!kind,
      entries: entries,
      draft: s.draft,
      setDraft: (e) => this.setState({ draft: e.target.value }),
      preview: this.lines(s.draft),
      publish: () => {
        const src = this.state.draft.trim();
        if (!src) return;
        this.setState({ latex: Object.assign({}, this.state.latex, { [lKey]: published.concat(src) }), draft: '' });
      },
      studentPanel: s.panel && s.role === 'Alumno',
      teacherPanel: s.panel && s.role === 'Docente',
      teacherName: s.teacher.trim() || 'Maestro de ejemplo',
      teacherInput: s.teacher,
      setTeacher: (e) => this.setState({ teacher: e.target.value }),
      tvBg: tLook[0], tvHair: tLook[1], tvTone: tLook[2],
      teacherAvatars: looks.map((l, i) => ({ bg: l[0], hair: l[1], tone: l[2], label: 'Avatar ' + (i + 1), on: i === s.tAvatar, ring: i === s.tAvatar ? '#1d4ed8' : '#ffffff', pick: () => this.setState({ tAvatar: i }) })),
      teaching: teaching,
      isStudent: s.role === 'Alumno',
      showStudy: !s.panel,
      openPanel: () => this.setState({ panel: true }),
      closePanel: () => this.setState({ panel: false }),
      fullName: (s.nombre + ' ' + s.apellido).trim() || 'Alumno de ejemplo',
      nombre: s.nombre,
      apellido: s.apellido,
      setNombre: (e) => this.setState({ nombre: e.target.value }),
      setApellido: (e) => this.setState({ apellido: e.target.value }),
      avBg: look[0], avHair: look[1], avTone: look[2],
      avatars: looks.map((l, i) => ({ bg: l[0], hair: l[1], tone: l[2], label: 'Avatar ' + (i + 1), on: i === s.avatar, ring: i === s.avatar ? '#1d4ed8' : '#ffffff', pick: () => this.setState({ avatar: i }) })),
      stars: stars,
      starsText: stars === 0 ? 'Cumple una actividad para ganar tu primera estrella.' : 'Estrellas ganadas por actividades cumplidas.',
      tasks: tasks,
      isTasks: s.topic !== null && s.tab === 'Mini tareas',
      courses: courses,
      bims: bims,
      isPre: isPre,
      notPre: !isPre,
      showCourses: !isPre || s.uni,
      courseStep: isPre ? '2. Cursos' : '1. Cursos',
      topics: topics,
      hasCourse: s.course !== null,
      isCourse: s.topic === null,
      inTopic: s.topic !== null,
      topicName: s.topic === null ? '' : nameOf(s.topic),
      back: () => this.setState({ topic: null }),
      isVideo: s.tab === 'Video',
      noExercise: s.tab === 'Ejercicios' && !(withSample && s.topic === 1) && published.length === 0 && s.role !== 'Docente',
      course: isPre ? [grade, s.uni ? periods[s.bim] : null, s.course === null ? null : names[s.course]].filter(Boolean).join(' · ') : (s.course === null ? grade : grade + ' · ' + names[s.course] + ' · ' + periods[s.bim]),
      total: Math.round(count * 100 / total) + '%',
      totalText: count + ' de ' + total + ' temas',
      newTopic: s.newTopic,
      setNewTopic: (e) => this.setState({ newTopic: e.target.value }),
      addTopic: () => {
        const name = this.state.newTopic.trim();
        if (!name) return;
        this.setState({ extra: Object.assign({}, this.state.extra, { [listKey]: total - 2 }), names: Object.assign({}, this.state.names, { [listKey + '-' + (total + 1)]: name }), newTopic: '' });
      },
      topicInput: s.names[tKey] || '',
      renameTopic: (e) => this.setState({ names: Object.assign({}, this.state.names, { [tKey]: e.target.value }) }),
      hasLink: !!videoId,
      noLink: !videoId,
      videoUrl: videoId ? 'https://www.youtube.com/watch?v=' + videoId : '',
      linkInput: s.linkDraft === null ? (videoId ? 'https://www.youtube.com/watch?v=' + videoId : '') : s.linkDraft,
      setLink: (e) => this.setState({ linkDraft: e.target.value, linkMsg: '' }),
      saveLink: () => {
        const m = (this.state.linkDraft || '').trim().match(/^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[&?#].*)?$/);
        if (!m) return this.setState({ linkMsg: 'Pega un enlace válido de YouTube.' });
        this.setState({ links: Object.assign({}, this.state.links, { [tKey]: m[1] }), linkDraft: null, linkMsg: 'Video guardado.' });
      },
      linkMessage: s.linkMsg,
      isPdf: s.topic !== null && s.tab === 'PDF',
      pdfs: files.map((f) => ({ name: f.name, download: () => this.download(f.name, f) })),
      noPdfs: files.length === 0,
      addPdf: (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!/\.pdf$/i.test(file.name)) return this.setState({ pdfMsg: 'Solo se admiten archivos PDF.' });
        this.setState({ files: Object.assign({}, this.state.files, { [tKey]: files.concat(file) }), pdfMsg: 'Material añadido.' });
      },
      pdfMessage: s.pdfMsg,
      summary: Object.keys(s.links).length + ' video(s) y ' + Object.values(s.files).reduce((t, f) => t + f.length, 0) + ' PDF',
      isSplash: s.splash,
      isAuth: !s.splash && !s.role,
      isLogin: !s.register,
      isRegister: s.register,
      notice: s.notice,
      goRegister: () => this.setState({ register: true, notice: '' }),
      goLogin: () => this.setState({ register: false, notice: '' }),
      create: () => this.setState({ earned: {}, done: {}, register: false, notice: 'Cuenta creada (simulación). Ahora ingresa.' }),
      inside: !s.splash && !!s.role,
      isTeacher: s.role === 'Docente',
      roleName: s.role,
      asStudent: () => this.setState({ role: 'Alumno', notice: '' }),
      asTeacher: () => this.setState({ role: 'Docente' }),
      logout: () => this.setState({ panel: false, role: null, answer: null, tab: 'Video', topic: null, video: null, done: {}, course: null, bim: 0, uni: false }),
      groups: groups.map((x, i) => Object.assign({ label: x.name === 'Pre' ? 'Preuniversitario' : x.name + ' de secundaria', name: x.name, sub: x.sub, on: i === s.group, pick: () => this.setState({ group: i, answer: null, video: null, course: null, bim: 0, uni: false, tab: 'Video', topic: null }) }, pal(i === s.group))),
      tabs: ['Video','Ejercicios','Mini tareas','PDF','Juegos'].map((n) => Object.assign({ name: n, on: n === s.tab, pick: () => this.setState({ tab: n, draft: '', pdfMsg: '' }) }, pal(n === s.tab))),
      isExercise: s.topic === 1 && withSample && s.tab === 'Ejercicios',
      isGames: s.tab === 'Juegos',
      question: g.q,
      options: options,
      feedback: s.answer === null ? 'Elige una alternativa.' : (s.answer === g.ok ? 'Correcto.' : 'Incorrecto, inténtalo otra vez.')
    };
  }
}

startApp(Component);
