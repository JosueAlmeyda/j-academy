// Motor mínimo que dibuja la plantilla: <sc-if>, <sc-for>, {{ valores }} y eventos
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; this.onUpdate = () => {}; }
  setState(changes) { Object.assign(this.state, changes); this.onUpdate(); }
}

function startApp(Component) {
  const template = document.getElementById('plantilla').content;
  const root = document.getElementById('app');
  const app = new Component({});

  const get = (path, scope) => path.trim().split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
  const fill = (text, scope) => text.replace(/\{\{([^}]+)\}\}/g, (_, p) => get(p, scope) ?? '');
  const whole = (text, scope) => {
    const m = text.match(/^\{\{([^}]+)\}\}$/);
    return m ? get(m[1], scope) : fill(text, scope);
  };

  function build(node, scope, parent) {
    if (node.nodeType === 3) return parent.appendChild(document.createTextNode(fill(node.data, scope)));
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-if') {
      if (whole(node.getAttribute('value'), scope)) node.childNodes.forEach((c) => build(c, scope, parent));
      return;
    }
    if (tag === 'sc-for') {
      (whole(node.getAttribute('list'), scope) || []).forEach((item) => {
        const inner = Object.assign({}, scope, { [node.getAttribute('as')]: item });
        node.childNodes.forEach((c) => build(c, inner, parent));
      });
      return;
    }
    const el = document.createElementNS(node.namespaceURI, tag);
    el.handlers = {};
    for (const attr of node.attributes) {
      if (attr.name.startsWith('hint-')) continue;
      if (attr.name.startsWith('on')) el.handlers[attr.name.slice(2)] = whole(attr.value, scope);
      else if (attr.name === 'value') el.boundValue = String(whole(attr.value, scope) ?? '');
      else el.setAttribute(attr.name, fill(attr.value, scope));
    }
    node.childNodes.forEach((c) => build(c, scope, el));
    parent.appendChild(el);
  }

  function listen(el) {
    for (const name of Object.keys(el.handlers || {})) {
      const isFile = el.type === 'file';
      const event = name === 'change' && !isFile ? 'input' : name;
      el.addEventListener(event, (e) => {
        if (el.handlers[name]) el.handlers[name](e);
        if (isFile) el.value = '';
      });
    }
  }

  function setValue(el) {
    if (el.boundValue !== undefined && el.value !== el.boundValue) el.value = el.boundValue;
  }

  function mount(el) {
    if (el.nodeType !== 1) return;
    listen(el);
    el.childNodes.forEach(mount);
    setValue(el);
  }

  // Actualiza solo lo que cambió, para no perder el texto ni el cursor
  function patch(parent, fresh) {
    const next = Array.from(fresh.childNodes);
    next.forEach((node, i) => {
      const old = parent.childNodes[i];
      if (!old) { parent.appendChild(node); mount(node); return; }
      const same = old.nodeName === node.nodeName && old.id === node.id && old.type === node.type;
      if (!same) { parent.replaceChild(node, old); mount(node); return; }
      if (node.nodeType === 3) { if (old.data !== node.data) old.data = node.data; return; }
      for (const a of Array.from(old.attributes)) if (!node.hasAttribute(a.name)) old.removeAttribute(a.name);
      for (const a of node.attributes) if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value);
      old.handlers = node.handlers;
      old.boundValue = node.boundValue;
      patch(old, node);
      setValue(old);
    });
    while (parent.childNodes.length > next.length) parent.lastChild.remove();
  }

  function render() {
    const scope = app.renderVals();
    const fresh = document.createElement('div');
    template.childNodes.forEach((c) => build(c, scope, fresh));
    patch(root, fresh);
  }

  app.onUpdate = render;
  render();
  if (app.componentDidMount) app.componentDidMount();
}
