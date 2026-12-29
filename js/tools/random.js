(function () {
  'use strict';

  var CHAR_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var CHAR_LOWER = 'abcdefghijklmnopqrstuvwxyz';
  var CHAR_DIGITS = '0123456789';
  var CHAR_SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  var CHAR_HEX = '0123456789abcdef';
  var AMBIGUOUS_SET = '0Oo1lI';

  var DICT = {
    'zh-CN': {
      title: '随机字符生成',
      subtitle: '纯离线调用浏览器密码学随机源（CSPRNG）无偏生成强密码、API 密钥、Hex 令牌与 UUID v4，零上传零记录。',
      presetsLabel: '快捷预设',
      presetStrong: '强密码 (16位)',
      presetToken: '字母数字 (32位)',
      presetHex: 'Hex 密钥 (32位)',
      presetUuid: 'UUID v4',
      presetPin: '纯数字 (6位)',
      lengthLabel: '生成长度',
      lengthUuidFixed: 'UUID v4 固定 36 字符',
      countLabel: '生成数量',
      charsetLabel: '字符集选项',
      optUpper: '大写 A–Z',
      optLower: '小写 a–z',
      optDigits: '数字 0–9',
      optSymbols: '符号 !@#$...',
      optHexOnly: '十六进制 0–9a–f',
      optNoAmbig: '排除易混淆 (0O1lI)',
      optRequireEach: '每种至少包含 1 个',
      advToggle: '自定义 / 排除指定字符',
      customIncludeLabel: '额外包含字符（可单独使用）',
      customIncludePh: '例如 _-~ 或任意自定义字符...',
      customExcludeLabel: '排除指定字符',
      customExcludePh: '例如 引号 "\' 或 $`\\ 等...',
      generateBtn: '重新生成',
      resultsTitle: '生成结果',
      copyAll: '复制全部',
      copy: '复制',
      clickToCopy: '点击复制',
      entropyBits: '熵值 {bits} bit · {level}',
      strengthWeak: '较弱',
      strengthFair: '一般',
      strengthStrong: '强',
      strengthVeryStrong: '极强',
      poolSummary: '可用字符池 {pool} 个 · 密码学安全随机 (CSPRNG)',
      uuidSummary: 'RFC 4122 标准 v4 随机标识 · 密码学安全随机 (CSPRNG)',
      errEmptyPool: '当前可用字符池为空，请至少勾选一种字符集或减少排除字符。',
      errNoCrypto: '当前浏览器环境不支持密码学安全随机数 API (crypto.getRandomValues)。',
      copiedOne: '已复制到剪贴板',
      copiedAll: '已复制全部 {n} 条结果',
      nothingToCopy: '当前没有可复制的结果'
    },
    'en': {
      title: 'Random String Generator',
      subtitle: '100% offline unbiased CSPRNG generator for strong passwords, API tokens, Hex keys & UUID v4 — zero uploads or storage.',
      presetsLabel: 'Quick Presets',
      presetStrong: 'Password (16)',
      presetToken: 'Alphanumeric (32)',
      presetHex: 'Hex Key (32)',
      presetUuid: 'UUID v4',
      presetPin: 'Digits (6)',
      lengthLabel: 'Length',
      lengthUuidFixed: 'UUID v4 fixed 36 chars',
      countLabel: 'Count',
      charsetLabel: 'Character Sets',
      optUpper: 'Uppercase A–Z',
      optLower: 'Lowercase a–z',
      optDigits: 'Digits 0–9',
      optSymbols: 'Symbols !@#$...',
      optHexOnly: 'Hex 0–9a–f',
      optNoAmbig: 'Exclude Ambiguous (0O1lI)',
      optRequireEach: 'Include at least 1 per set',
      advToggle: 'Custom Include / Exclude',
      customIncludeLabel: 'Extra Characters (can be used alone)',
      customIncludePh: 'e.g. _-~ or any custom characters...',
      customExcludeLabel: 'Exclude Characters',
      customExcludePh: 'e.g. quotes "\' or $`\\ ...',
      generateBtn: 'Regenerate',
      resultsTitle: 'Generated Results',
      copyAll: 'Copy All',
      copy: 'Copy',
      clickToCopy: 'Click to copy',
      entropyBits: 'Entropy {bits} bits · {level}',
      strengthWeak: 'Weak',
      strengthFair: 'Fair',
      strengthStrong: 'Strong',
      strengthVeryStrong: 'Very Strong',
      poolSummary: 'Charset pool: {pool} chars · Cryptographically secure (CSPRNG)',
      uuidSummary: 'RFC 4122 Version 4 UUID · Cryptographically secure (CSPRNG)',
      errEmptyPool: 'Character pool is empty. Select at least one set or reduce excluded characters.',
      errNoCrypto: 'Web Crypto API (crypto.getRandomValues) is unavailable in this browser.',
      copiedOne: 'Copied to clipboard',
      copiedAll: 'Copied all {n} items',
      nothingToCopy: 'No result to copy yet'
    }
  };

  function toCodePointArray(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
        var next = str.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          out.push(str.slice(i, i + 2));
          i++;
          continue;
        }
      }
      out.push(str.charAt(i));
    }
    return out;
  }

  function dedupeChars(str, excludeMap) {
    var chars = toCodePointArray(str);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if ((excludeMap && excludeMap[ch]) || seen[ch]) continue;
      seen[ch] = true;
      out.push(ch);
    }
    return out;
  }

  function hasWebCrypto() {
    return typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function';
  }

  // 密码学无偏随机整数 [0, max)，使用拒绝采样消除取模偏差
  var randBuf = new Uint32Array(256);
  var randPos = randBuf.length;

  function nextUint32() {
    if (randPos >= randBuf.length) {
      window.crypto.getRandomValues(randBuf);
      randPos = 0;
    }
    return randBuf[randPos++];
  }

  function secureRandomInt(max) {
    if (max <= 1) return 0;
    var limit = Math.floor(0x100000000 / max) * max;
    var val;
    do {
      val = nextUint32();
    } while (val >= limit);
    return val % max;
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = secureRandomInt(i + 1);
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function generateUuidV4() {
    if (typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = [];
    for (var i = 0; i < 16; i++) {
      hex.push((bytes[i] < 16 ? '0' : '') + bytes[i].toString(16));
    }
    return (
      hex.slice(0, 4).join('') + '-' +
      hex.slice(4, 6).join('') + '-' +
      hex.slice(6, 8).join('') + '-' +
      hex.slice(8, 10).join('') + '-' +
      hex.slice(10, 16).join('')
    );
  }

  window.Toolbox.register({
    id: 'random',
    name: '随机字符',
    subtitle: '强密码 · 密钥 · UUID',
    category: '加密与安全',
    defaultLayout: 'left',
    description: '基于浏览器密码学随机源（CSPRNG）离线无偏生成强密码、随机字符串、Hex 密钥与 UUID v4，支持批量生成与信息熵评估。',
    i18n: {
      en: {
        name: 'Random Generator',
        subtitle: 'Passwords · Tokens · UUID',
        description: 'Unbiased offline CSPRNG generator for strong passwords, random strings, Hex tokens, and UUID v4 with entropy calculation.'
      }
    },
    keywords: ['random', 'password', 'token', 'uuid', 'secret', 'key', '随机', '密码', '密钥', '字符'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line><polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line><line x1="4" y1="4" x2="9" y2="9"></line></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };

      var state = {
        mode: 'charset',     // 'charset' | 'uuid'
        preset: 'strong',    // 'strong' | 'token' | 'hex' | 'uuid' | 'pin' | ''
        length: 16,
        count: 1,
        upper: true,
        lower: true,
        digits: true,
        symbols: true,
        hexOnly: false,
        noAmbig: false,
        requireEach: true,
        advOpen: false,
        customInclude: '',
        customExclude: '',
        results: [],
        poolSize: 0,
        entropyBits: 0,
        errorKey: ''
      };

      container.innerHTML =
        '<div class="tool-head">' +
          '<div class="tool-head-main">' +
            '<h1 data-i18n="title"></h1>' +
            '<p data-i18n="subtitle"></p>' +
          '</div>' +
          '<div class="tool-head-actions js-layout-slot"></div>' +
        '</div>' +

        '<div class="tool-workbench" id="randWorkbench">' +
          '<div class="workbench-pane pane-input">' +
            '<div class="wb-card">' +
              '<div class="rand-block">' +
                '<span class="field-label" data-i18n="presetsLabel"></span>' +
                '<div class="rand-presets" id="randPresets">' +
                  '<button type="button" class="btn btn-sm rand-preset-btn active" data-preset="strong" data-i18n="presetStrong"></button>' +
                  '<button type="button" class="btn btn-sm rand-preset-btn" data-preset="token" data-i18n="presetToken"></button>' +
                  '<button type="button" class="btn btn-sm rand-preset-btn" data-preset="hex" data-i18n="presetHex"></button>' +
                  '<button type="button" class="btn btn-sm rand-preset-btn" data-preset="uuid" data-i18n="presetUuid"></button>' +
                  '<button type="button" class="btn btn-sm rand-preset-btn" data-preset="pin" data-i18n="presetPin"></button>' +
                '</div>' +
              '</div>' +

              '<div class="rand-block">' +
                '<div class="field-head">' +
                  '<label class="field-label" for="randLenInput" data-i18n="lengthLabel"></label>' +
                  '<span class="field-meta" id="randLenMeta"></span>' +
                '</div>' +
                '<div class="rand-range-row">' +
                  '<input type="range" id="randLenSlider" class="rand-slider" min="4" max="128" value="16">' +
                  '<input type="number" id="randLenInput" class="input mono rand-num-inp" min="1" max="512" value="16">' +
                '</div>' +
              '</div>' +

              '<div class="rand-block">' +
                '<div class="field-head">' +
                  '<label class="field-label" for="randCountInput" data-i18n="countLabel"></label>' +
                '</div>' +
                '<div class="rand-count-row">' +
                  '<div class="tabs tabs-sm" id="randCountQuick">' +
                    '<button type="button" class="tab-btn active" data-cnt="1">1</button>' +
                    '<button type="button" class="tab-btn" data-cnt="5">5</button>' +
                    '<button type="button" class="tab-btn" data-cnt="10">10</button>' +
                    '<button type="button" class="tab-btn" data-cnt="20">20</button>' +
                  '</div>' +
                  '<input type="number" id="randCountInput" class="input mono rand-num-inp" min="1" max="100" value="1">' +
                '</div>' +
              '</div>' +

              '<div class="rand-block" id="randCharsetBlock">' +
                '<span class="field-label" data-i18n="charsetLabel"></span>' +
                '<div class="check-group" id="randCheckGroup">' +
                  '<label class="chip-check"><input type="checkbox" id="optUpper" checked><span data-i18n="optUpper"></span></label>' +
                  '<label class="chip-check"><input type="checkbox" id="optLower" checked><span data-i18n="optLower"></span></label>' +
                  '<label class="chip-check"><input type="checkbox" id="optDigits" checked><span data-i18n="optDigits"></span></label>' +
                  '<label class="chip-check"><input type="checkbox" id="optSymbols" checked><span data-i18n="optSymbols"></span></label>' +
                  '<label class="chip-check"><input type="checkbox" id="optHexOnly"><span data-i18n="optHexOnly"></span></label>' +
                '</div>' +
                '<div class="check-group" style="margin-top:0.65vh;">' +
                  '<label class="chip-check"><input type="checkbox" id="optNoAmbig"><span data-i18n="optNoAmbig"></span></label>' +
                  '<label class="chip-check"><input type="checkbox" id="optRequireEach" checked><span data-i18n="optRequireEach"></span></label>' +
                '</div>' +

                '<div style="margin-top:1vh;">' +
                  '<button type="button" class="btn btn-sm" id="randAdvToggle" aria-expanded="false" data-i18n="advToggle"></button>' +
                '</div>' +

                '<div class="rand-adv-box" id="randAdvBox">' +
                  '<div class="rand-adv-field">' +
                    '<label class="field-label" for="randCustomInclude" data-i18n="customIncludeLabel"></label>' +
                    '<input type="text" id="randCustomInclude" class="input mono" data-i18n-placeholder="customIncludePh" autocomplete="off" spellcheck="false">' +
                  '</div>' +
                  '<div class="rand-adv-field">' +
                    '<label class="field-label" for="randCustomExclude" data-i18n="customExcludeLabel"></label>' +
                    '<input type="text" id="randCustomExclude" class="input mono" data-i18n-placeholder="customExcludePh" autocomplete="off" spellcheck="false">' +
                  '</div>' +
                '</div>' +
              '</div>' +

              '<div class="rand-gen-foot">' +
                '<button type="button" class="btn btn-primary rand-gen-btn" id="randGenerateBtn">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.05em;height:1.05em;" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>' +
                  '<span data-i18n="generateBtn"></span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="workbench-pane pane-output">' +
            '<div class="wb-card">' +
              '<div class="wb-card-header">' +
                '<div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">' +
                  '<span class="wb-card-title" data-i18n="resultsTitle"></span>' +
                  '<span class="rand-entropy-badge" id="randEntropyBadge" style="display:none;"></span>' +
                '</div>' +
                '<div class="hash-output-actions">' +
                  '<button type="button" class="btn btn-sm" id="randRegenTopBtn" data-i18n="generateBtn"></button>' +
                  '<button type="button" class="btn btn-sm btn-copy" id="randCopyAllBtn" data-i18n="copyAll"></button>' +
                '</div>' +
              '</div>' +

              '<div class="rand-output-stage" id="randOutputStage"></div>' +
              '<div class="rand-summary-foot" id="randSummaryFoot"></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      helpers.applyI18n(container, DICT);
      helpers.setupLayout(
        container.querySelector('.js-layout-slot'),
        container.querySelector('#randWorkbench')
      );

      var presetsEl = container.querySelector('#randPresets');
      var lenSlider = container.querySelector('#randLenSlider');
      var lenInput = container.querySelector('#randLenInput');
      var lenMeta = container.querySelector('#randLenMeta');
      var countQuick = container.querySelector('#randCountQuick');
      var countInput = container.querySelector('#randCountInput');
      var charsetBlock = container.querySelector('#randCharsetBlock');
      var optUpper = container.querySelector('#optUpper');
      var optLower = container.querySelector('#optLower');
      var optDigits = container.querySelector('#optDigits');
      var optSymbols = container.querySelector('#optSymbols');
      var optHexOnly = container.querySelector('#optHexOnly');
      var optNoAmbig = container.querySelector('#optNoAmbig');
      var optRequireEach = container.querySelector('#optRequireEach');
      var advToggle = container.querySelector('#randAdvToggle');
      var advBox = container.querySelector('#randAdvBox');
      var customIncludeInp = container.querySelector('#randCustomInclude');
      var customExcludeInp = container.querySelector('#randCustomExclude');
      var entropyBadge = container.querySelector('#randEntropyBadge');
      var copyAllBtn = container.querySelector('#randCopyAllBtn');
      var outputStage = container.querySelector('#randOutputStage');
      var summaryFoot = container.querySelector('#randSummaryFoot');

      function syncControlsUi() {
        var isUuid = state.mode === 'uuid';
        lenSlider.disabled = isUuid;
        lenInput.disabled = isUuid;
        lenSlider.value = String(Math.min(128, Math.max(4, state.length)));
        lenInput.value = String(state.length);
        lenMeta.textContent = isUuid ? t('lengthUuidFixed') : '';

        countInput.value = String(state.count);
        countQuick.querySelectorAll('[data-cnt]').forEach(function (b) {
          b.classList.toggle('active', parseInt(b.getAttribute('data-cnt'), 10) === state.count);
        });

        presetsEl.querySelectorAll('[data-preset]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-preset') === state.preset);
        });

        optUpper.checked = state.upper;
        optLower.checked = state.lower;
        optDigits.checked = state.digits;
        optSymbols.checked = state.symbols;
        optHexOnly.checked = state.hexOnly;
        optNoAmbig.checked = state.noAmbig;
        optRequireEach.checked = state.requireEach;

        charsetBlock.style.opacity = isUuid ? '0.48' : '1';
        charsetBlock.style.pointerEvents = isUuid ? 'none' : 'auto';
      }

      function buildCharsetGroups() {
        var excludeMap = Object.create(null);
        if (state.noAmbig) {
          var amb = toCodePointArray(AMBIGUOUS_SET);
          for (var a = 0; a < amb.length; a++) excludeMap[amb[a]] = true;
        }
        if (state.customExclude) {
          var exc = toCodePointArray(state.customExclude);
          for (var e = 0; e < exc.length; e++) excludeMap[exc[e]] = true;
        }

        var groups = [];
        if (state.hexOnly) {
          var hg = dedupeChars(CHAR_HEX, excludeMap);
          if (hg.length > 0) groups.push(hg);
        } else {
          if (state.upper) {
            var ug = dedupeChars(CHAR_UPPER, excludeMap);
            if (ug.length > 0) groups.push(ug);
          }
          if (state.lower) {
            var lg = dedupeChars(CHAR_LOWER, excludeMap);
            if (lg.length > 0) groups.push(lg);
          }
          if (state.digits) {
            var dg = dedupeChars(CHAR_DIGITS, excludeMap);
            if (dg.length > 0) groups.push(dg);
          }
          if (state.symbols) {
            var sg = dedupeChars(CHAR_SYMBOLS, excludeMap);
            if (sg.length > 0) groups.push(sg);
          }
        }

        if (state.customInclude) {
          var cg = dedupeChars(state.customInclude, excludeMap);
          if (cg.length > 0) groups.push(cg);
        }

        var pool = dedupeChars(
          groups.map(function (g) { return g.join(''); }).join(''),
          excludeMap
        );

        return { groups: groups, pool: pool };
      }

      function generateOneFromPool(groups, pool, len) {
        var out = [];
        if (state.requireEach && groups.length > 1 && len >= groups.length) {
          for (var g = 0; g < groups.length; g++) {
            var grp = groups[g];
            out.push(grp[secureRandomInt(grp.length)]);
          }
        }
        while (out.length < len) {
          out.push(pool[secureRandomInt(pool.length)]);
        }
        if (state.requireEach && groups.length > 1 && len >= groups.length) {
          shuffleArray(out);
        }
        return out.join('');
      }

      function generate() {
        state.errorKey = '';
        state.results = [];

        if (!hasWebCrypto()) {
          state.errorKey = 'errNoCrypto';
          state.poolSize = 0;
          state.entropyBits = 0;
          renderOutput();
          return;
        }

        var cnt = Math.max(1, Math.min(100, state.count));
        if (state.mode === 'uuid') {
          for (var u = 0; u < cnt; u++) {
            state.results.push(generateUuidV4());
          }
          state.poolSize = 16;
          state.entropyBits = 122;
          renderOutput();
          return;
        }

        var built = buildCharsetGroups();
        if (built.pool.length === 0) {
          state.errorKey = 'errEmptyPool';
          state.poolSize = 0;
          state.entropyBits = 0;
          renderOutput();
          return;
        }

        var len = Math.max(1, Math.min(512, state.length));
        for (var i = 0; i < cnt; i++) {
          state.results.push(generateOneFromPool(built.groups, built.pool, len));
        }

        state.poolSize = built.pool.length;
        state.entropyBits = built.pool.length > 1
          ? (len * (Math.log(built.pool.length) / Math.LN2))
          : 0;

        renderOutput();
      }

      function renderOutput() {
        if (state.errorKey) {
          entropyBadge.style.display = 'none';
          copyAllBtn.disabled = true;
          summaryFoot.textContent = '';
          outputStage.innerHTML = '<div class="empty-state" style="color:var(--t-danger);">' + helpers.escapeHtml(t(state.errorKey)) + '</div>';
          return;
        }

        copyAllBtn.disabled = state.results.length === 0;

        // 熵值与强度等级徽章
        var bits = state.entropyBits;
        var levelKey = 'strengthWeak';
        var levelCls = 'is-weak';
        if (bits >= 90) { levelKey = 'strengthVeryStrong'; levelCls = 'is-vstrong'; }
        else if (bits >= 60) { levelKey = 'strengthStrong'; levelCls = 'is-strong'; }
        else if (bits >= 40) { levelKey = 'strengthFair'; levelCls = 'is-fair'; }

        entropyBadge.className = 'rand-entropy-badge ' + levelCls;
        entropyBadge.textContent = t('entropyBits', { bits: bits.toFixed(1), level: t(levelKey) });
        entropyBadge.style.display = 'inline-flex';

        summaryFoot.textContent = state.mode === 'uuid'
          ? t('uuidSummary')
          : t('poolSummary', { pool: state.poolSize });

        var copyLabel = helpers.escapeHtml(t('copy'));
        var clickTitle = helpers.escapeHtml(t('clickToCopy'));

        if (state.results.length === 1) {
          var singleVal = state.results[0];
          outputStage.innerHTML =
            '<div class="rand-hero-wrap">' +
              '<button type="button" class="rand-hero-value mono js-rand-copy" data-idx="0" title="' + clickTitle + '">' +
                helpers.escapeHtml(singleVal) +
              '</button>' +
              '<button type="button" class="btn btn-primary rand-hero-copy js-rand-copy" data-idx="0">' +
                copyLabel +
              '</button>' +
            '</div>';
        } else {
          outputStage.innerHTML =
            '<div class="rand-list">' +
              state.results.map(function (val, idx) {
                return (
                  '<div class="rand-row">' +
                    '<span class="rand-row-idx mono">#' + (idx + 1) + '</span>' +
                    '<button type="button" class="rand-row-val mono js-rand-copy" data-idx="' + idx + '" title="' + clickTitle + '">' +
                      helpers.escapeHtml(val) +
                    '</button>' +
                    '<button type="button" class="btn btn-sm btn-copy js-rand-copy" data-idx="' + idx + '">' +
                      copyLabel +
                    '</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>';
        }
      }

      function applyPreset(name) {
        state.preset = name;
        state.mode = 'charset';
        state.hexOnly = false;
        if (name === 'strong') {
          state.length = 16;
          state.upper = true; state.lower = true; state.digits = true; state.symbols = true;
          state.requireEach = true;
        } else if (name === 'token') {
          state.length = 32;
          state.upper = true; state.lower = true; state.digits = true; state.symbols = false;
          state.requireEach = true;
        } else if (name === 'hex') {
          state.length = 32;
          state.hexOnly = true;
          state.upper = false; state.lower = false; state.digits = false; state.symbols = false;
          state.requireEach = false;
        } else if (name === 'uuid') {
          state.mode = 'uuid';
          state.length = 36;
        } else if (name === 'pin') {
          state.length = 6;
          state.upper = false; state.lower = false; state.digits = true; state.symbols = false;
          state.requireEach = false;
        }
        syncControlsUi();
        generate();
      }

      // ---- Event Bindings ----
      presetsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-preset]');
        if (!btn) return;
        applyPreset(btn.getAttribute('data-preset'));
      });

      lenSlider.addEventListener('input', function () {
        state.preset = '';
        state.length = parseInt(lenSlider.value, 10) || 16;
        syncControlsUi();
        generate();
      });

      lenInput.addEventListener('input', function () {
        var v = parseInt(lenInput.value, 10);
        if (!isNaN(v) && v >= 1) {
          state.preset = '';
          state.length = Math.min(512, v);
          lenSlider.value = String(Math.min(128, Math.max(4, state.length)));
          presetsEl.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.remove('active'); });
          generate();
        }
      });

      countQuick.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-cnt]');
        if (!btn) return;
        state.count = parseInt(btn.getAttribute('data-cnt'), 10) || 1;
        syncControlsUi();
        generate();
      });

      countInput.addEventListener('input', function () {
        var v = parseInt(countInput.value, 10);
        if (!isNaN(v) && v >= 1) {
          state.count = Math.min(100, v);
          countQuick.querySelectorAll('[data-cnt]').forEach(function (b) {
            b.classList.toggle('active', parseInt(b.getAttribute('data-cnt'), 10) === state.count);
          });
          generate();
        }
      });

      function onCharsetChange(changedEl) {
        state.preset = '';
        state.mode = 'charset';
        if (changedEl === optHexOnly && optHexOnly.checked) {
          state.hexOnly = true;
          state.upper = false; state.lower = false; state.digits = false; state.symbols = false;
        } else {
          if (changedEl !== optHexOnly && changedEl && changedEl.checked) {
            state.hexOnly = false;
          } else if (changedEl === optHexOnly && !optHexOnly.checked) {
            state.hexOnly = false;
          }
          state.upper = optUpper.checked;
          state.lower = optLower.checked;
          state.digits = optDigits.checked;
          state.symbols = optSymbols.checked;
        }
        syncControlsUi();
        generate();
      }

      [optUpper, optLower, optDigits, optSymbols, optHexOnly].forEach(function (cb) {
        cb.addEventListener('change', function () { onCharsetChange(cb); });
      });

      optNoAmbig.addEventListener('change', function () {
        state.noAmbig = optNoAmbig.checked;
        generate();
      });

      optRequireEach.addEventListener('change', function () {
        state.requireEach = optRequireEach.checked;
        generate();
      });

      advToggle.addEventListener('click', function () {
        state.advOpen = !state.advOpen;
        advBox.classList.toggle('open', state.advOpen);
        advToggle.setAttribute('aria-expanded', state.advOpen ? 'true' : 'false');
      });

      customIncludeInp.addEventListener('input', function () {
        state.preset = '';
        state.customInclude = customIncludeInp.value;
        presetsEl.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.remove('active'); });
        generate();
      });

      customExcludeInp.addEventListener('input', function () {
        state.customExclude = customExcludeInp.value;
        generate();
      });

      container.querySelector('#randGenerateBtn').addEventListener('click', generate);
      container.querySelector('#randRegenTopBtn').addEventListener('click', generate);

      outputStage.addEventListener('click', function (e) {
        var btn = e.target.closest('.js-rand-copy');
        if (!btn) return;
        var idx = parseInt(btn.getAttribute('data-idx'), 10);
        if (!isNaN(idx) && state.results[idx] !== undefined) {
          helpers.copyText(state.results[idx], t('copiedOne'));
        }
      });

      copyAllBtn.addEventListener('click', function () {
        if (state.results.length === 0) {
          helpers.showToast(t('nothingToCopy'));
          return;
        }
        helpers.copyText(state.results.join('\n'), t('copiedAll', { n: state.results.length }));
      });

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        syncControlsUi();
        renderOutput();
      });

      syncControlsUi();
      generate();

      return function cleanup() {
        state.results = [];
        randBuf.fill(0);
        randPos = randBuf.length;
      };
    }
  });
})();
