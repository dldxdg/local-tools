(function () {
  'use strict';

  var tools = [];
  var toolMap = Object.create(null);
  var mountedTools = Object.create(null);
  var homeHostEl = null;
  var currentToolId = null;
  var booted = false;

  function normalizeLang(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (!s) return null;
    if (s.indexOf('zh') === 0) return 'zh-CN';
    return 'en';
  }

  function detectBrowserLang() {
    var nav = typeof navigator !== 'undefined' ? navigator : null;
    if (nav) {
      if (Array.isArray(nav.languages) && nav.languages.length > 0) {
        for (var i = 0; i < nav.languages.length; i++) {
          var hit = normalizeLang(nav.languages[i]);
          if (hit) return hit;
        }
      }
      if (nav.language) {
        var single = normalizeLang(nav.language);
        if (single) return single;
      }
    }
    return 'zh-CN';
  }

  // 语言与风格仅驻留当前页面内存，不写入任何本地存储
  var activeLang = detectBrowserLang();

  var APP_DICT = {
    'zh-CN': {
      siteTitle: '工具导航',
      siteTagline: '纯本地离线运行 · 零数据上传 · 即用即走',
      toolsListAria: '工具列表',
      emptyTools: '暂无可用工具',
      backHome: '工具导航',
      backHomeTitle: '返回工具导航',
      sidebarHeading: '全部工具',
      sidebarHome: '返回首页',
      sidebarToggleTitle: '收起/展开侧边导航',
      sidebarCloseTitle: '关闭导航',
      sidebarAria: '工具导航栏',
      styleTriggerTitle: '切换界面风格',
      styleMenuAria: '选择界面风格',
      themeToggleTitle: '切换白天/黑夜',
      langToggleTitle: '切换语言 / Switch Language',
      langMenuAria: '选择语言',
      langSwitchBtn: '中文',
      copyOk: '已复制到剪贴板',
      copyFail: '复制失败，请手动选中复制',
      layoutAria: '工作区布局方向与输入位置'
    },
    'en': {
      siteTitle: 'Toolbox',
      siteTagline: '100% Offline · Zero Uploads · Ephemeral',
      toolsListAria: 'Tools List',
      emptyTools: 'No tools available',
      backHome: 'Toolbox',
      backHomeTitle: 'Back to Toolbox',
      sidebarHeading: 'All Tools',
      sidebarHome: 'Back Home',
      sidebarToggleTitle: 'Toggle Tool Sidebar',
      sidebarCloseTitle: 'Close Navigation',
      sidebarAria: 'Tool Sidebar',
      styleTriggerTitle: 'Switch UI Theme',
      styleMenuAria: 'Choose UI Theme',
      themeToggleTitle: 'Toggle Light / Dark Mode',
      langToggleTitle: 'Switch Language / 切换语言',
      langMenuAria: 'Choose Language',
      langSwitchBtn: 'EN',
      copyOk: 'Copied to clipboard',
      copyFail: 'Copy failed — please copy manually',
      layoutAria: 'Workspace layout direction and input position'
    }
  };

  var LANG_OPTIONS = [
    {
      id: 'zh-CN',
      badge: '中',
      triggerLabel: '中文',
      name: '简体中文',
      desc: 'Chinese'
    },
    {
      id: 'en',
      badge: 'EN',
      triggerLabel: 'EN',
      name: 'English',
      desc: '英语'
    }
  ];

  var UI_THEMES = [
    {
      id: 'soft',
      name: '清雅软蓝',
      desc: '柔和蓝白与渐变胶囊',
      nameEn: 'Soft Azure',
      descEn: 'Airy blue tint & gradient pills',
      swatchBg: '#f1f5fb',
      swatchAccent: '#4f46e5'
    },
    {
      id: 'swiss',
      name: '极简工程',
      desc: '冷白底色与利落细线',
      nameEn: 'Minimal Swiss',
      descEn: 'Crisp cool-white & fine lines',
      swatchBg: '#f3f5f8',
      swatchAccent: '#2563eb'
    },
    {
      id: 'paper',
      name: '暖纸手账',
      desc: '象牙纸感与暖铜点缀',
      nameEn: 'Warm Paper',
      descEn: 'Ivory paper & warm copper',
      swatchBg: '#efe8dc',
      swatchAccent: '#c2410c'
    },
    {
      id: 'nordic',
      name: '松风薄荷',
      desc: '清透雾绿与沉静翠意',
      nameEn: 'Nordic Mint',
      descEn: 'Mist green & serene jade',
      swatchBg: '#e7f0ec',
      swatchAccent: '#059669'
    },
    {
      id: 'aurora',
      name: '极光玻璃',
      desc: '柔彩微光与通透磨砂',
      nameEn: 'Aurora Glass',
      descEn: 'Pastel glow & frosted blur',
      swatchBg: '#eef0ff',
      swatchAccent: '#6366f1'
    }
  ];

  // 四向布局配置项：决定工作区是“左右”还是“上下”，以及输入区域所在位置
  var LAYOUT_OPTIONS = [
    {
      id: 'left',
      label: '左输入',
      title: '左右分栏：输入在左，结果在右',
      labelEn: 'Left',
      titleEn: 'Split columns: Input on left, Output on right',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><rect x="3" y="4" width="8.5" height="16" rx="2" fill="currentColor" fill-opacity="0.24"></rect></svg>'
    },
    {
      id: 'right',
      label: '右输入',
      title: '左右分栏：结果在左，输入在右',
      labelEn: 'Right',
      titleEn: 'Split columns: Output on left, Input on right',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><rect x="12.5" y="4" width="8.5" height="16" rx="2" fill="currentColor" fill-opacity="0.24"></rect></svg>'
    },
    {
      id: 'top',
      label: '上输入',
      title: '上下分栏：输入在上，结果在下',
      labelEn: 'Top',
      titleEn: 'Stacked rows: Input on top, Output on bottom',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><rect x="3" y="4" width="18" height="7.5" rx="2" fill="currentColor" fill-opacity="0.24"></rect></svg>'
    },
    {
      id: 'bottom',
      label: '下输入',
      title: '上下分栏：结果在上，输入在下',
      labelEn: 'Bottom',
      titleEn: 'Stacked rows: Output on top, Input on bottom',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><rect x="3" y="12.5" width="18" height="7.5" rx="2" fill="currentColor" fill-opacity="0.24"></rect></svg>'
    }
  ];

  // 全局集中配置：默认主题与各工具默认布局（可在工具页面内随时切换）
  var TOOLBOX_CONFIG = {
    defaultTheme: 'soft',
    toolLayouts: {
      hash: 'left',
      totp: 'top',
      timestamp: 'left',
      base64: 'left',
      random: 'left'
    }
  };

  var DEFAULT_TOOL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="3" y="3" width="18" height="18" rx="3"></rect>' +
      '<line x1="9" y1="9" x2="15" y2="9"></line>' +
      '<line x1="9" y1="15" x2="15" y2="15"></line>' +
    '</svg>';

  var CHEVRON_ICON =
    '<svg class="portal-tool-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="9 18 15 12 9 6"></polyline>' +
    '</svg>';

  var CHECK_ICON =
    '<svg class="theme-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="20 6 9 17 4 12"></polyline>' +
    '</svg>';

  function isEn() {
    return activeLang === 'en';
  }

  function getLang() {
    return activeLang;
  }

  function appText(key) {
    var table = APP_DICT[activeLang] || APP_DICT['zh-CN'];
    return table[key] !== undefined ? table[key] : (APP_DICT['zh-CN'][key] || key);
  }

  function toolText(tool, field) {
    if (!tool) return '';
    if (isEn() && tool.i18n && tool.i18n.en && tool.i18n.en[field] !== undefined) {
      return tool.i18n.en[field];
    }
    return tool[field] || '';
  }

  function tDict(dict, key, vars) {
    var langPack = (dict && dict[activeLang]) || (dict && dict['zh-CN']) || {};
    var zhPack = (dict && dict['zh-CN']) || {};
    var str = langPack[key] !== undefined ? langPack[key] : (zhPack[key] !== undefined ? zhPack[key] : key);
    if (vars) {
      str = String(str).replace(/\{(\w+)\}/g, function (_, k) {
        return vars[k] !== undefined ? vars[k] : '';
      });
    }
    return str;
  }

  function applyI18n(root, dict) {
    if (!root || !dict) return;
    var els, i, k;

    els = root.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      k = els[i].getAttribute('data-i18n');
      els[i].textContent = tDict(dict, k);
    }

    els = root.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < els.length; i++) {
      k = els[i].getAttribute('data-i18n-html');
      els[i].innerHTML = tDict(dict, k);
    }

    els = root.querySelectorAll('[data-i18n-placeholder]');
    for (i = 0; i < els.length; i++) {
      k = els[i].getAttribute('data-i18n-placeholder');
      els[i].setAttribute('placeholder', tDict(dict, k));
    }

    els = root.querySelectorAll('[data-i18n-title]');
    for (i = 0; i < els.length; i++) {
      k = els[i].getAttribute('data-i18n-title');
      els[i].setAttribute('title', tDict(dict, k));
    }

    els = root.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) {
      k = els[i].getAttribute('data-i18n-aria');
      els[i].setAttribute('aria-label', tDict(dict, k));
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    var container = document.getElementById('toastContainer');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2000);
  }

  function copyText(text, successMsg) {
    if (!text) return;
    var msg = successMsg || appText('copyOk');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(msg);
      }).catch(function () {
        fallbackCopy(text, msg);
      });
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.top = '0';
    ta.style.left = '-100vw';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast(msg);
    } catch (e) {
      showToast(appText('copyFail'));
    }
    document.body.removeChild(ta);
  }

  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    var units = ['B', 'KB', 'MB', 'GB', 'TB'];
    var i = Math.floor(Math.log(bytes) / Math.log(1024));
    if (i >= units.length) i = units.length - 1;
    var val = bytes / Math.pow(1024, i);
    return (i === 0 ? val : val.toFixed(2)) + ' ' + units[i];
  }

  function isValidLayout(layoutId) {
    for (var i = 0; i < LAYOUT_OPTIONS.length; i++) {
      if (LAYOUT_OPTIONS[i].id === layoutId) return true;
    }
    return false;
  }

  function getToolLayout(toolId) {
    var configured = TOOLBOX_CONFIG.toolLayouts[toolId];
    if (isValidLayout(configured)) return configured;
    var tool = toolMap[toolId];
    if (tool && isValidLayout(tool.defaultLayout)) return tool.defaultLayout;
    return 'left';
  }

  function setToolLayout(toolId, layoutId) {
    if (!isValidLayout(layoutId)) return;
    TOOLBOX_CONFIG.toolLayouts[toolId] = layoutId;
    var rec = mountedTools[toolId];
    if (!rec || !rec.el) return;
    var activeWb = rec.el.querySelector('.tool-workbench');
    if (activeWb) {
      activeWb.setAttribute('data-layout', layoutId);
    }
    var switcher = rec.el.querySelector('.js-layout-switcher');
    if (switcher) {
      var btns = switcher.querySelectorAll('.layout-btn');
      for (var i = 0; i < btns.length; i++) {
        var active = btns[i].getAttribute('data-layout-opt') === layoutId;
        btns[i].classList.toggle('active', active);
        btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }
  }

  function buildLayoutSwitcherHtml(toolId, currentLayout) {
    return (
      '<div class="layout-switcher js-layout-switcher" data-tool-id="' + escapeHtml(toolId) + '" role="group" aria-label="' + escapeHtml(appText('layoutAria')) + '">' +
        LAYOUT_OPTIONS.map(function (opt) {
          var isActive = opt.id === currentLayout;
          var label = isEn() ? opt.labelEn : opt.label;
          var title = isEn() ? opt.titleEn : opt.title;
          return (
            '<button type="button" class="layout-btn' + (isActive ? ' active' : '') + '" ' +
              'data-layout-opt="' + escapeHtml(opt.id) + '" ' +
              'title="' + escapeHtml(title) + '" ' +
              'aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
              opt.icon +
              '<span>' + escapeHtml(label) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>'
    );
  }

  function setupLayout(toolId, slotEl, workbenchEl) {
    if (!workbenchEl) return;
    var currentLayout = getToolLayout(toolId);
    workbenchEl.setAttribute('data-tool-id', toolId);
    workbenchEl.setAttribute('data-layout', currentLayout);

    if (!slotEl) return;
    slotEl.innerHTML = buildLayoutSwitcherHtml(toolId, currentLayout);

    slotEl.querySelector('.js-layout-switcher').addEventListener('click', function (e) {
      var btn = e.target.closest('.layout-btn');
      if (!btn) return;
      var nextLayout = btn.getAttribute('data-layout-opt');
      setToolLayout(toolId, nextLayout);
    });
  }

  function refreshAllLayoutSwitchers() {
    var switchers = document.querySelectorAll('#viewContainer .js-layout-switcher');
    for (var s = 0; s < switchers.length; s++) {
      var switcher = switchers[s];
      switcher.setAttribute('aria-label', appText('layoutAria'));
      var btns = switcher.querySelectorAll('.layout-btn');
      for (var i = 0; i < btns.length; i++) {
        var optId = btns[i].getAttribute('data-layout-opt');
        for (var j = 0; j < LAYOUT_OPTIONS.length; j++) {
          if (LAYOUT_OPTIONS[j].id === optId) {
            var opt = LAYOUT_OPTIONS[j];
            btns[i].setAttribute('title', isEn() ? opt.titleEn : opt.title);
            var span = btns[i].querySelector('span');
            if (span) span.textContent = isEn() ? opt.labelEn : opt.label;
            break;
          }
        }
      }
    }
  }

  function register(toolDef) {
    if (!toolDef || !toolDef.id || toolMap[toolDef.id]) return;
    var defaultLayout = isValidLayout(toolDef.defaultLayout) ? toolDef.defaultLayout : 'left';
    if (!TOOLBOX_CONFIG.toolLayouts[toolDef.id]) {
      TOOLBOX_CONFIG.toolLayouts[toolDef.id] = defaultLayout;
    }
    var normalized = {
      id: toolDef.id,
      name: toolDef.name || toolDef.id,
      subtitle: toolDef.subtitle || toolDef.category || '',
      category: toolDef.category || '',
      description: toolDef.description || '',
      i18n: toolDef.i18n || null,
      keywords: Array.isArray(toolDef.keywords) ? toolDef.keywords : [],
      icon: toolDef.icon || DEFAULT_TOOL_ICON,
      defaultLayout: defaultLayout,
      mount: toolDef.mount
    };
    tools.push(normalized);
    toolMap[normalized.id] = normalized;
    if (booted) renderToolSidebar();
  }

  // 昼夜模式与多套 UI 风格切换（仅驻留当前页面内存，不写入本地存储）
  var activeUiTheme = TOOLBOX_CONFIG.defaultTheme || 'soft';

  function findThemeDef(id) {
    for (var i = 0; i < UI_THEMES.length; i++) {
      if (UI_THEMES[i].id === id) return UI_THEMES[i];
    }
    return UI_THEMES[0];
  }

  function closeAllMenus() {
    var pickers = document.querySelectorAll('.js-theme-picker, .js-lang-picker');
    for (var i = 0; i < pickers.length; i++) {
      pickers[i].classList.remove('open');
      var trigger = pickers[i].querySelector('.js-style-trigger, .js-lang-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    }
  }

  function applyUiTheme(themeId) {
    var def = findThemeDef(themeId);
    activeUiTheme = def.id;
    document.body.setAttribute('data-ui', def.id);

    var themeName = isEn() ? def.nameEn : def.name;
    var nameEls = document.querySelectorAll('.js-active-theme-name');
    for (var i = 0; i < nameEls.length; i++) {
      nameEls[i].textContent = themeName;
    }

    var swatchEls = document.querySelectorAll('.js-active-swatch');
    for (var j = 0; j < swatchEls.length; j++) {
      swatchEls[j].style.background = def.swatchAccent;
    }

    var optEls = document.querySelectorAll('.js-theme-menu .theme-option');
    for (var k = 0; k < optEls.length; k++) {
      var isSelected = optEls[k].getAttribute('data-theme-id') === def.id;
      optEls[k].classList.toggle('active', isSelected);
      optEls[k].setAttribute('aria-checked', isSelected ? 'true' : 'false');
    }
  }

  function renderLangMenus() {
    var menuHtml = LANG_OPTIONS.map(function (opt) {
      var isSelected = opt.id === activeLang;
      return (
        '<button type="button" class="theme-option' + (isSelected ? ' active' : '') + '" role="menuitemradio" aria-checked="' + (isSelected ? 'true' : 'false') + '" data-lang-id="' + escapeHtml(opt.id) + '">' +
          '<span class="lang-badge" aria-hidden="true">' + escapeHtml(opt.badge) + '</span>' +
          '<span class="theme-opt-text">' +
            '<span class="theme-opt-name">' + escapeHtml(opt.name) + '</span>' +
            '<span class="theme-opt-desc">' + escapeHtml(opt.desc) + '</span>' +
          '</span>' +
          CHECK_ICON +
        '</button>'
      );
    }).join('');

    var menus = document.querySelectorAll('.js-lang-menu');
    for (var i = 0; i < menus.length; i++) {
      menus[i].setAttribute('aria-label', appText('langMenuAria'));
      menus[i].innerHTML = menuHtml;
    }
  }

  function syncLangMenus() {
    var menus = document.querySelectorAll('.js-lang-menu');
    for (var i = 0; i < menus.length; i++) {
      menus[i].setAttribute('aria-label', appText('langMenuAria'));
    }
    var optEls = document.querySelectorAll('.js-lang-menu .theme-option');
    for (var k = 0; k < optEls.length; k++) {
      var isSelected = optEls[k].getAttribute('data-lang-id') === activeLang;
      optEls[k].classList.toggle('active', isSelected);
      optEls[k].setAttribute('aria-checked', isSelected ? 'true' : 'false');
    }
  }

  function renderThemeMenus() {
    var menuHtml = UI_THEMES.map(function (t) {
      var name = isEn() ? t.nameEn : t.name;
      var desc = isEn() ? t.descEn : t.desc;
      return (
        '<button type="button" class="theme-option" role="menuitemradio" aria-checked="false" data-theme-id="' + escapeHtml(t.id) + '">' +
          '<span class="theme-swatch" style="background:' + escapeHtml(t.swatchBg) + ';">' +
            '<span class="theme-swatch-dot" style="background:' + escapeHtml(t.swatchAccent) + ';"></span>' +
          '</span>' +
          '<span class="theme-opt-text">' +
            '<span class="theme-opt-name">' + escapeHtml(name) + '</span>' +
            '<span class="theme-opt-desc">' + escapeHtml(desc) + '</span>' +
          '</span>' +
          CHECK_ICON +
        '</button>'
      );
    }).join('');

    var menus = document.querySelectorAll('.js-theme-menu');
    for (var i = 0; i < menus.length; i++) {
      menus[i].setAttribute('aria-label', appText('styleMenuAria'));
      menus[i].innerHTML = menuHtml;
    }
  }

  function isMobileSidebarViewport() {
    return typeof window !== 'undefined' && window.innerWidth <= 900;
  }

  function closeMobileDrawer() {
    document.body.classList.remove('sidebar-drawer-open');
    syncSidebarToggleAria();
  }

  function syncSidebarToggleAria() {
    var btn = document.getElementById('sidebarToggleBtn');
    if (!btn) return;
    var expanded = isMobileSidebarViewport()
      ? document.body.classList.contains('sidebar-drawer-open')
      : !document.body.classList.contains('sidebar-collapsed');
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function renderToolSidebar() {
    var nav = document.getElementById('sidebarNav');
    if (!nav) return;
    nav.setAttribute('aria-label', appText('toolsListAria'));
    nav.innerHTML = tools.map(function (t) {
      var name = toolText(t, 'name');
      var isActive = t.id === currentToolId;
      return (
        '<a href="#' + encodeURIComponent(t.id) + '" class="sidebar-link' + (isActive ? ' active' : '') + '"' +
          ' data-tool-id="' + escapeHtml(t.id) + '"' +
          ' title="' + escapeHtml(name) + '"' +
          (isActive ? ' aria-current="page"' : '') + '>' +
          '<span class="sidebar-item-icon" aria-hidden="true">' + t.icon + '</span>' +
          '<span class="sidebar-item-label">' + escapeHtml(name) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  function syncSidebarActive() {
    var links = document.querySelectorAll('#sidebarNav .sidebar-link');
    for (var i = 0; i < links.length; i++) {
      var isActive = links[i].getAttribute('data-tool-id') === currentToolId;
      links[i].classList.toggle('active', isActive);
      if (isActive) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
  }

  function syncChromeLang() {
    document.documentElement.setAttribute('lang', activeLang);

    var langLabels = document.querySelectorAll('.js-lang-label');
    for (var i = 0; i < langLabels.length; i++) {
      langLabels[i].textContent = appText('langSwitchBtn');
    }

    var langBtns = document.querySelectorAll('.js-lang-trigger');
    for (var j = 0; j < langBtns.length; j++) {
      langBtns[j].setAttribute('title', appText('langToggleTitle'));
      langBtns[j].setAttribute('aria-label', appText('langToggleTitle'));
    }

    var styleTriggers = document.querySelectorAll('.js-style-trigger');
    for (var k = 0; k < styleTriggers.length; k++) {
      styleTriggers[k].setAttribute('title', appText('styleTriggerTitle'));
    }

    var themeBtns = document.querySelectorAll('.js-theme-toggle');
    for (var m = 0; m < themeBtns.length; m++) {
      themeBtns[m].setAttribute('title', appText('themeToggleTitle'));
      themeBtns[m].setAttribute('aria-label', appText('themeToggleTitle'));
    }

    var topbarBack = document.querySelector('.topbar-back');
    if (topbarBack) {
      topbarBack.setAttribute('title', appText('backHomeTitle'));
      topbarBack.setAttribute('aria-label', appText('backHomeTitle'));
      var backSpan = topbarBack.querySelector('span');
      if (backSpan) backSpan.textContent = appText('backHome');
    }

    var sidebarEl = document.getElementById('toolSidebar');
    if (sidebarEl) sidebarEl.setAttribute('aria-label', appText('sidebarAria'));

    var sbHeading = document.querySelector('.js-sidebar-heading');
    if (sbHeading) sbHeading.textContent = appText('sidebarHeading');

    var sbHome = document.querySelector('.js-sidebar-home');
    if (sbHome) sbHome.setAttribute('title', appText('backHomeTitle'));

    var sbHomeLabel = document.querySelector('.js-sidebar-home-label');
    if (sbHomeLabel) sbHomeLabel.textContent = appText('sidebarHome');

    var sbToggle = document.getElementById('sidebarToggleBtn');
    if (sbToggle) {
      sbToggle.setAttribute('title', appText('sidebarToggleTitle'));
      sbToggle.setAttribute('aria-label', appText('sidebarToggleTitle'));
    }

    var sbClose = document.querySelector('.js-sidebar-close');
    if (sbClose) {
      sbClose.setAttribute('title', appText('sidebarCloseTitle'));
      sbClose.setAttribute('aria-label', appText('sidebarCloseTitle'));
    }

    renderToolSidebar();
    syncLangMenus();
    renderThemeMenus();
    applyUiTheme(activeUiTheme);
    refreshAllLayoutSwitchers();
  }

  function setLang(nextLang) {
    var normalized = nextLang === 'en' ? 'en' : 'zh-CN';
    if (normalized === activeLang) return;
    activeLang = normalized;
    syncChromeLang();

    if (homeHostEl) {
      renderHome(homeHostEl);
    }

    for (var id in mountedTools) {
      if (Object.prototype.hasOwnProperty.call(mountedTools, id)) {
        var rec = mountedTools[id];
        if (rec && typeof rec.langUpdater === 'function') {
          rec.langUpdater(activeLang);
        }
      }
    }

    var tool = currentToolId ? toolMap[currentToolId] : null;
    if (!tool) {
      document.title = appText('siteTitle');
      return;
    }

    var tName = toolText(tool, 'name');
    document.title = tName + ' · ' + appText('siteTitle');
    var topbarToolName = document.getElementById('topbarToolName');
    if (topbarToolName) topbarToolName.textContent = tName;
  }

  function initTheme() {
    var currentHour = new Date().getHours();
    if (currentHour >= 18 || currentHour < 6) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }

    renderLangMenus();
    syncChromeLang();

    var langPickers = document.querySelectorAll('.js-lang-picker');
    for (var l = 0; l < langPickers.length; l++) {
      (function (picker) {
        var trigger = picker.querySelector('.js-lang-trigger');
        var menu = picker.querySelector('.js-lang-menu');
        if (!trigger || !menu) return;

        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          var willOpen = !picker.classList.contains('open');
          closeAllMenus();
          if (willOpen) {
            picker.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });

        menu.addEventListener('click', function (e) {
          var opt = e.target.closest('.theme-option');
          if (!opt) return;
          var nextLang = opt.getAttribute('data-lang-id');
          setLang(nextLang);
          closeAllMenus();
        });
      })(langPickers[l]);
    }

    var toggles = document.querySelectorAll('.js-theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', function () {
        document.body.classList.toggle('dark-mode');
      });
    }

    var pickers = document.querySelectorAll('.js-theme-picker');
    for (var j = 0; j < pickers.length; j++) {
      (function (picker) {
        var trigger = picker.querySelector('.js-style-trigger');
        var menu = picker.querySelector('.js-theme-menu');
        if (!trigger || !menu) return;

        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          var willOpen = !picker.classList.contains('open');
          closeAllMenus();
          if (willOpen) {
            picker.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });

        menu.addEventListener('click', function (e) {
          var opt = e.target.closest('.theme-option');
          if (!opt) return;
          var nextId = opt.getAttribute('data-theme-id');
          applyUiTheme(nextId);
          closeAllMenus();
        });
      })(pickers[j]);
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.js-theme-picker, .js-lang-picker')) {
        closeAllMenus();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllMenus();
        closeMobileDrawer();
      }
    });

    var sbToggleBtn = document.getElementById('sidebarToggleBtn');
    if (sbToggleBtn) {
      sbToggleBtn.addEventListener('click', function () {
        closeAllMenus();
        if (isMobileSidebarViewport()) {
          document.body.classList.toggle('sidebar-drawer-open');
        } else {
          document.body.classList.toggle('sidebar-collapsed');
        }
        syncSidebarToggleAria();
      });
    }

    var sbCloseBtn = document.querySelector('.js-sidebar-close');
    if (sbCloseBtn) {
      sbCloseBtn.addEventListener('click', closeMobileDrawer);
    }

    var sbBackdrop = document.getElementById('sidebarBackdrop');
    if (sbBackdrop) {
      sbBackdrop.addEventListener('click', closeMobileDrawer);
    }

    var sbNav = document.getElementById('sidebarNav');
    if (sbNav) {
      sbNav.addEventListener('click', function (e) {
        if (e.target.closest('.sidebar-link')) {
          closeMobileDrawer();
        }
      });
    }

    window.addEventListener('resize', function () {
      if (!isMobileSidebarViewport() && document.body.classList.contains('sidebar-drawer-open')) {
        document.body.classList.remove('sidebar-drawer-open');
      }
      syncSidebarToggleAria();
    });

    syncSidebarToggleAria();
  }

  // 渲染新版首页导航门户（简洁品牌形象 + 独立间距微卡片网格）
  function renderHome(container) {
    var cardsHtml = tools.map(function (t) {
      var desc = toolText(t, 'description');
      var sub = toolText(t, 'subtitle');
      var name = toolText(t, 'name');
      var titleAttr = desc ? ' title="' + escapeHtml(desc) + '"' : '';
      var subHtml = sub
        ? '<span class="portal-tool-sub">' + escapeHtml(sub) + '</span>'
        : '';

      return (
        '<a href="#' + encodeURIComponent(t.id) + '" class="portal-tool-card"' + titleAttr + '>' +
          '<span class="portal-tool-icon" aria-hidden="true">' + t.icon + '</span>' +
          '<span class="portal-tool-meta">' +
            '<span class="portal-tool-name">' + escapeHtml(name) + '</span>' +
            subHtml +
          '</span>' +
          CHEVRON_ICON +
        '</a>'
      );
    }).join('');

    container.innerHTML =
      '<div class="home-portal">' +
        '<div class="portal-hero">' +
          '<div class="portal-avatar">' +
            '<img class="portal-image" src="./assets/portal.png" alt="' + escapeHtml(appText('siteTitle')) + '">' +
          '</div>' +
          '<h1 class="portal-title">' + escapeHtml(appText('siteTitle')) + '</h1>' +
          '<p class="portal-tagline">' + escapeHtml(appText('siteTagline')) + '</p>' +
        '</div>' +
        '<nav class="portal-tools" aria-label="' + escapeHtml(appText('toolsListAria')) + '">' +
          (cardsHtml || '<div class="portal-empty">' + escapeHtml(appText('emptyTools')) + '</div>') +
        '</nav>' +
      '</div>';
  }

  function deactivateCurrentTool() {
    if (currentToolId && mountedTools[currentToolId]) {
      var prev = mountedTools[currentToolId];
      prev.el.style.display = 'none';
      if (typeof prev.deactivate === 'function') {
        try { prev.deactivate(); } catch (e) {}
      }
    }
  }

  function disposeAllTools() {
    for (var id in mountedTools) {
      if (Object.prototype.hasOwnProperty.call(mountedTools, id)) {
        var rec = mountedTools[id];
        if (rec && typeof rec.cleanup === 'function') {
          try { rec.cleanup(); } catch (e) {}
        }
        if (rec && rec.el) {
          rec.el.innerHTML = '';
          if (rec.el.parentNode) {
            rec.el.parentNode.removeChild(rec.el);
          }
        }
      }
    }
    mountedTools = Object.create(null);
    currentToolId = null;
  }

  // 路由切换（Keep-Alive 内存保活：切工具保留数据，刷新/关闭标签页自动彻底销毁）
  function renderRoute() {
    closeAllMenus();
    closeMobileDrawer();

    var rawHash = (window.location.hash || '').replace(/^#/, '');
    var routeId = '';
    try { routeId = decodeURIComponent(rawHash); } catch (e) { routeId = rawHash; }

    var tool = toolMap[routeId];
    var container = document.getElementById('viewContainer');
    var topbarToolName = document.getElementById('topbarToolName');
    var topbarToolIcon = document.getElementById('topbarToolIcon');
    if (!container) return;

    if (!tool) {
      deactivateCurrentTool();
      currentToolId = null;
      document.title = appText('siteTitle');
      document.body.classList.remove('view-tool');
      document.body.classList.add('view-home');
      syncSidebarActive();

      if (!homeHostEl) {
        homeHostEl = document.createElement('div');
        homeHostEl.id = 'homeHost';
        homeHostEl.style.width = '100%';
        container.appendChild(homeHostEl);
      }
      renderHome(homeHostEl);
      homeHostEl.style.display = 'block';
      window.scrollTo(0, 0);
      return;
    }

    if (currentToolId && currentToolId !== tool.id) {
      deactivateCurrentTool();
    }
    if (homeHostEl) {
      homeHostEl.style.display = 'none';
    }

    currentToolId = tool.id;
    var tName = toolText(tool, 'name');
    document.title = tName + ' · ' + appText('siteTitle');
    document.body.classList.remove('view-home');
    document.body.classList.add('view-tool');
    syncSidebarActive();
    syncSidebarToggleAria();

    if (topbarToolName) topbarToolName.textContent = tName;
    if (topbarToolIcon) topbarToolIcon.innerHTML = tool.icon || '';

    var existing = mountedTools[tool.id];
    if (existing) {
      existing.el.style.display = 'flex';
      if (typeof existing.activate === 'function') {
        try { existing.activate(); } catch (e) {}
      }
      window.scrollTo(0, 0);
      return;
    }

    var mountNode = document.createElement('div');
    mountNode.className = 'tool-page tool-page--' + tool.id;
    mountNode.setAttribute('data-mounted-tool', tool.id);
    container.appendChild(mountNode);

    var rec = {
      el: mountNode,
      cleanup: null,
      langUpdater: null,
      activate: null,
      deactivate: null
    };
    mountedTools[tool.id] = rec;

    var cleanup;
    try {
      cleanup = tool.mount(mountNode, {
        escapeHtml: escapeHtml,
        copyText: copyText,
        showToast: showToast,
        formatBytes: formatBytes,
        getLang: getLang,
        isEn: isEn,
        t: tDict,
        applyI18n: applyI18n,
        isActive: function () {
          return currentToolId === tool.id;
        },
        onLangChange: function (fn) {
          rec.langUpdater = typeof fn === 'function' ? fn : null;
        },
        onActivate: function (fn) {
          rec.activate = typeof fn === 'function' ? fn : null;
        },
        onDeactivate: function (fn) {
          rec.deactivate = typeof fn === 'function' ? fn : null;
        },
        setupLayout: function (slotEl, workbenchEl) {
          setupLayout(tool.id, slotEl, workbenchEl);
        }
      });
    } catch (err) {
      delete mountedTools[tool.id];
      if (mountNode.parentNode) mountNode.parentNode.removeChild(mountNode);
      throw err;
    }

    if (typeof cleanup === 'function') {
      rec.cleanup = cleanup;
    }
    window.scrollTo(0, 0);
  }

  function boot() {
    if (booted) return;
    booted = true;
    initTheme();
    window.addEventListener('hashchange', renderRoute);
    window.addEventListener('pagehide', disposeAllTools);
    window.addEventListener('pageshow', function (e) {
      if (e && e.persisted) {
        renderRoute();
      }
    });
    renderRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.Toolbox = {
    config: TOOLBOX_CONFIG,
    layouts: LAYOUT_OPTIONS,
    themes: UI_THEMES,
    languages: LANG_OPTIONS,
    register: register,
    boot: boot,
    copyText: copyText,
    showToast: showToast,
    formatBytes: formatBytes,
    escapeHtml: escapeHtml,
    setTheme: applyUiTheme,
    getLang: getLang,
    setLang: setLang,
    getToolLayout: getToolLayout,
    setToolLayout: setToolLayout
  };
})();
