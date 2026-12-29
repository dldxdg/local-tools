(function () {
  'use strict';

  var ALGORITHMS = [
    { id: 'md5', label: 'MD5', weight: 1, subtle: null, create: function (hmacKey) { return hmacKey !== null ? window.md5.hmac.create(hmacKey) : window.md5.create(); } },
    { id: 'sha1', label: 'SHA-1', weight: 2, subtle: 'SHA-1', create: function (hmacKey) { return hmacKey !== null ? window.sha1.hmac.create(hmacKey) : window.sha1.create(); } },
    { id: 'sha256', label: 'SHA-256', weight: 3, subtle: 'SHA-256', create: function (hmacKey) { return hmacKey !== null ? window.sha256.hmac.create(hmacKey) : window.sha256.create(); } },
    { id: 'sha384', label: 'SHA-384', weight: 5, subtle: 'SHA-384', create: function (hmacKey) { return hmacKey !== null ? window.sha384.hmac.create(hmacKey) : window.sha384.create(); } },
    { id: 'sha512', label: 'SHA-512', weight: 5, subtle: 'SHA-512', create: function (hmacKey) { return hmacKey !== null ? window.sha512.hmac.create(hmacKey) : window.sha512.create(); } }
  ];

  var CHUNK_SIZE = 2 * 1024 * 1024;           // 2 MB 双缓冲预读分块（降低主线程卡顿与峰值内存）
  var NATIVE_FAST_LIMIT = 64 * 1024 * 1024;   // <= 64 MB 启用 Web Crypto 原生 C++/硬件指令并行加速
  var WORKER_BYTES_THRESHOLD = 512 * 1024;    // > 512 KB 的纯 JS 计算（如 MD5）交给独立 Worker 线程
  var TEXT_DEBOUNCE_THRESHOLD = 8192;
  var textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

  var HEX_TABLE = [];
  for (var hx = 0; hx < 256; hx++) {
    HEX_TABLE[hx] = (hx < 16 ? '0' : '') + hx.toString(16);
  }

  var HAS_SUBTLE = Boolean(
    typeof window !== 'undefined' &&
    window.crypto &&
    window.crypto.subtle &&
    typeof window.crypto.subtle.digest === 'function' &&
    typeof window.crypto.subtle.importKey === 'function' &&
    typeof window.crypto.subtle.sign === 'function'
  );

  var workersAllowed = Boolean(
    typeof window !== 'undefined' &&
    typeof window.Worker === 'function' &&
    window.location &&
    window.location.protocol !== 'file:'
  );

  var DICT = {
    'zh-CN': {
      title: '哈希计算',
      subtitle: '自动识别文本与文件（支持全局 Ctrl+V 粘贴文本/截图/文件或拖拽），结合 Web Crypto 硬件加速与多核并行离线计算。',
      badgeIdle: '自动识别 · 文本 / 文件',
      badgeText: '已识别：文本',
      badgeFile: '已识别：文件',
      pickFileBtn: '选择文件',
      hmacMode: 'HMAC 密钥模式',
      hmacLabel: 'HMAC 密钥（UTF-8 文本）',
      hmacPlaceholder: '输入 HMAC 密钥...',
      inputLabel: '统一输入（打字、Ctrl+V 粘贴文本/文件，或拖拽文件）',
      inputPlaceholder: '在此输入或按 Ctrl+V 粘贴任意文本、截图或文件，也可以直接将文件拖入这里，自动识别并实时计算哈希...',
      pasteHint: '全页面支持 Ctrl+V 自动识别文本或文件 · 支持拖拽任意大小文件',
      dropOverlayTitle: '松开鼠标，立即计算文件哈希',
      dropOverlaySub: '支持任意大小与格式 · 纯本地离线计算不上传',
      clear: '清空',
      replaceFile: '更换文件',
      switchToText: '切回文本',
      recalc: '重新计算',
      cancel: '取消计算',
      prepRead: '准备读取...',
      resultsTitle: '计算结果',
      encAria: '输出格式',
      copyAll: '复制全部',
      copy: '复制',
      matchTag: '✓ 校验匹配',
      noAlgo: '请至少勾选一种哈希算法',
      waitInput: '等待输入文本，或粘贴 / 拖入文件',
      computing: '正在计算中...',
      compareLabel: '哈希比对校验（粘贴官方 MD5 / SHA 值，自动忽略空格与大小写）',
      comparePlaceholder: '粘贴预期哈希值进行比对...',
      compareOk: '✓ 校验通过：与 {algo} 计算结果完全一致',
      compareFail: '✗ 校验不匹配：当前计算出的所有摘要均与输入值不一致',
      charStat: '{chars} 字符 · {size} ({bytes} B)',
      fileSizeMeta: '{size} ({bytes} 字节)',
      doneMsg: '计算完成 · 耗时 {sec} 秒',
      hmacChangedMsg: 'HMAC 密钥已变更，请点击「重新计算」',
      cancelledMsg: '已取消计算',
      readErrMsg: '读取失败：{msg}',
      unknownErr: '未知错误',
      fileTip: '可直接按 Ctrl+V 粘贴新文本或新文件，或继续拖入文件自动替换',
      engineSubtle: 'Web Crypto 硬件加速',
      engineHybrid: '硬件加速 + 多核并行',
      engineWorkers: '多核并行流式',
      engineStream: '本地分块流式',
      toastPastedFile: '已自动识别粘贴文件：{name}',
      toastPastedText: '已自动识别粘贴文本',
      copiedOne: '哈希值已复制',
      nothingToCopy: '当前还没有可复制的结果',
      copiedAll: '全部哈希结果已复制'
    },
    'en': {
      title: 'Hash Calculator',
      subtitle: 'Auto-detects text & files (page-wide Ctrl+V paste or drag & drop) with Web Crypto hardware acceleration & multi-core offline hashing.',
      badgeIdle: 'Auto-Detect · Text / File',
      badgeText: 'Detected: Text',
      badgeFile: 'Detected: File',
      pickFileBtn: 'Choose File',
      hmacMode: 'HMAC Key Mode',
      hmacLabel: 'HMAC Key (UTF-8 Text)',
      hmacPlaceholder: 'Enter HMAC secret key...',
      inputLabel: 'Unified Input (type, Ctrl+V text/file, or drag & drop)',
      inputPlaceholder: 'Type or press Ctrl+V to paste text, screenshots, or files — or drag & drop any file here for instant offline hashing...',
      pasteHint: 'Page-wide Ctrl+V auto-detects text or files · Drag & drop any file size',
      dropOverlayTitle: 'Drop file to compute hashes',
      dropOverlaySub: 'Any size or format · 100% local offline calculation',
      clear: 'Clear',
      replaceFile: 'Change File',
      switchToText: 'Switch to Text',
      recalc: 'Recalculate',
      cancel: 'Cancel',
      prepRead: 'Preparing...',
      resultsTitle: 'Results',
      encAria: 'Output Format',
      copyAll: 'Copy All',
      copy: 'Copy',
      matchTag: '✓ Match',
      noAlgo: 'Select at least one hash algorithm',
      waitInput: 'Type text, paste, or drop a file',
      computing: 'Calculating...',
      compareLabel: 'Verify Checksum (paste expected MD5 / SHA — spaces & case ignored)',
      comparePlaceholder: 'Paste expected hash to compare...',
      compareOk: '✓ Verified: identical to {algo} digest',
      compareFail: '✗ Mismatch: none of the computed digests match input',
      charStat: '{chars} chars · {size} ({bytes} B)',
      fileSizeMeta: '{size} ({bytes} bytes)',
      doneMsg: 'Done · {sec}s',
      hmacChangedMsg: 'HMAC key changed — click Recalculate',
      cancelledMsg: 'Cancelled',
      readErrMsg: 'Read failed: {msg}',
      unknownErr: 'Unknown error',
      fileTip: 'Press Ctrl+V to paste new text or another file, or drop a new file anytime',
      engineSubtle: 'Web Crypto Accelerated',
      engineHybrid: 'Hardware + Multi-Core',
      engineWorkers: 'Multi-Core Streaming',
      engineStream: 'Local Chunked Stream',
      toastPastedFile: 'Detected pasted file: {name}',
      toastPastedText: 'Detected pasted text',
      copiedOne: 'Hash copied',
      nothingToCopy: 'No result to copy yet',
      copiedAll: 'All hashes copied'
    }
  };

  function encodeUtf8(str) {
    return textEncoder ? textEncoder.encode(str) : new TextEncoder().encode(str);
  }

  function countCodePoints(str) {
    var count = 0;
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
        var next = str.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) i++;
      }
      count++;
    }
    return count;
  }

  function bufToHex(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    var out = new Array(bytes.length);
    for (var i = 0; i < bytes.length; i++) {
      out[i] = HEX_TABLE[bytes[i]];
    }
    return out.join('');
  }

  function hexToBase64(hex) {
    var bin = '';
    for (var i = 0; i < hex.length; i += 2) {
      bin += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    }
    return window.btoa(bin);
  }

  function formatDigest(hexLower, encoding) {
    if (!hexLower) return '';
    if (encoding === 'upper') return hexLower.toUpperCase();
    if (encoding === 'base64') return hexToBase64(hexLower);
    return hexLower;
  }

  function readChunkBuffer(blob) {
    if (typeof blob.arrayBuffer === 'function') {
      return blob.arrayBuffer();
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error('File read error')); };
      reader.readAsArrayBuffer(blob);
    });
  }

  function computeSubtleOne(subtleName, dataBytes, hmacKeyBytes) {
    if (hmacKeyBytes === null) {
      return window.crypto.subtle.digest(subtleName, dataBytes).then(bufToHex);
    }
    return window.crypto.subtle.importKey(
      'raw',
      hmacKeyBytes,
      { name: 'HMAC', hash: subtleName },
      false,
      ['sign']
    ).then(function (cryptoKey) {
      return window.crypto.subtle.sign('HMAC', cryptoKey, dataBytes);
    }).then(bufToHex);
  }

  function partitionAlgosForWorkers(algos) {
    var cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
    var bucketCount = Math.min(algos.length, Math.max(1, Math.min(5, cores)));
    var buckets = [];
    for (var i = 0; i < bucketCount; i++) {
      buckets.push({ algos: [], weight: 0 });
    }
    var sorted = algos.slice().sort(function (a, b) { return b.weight - a.weight; });
    for (var j = 0; j < sorted.length; j++) {
      var minIdx = 0;
      for (var k = 1; k < buckets.length; k++) {
        if (buckets[k].weight < buckets[minIdx].weight) minIdx = k;
      }
      buckets[minIdx].algos.push(sorted[j].id);
      buckets[minIdx].weight += sorted[j].weight;
    }
    return buckets.filter(function (b) { return b.algos.length > 0; }).map(function (b) { return b.algos; });
  }

  function extractClipboardFile(cd) {
    if (!cd) return null;
    if (cd.files && cd.files.length > 0) {
      return cd.files[0];
    }
    if (cd.items) {
      for (var i = 0; i < cd.items.length; i++) {
        if (cd.items[i].kind === 'file') {
          var f = cd.items[i].getAsFile();
          if (f) return f;
        }
      }
    }
    return null;
  }

  function clipboardHasType(cd, targetType) {
    if (!cd || !cd.types) return false;
    for (var i = 0; i < cd.types.length; i++) {
      if (cd.types[i] === targetType) return true;
    }
    return false;
  }

  window.Toolbox.register({
    id: 'hash',
    name: '哈希计算',
    subtitle: 'MD5 · SHA · HMAC',
    category: '加密与安全',
    defaultLayout: 'left',
    description: '自动识别文本与文件（支持粘贴与拖拽），结合 Web Crypto 硬件加速与多核并行离线计算 MD5 / SHA / HMAC 并支持比对校验。',
    i18n: {
      en: {
        name: 'Hash Calculator',
        subtitle: 'MD5 · SHA · HMAC',
        description: 'Auto-detects pasted or dropped text & files with Web Crypto hardware acceleration & multi-core offline MD5 / SHA / HMAC hashing.'
      }
    },
    keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha384', 'sha512', 'hmac', '哈希', '摘要', '校验', '文件校验'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="3" x2="8" y2="21"></line><line x1="16" y1="3" x2="14" y2="21"></line></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };
      var disposed = false;
      var activeWorkers = [];

      var state = {
        mode: 'text',           // 'text' | 'file'
        encoding: 'lower',      // 'lower' | 'upper' | 'base64'
        enabledAlgos: { md5: true, sha1: true, sha256: true, sha384: true, sha512: true },
        hmacEnabled: false,
        currentFile: null,
        rawHexResults: Object.create(null),
        rawB64Results: Object.create(null),
        hasResult: false,
        jobToken: 0,
        isComputing: false,
        textDebounceId: null,
        lastChars: 0,
        lastBytes: 0,
        engineTag: '',          // '' | 'subtle' | 'hybrid' | 'workers' | 'stream'
        fileStatus: null        // { type: 'prep'|'reading'|'done'|'hmacChanged'|'cancelled'|'error', sec, msg, pct, offset, total }
      };

      container.innerHTML =
        '<div class="tool-head">' +
          '<div class="tool-head-main">' +
            '<h1 data-i18n="title"></h1>' +
            '<p data-i18n="subtitle"></p>' +
          '</div>' +
          '<div class="tool-head-actions js-layout-slot"></div>' +
        '</div>' +

        '<div class="tool-workbench" id="hashWorkbench">' +
          '<div class="workbench-pane pane-input">' +
            '<div class="wb-card" id="hashInputCard">' +
              '<div class="toolbar-row">' +
                '<div class="hash-toolbar-left">' +
                  '<span class="hash-source-badge" id="hashSourceBadge">' +
                    '<span class="badge-dot" aria-hidden="true"></span>' +
                    '<span id="hashSourceBadgeText"></span>' +
                  '</span>' +
                  '<span class="hash-engine-pill" id="hashEnginePill" style="display:none;"></span>' +
                '</div>' +
                '<div class="hash-toolbar-right">' +
                  '<button type="button" class="btn btn-sm" id="pickFileBtn" data-i18n="pickFileBtn"></button>' +
                  '<label class="chip-check">' +
                    '<input type="checkbox" id="hmacToggle">' +
                    '<span data-i18n="hmacMode"></span>' +
                  '</label>' +
                '</div>' +
              '</div>' +

              '<div class="check-group" id="algoCheckGroup" style="margin-bottom:1vh;">' +
                ALGORITHMS.map(function (a) {
                  return '<label class="chip-check"><input type="checkbox" value="' + a.id + '" checked><span>' + a.label + '</span></label>';
                }).join('') +
              '</div>' +

              '<div id="hmacBox" style="display:none;margin-bottom:1vh;">' +
                '<label class="field-label" for="hmacKeyInput" data-i18n="hmacLabel"></label>' +
                '<input type="text" id="hmacKeyInput" class="input mono" data-i18n-placeholder="hmacPlaceholder" autocomplete="off" spellcheck="false">' +
              '</div>' +

              '<input type="file" id="hashFileInput" style="display:none;">' +

              '<div class="hash-unified-area" id="hashUnifiedArea">' +
                '<div class="hash-drop-overlay" aria-hidden="true">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                    '<polyline points="17 8 12 3 7 8"></polyline>' +
                    '<line x1="12" y1="3" x2="12" y2="15"></line>' +
                  '</svg>' +
                  '<div class="hash-drop-overlay-title" data-i18n="dropOverlayTitle"></div>' +
                  '<div class="hash-drop-overlay-sub" data-i18n="dropOverlaySub"></div>' +
                '</div>' +

                '<div id="hashTextSurface">' +
                  '<div class="field-head">' +
                    '<label class="field-label" for="hashTextInput" data-i18n="inputLabel"></label>' +
                    '<div style="display:flex;align-items:center;gap:0.5rem;">' +
                      '<span id="textByteStat" class="field-meta"></span>' +
                      '<button type="button" class="btn btn-sm" id="clearTextBtn" data-i18n="clear"></button>' +
                    '</div>' +
                  '</div>' +
                  '<textarea id="hashTextInput" class="textarea mono" data-i18n-placeholder="inputPlaceholder" autocomplete="off" spellcheck="false"></textarea>' +
                  '<div class="hash-paste-hint-row">' +
                    '<span data-i18n="pasteHint"></span>' +
                  '</div>' +
                '</div>' +

                '<div id="hashFileSurface" style="display:none;">' +
                  '<div class="hash-file-card">' +
                    '<div class="hash-file-top">' +
                      '<div class="hash-file-icon" aria-hidden="true">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                          '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
                          '<polyline points="14 2 14 8 20 8"></polyline>' +
                          '<line x1="16" y1="13" x2="8" y2="13"></line>' +
                          '<line x1="16" y1="17" x2="8" y2="17"></line>' +
                        '</svg>' +
                      '</div>' +
                      '<div class="hash-file-info">' +
                        '<div class="hash-file-name mono" id="fileNameText"></div>' +
                        '<div class="hash-file-sub">' +
                          '<span class="mono" id="fileSizeText"></span>' +
                        '</div>' +
                      '</div>' +
                    '</div>' +

                    '<div class="progress-wrap" id="fileProgressWrap" style="display:none;">' +
                      '<div class="progress-track"><div class="progress-bar" id="fileProgressBar"></div></div>' +
                      '<div class="progress-info">' +
                        '<span id="fileProgressText"></span>' +
                        '<span id="fileSpeedText"></span>' +
                      '</div>' +
                    '</div>' +

                    '<div class="hash-file-actions">' +
                      '<button type="button" class="btn btn-sm" id="recalcFileBtn" style="display:none;" data-i18n="recalc"></button>' +
                      '<button type="button" class="btn btn-sm btn-danger" id="cancelFileBtn" style="display:none;" data-i18n="cancel"></button>' +
                      '<button type="button" class="btn btn-sm" id="replaceFileBtn" data-i18n="replaceFile"></button>' +
                      '<button type="button" class="btn btn-sm" id="switchToTextBtn" data-i18n="switchToText"></button>' +
                    '</div>' +

                    '<div class="hash-file-tip" data-i18n="fileTip"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="workbench-pane pane-output">' +
            '<div class="wb-card">' +
              '<div class="wb-card-header">' +
                '<span class="wb-card-title" data-i18n="resultsTitle"></span>' +
                '<div class="hash-output-actions">' +
                  '<div class="tabs tabs-sm" role="group" data-i18n-aria="encAria">' +
                    '<button type="button" class="tab-btn active" data-enc="lower">hex</button>' +
                    '<button type="button" class="tab-btn" data-enc="upper">HEX</button>' +
                    '<button type="button" class="tab-btn" data-enc="base64">Base64</button>' +
                  '</div>' +
                  '<button type="button" class="btn btn-sm" id="copyAllHashesBtn" disabled data-i18n="copyAll"></button>' +
                '</div>' +
              '</div>' +

              '<div class="hash-list" id="hashResultList"></div>' +

              '<div class="wb-section-divider">' +
                '<label class="field-label" for="compareHashInput" data-i18n="compareLabel"></label>' +
                '<div class="input-with-actions">' +
                  '<input type="text" id="compareHashInput" class="input mono" data-i18n-placeholder="comparePlaceholder" autocomplete="off" spellcheck="false">' +
                  '<button type="button" class="btn" id="clearCompareBtn" data-i18n="clear"></button>' +
                '</div>' +
                '<div id="compareStatusBox" style="display:none;"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      helpers.applyI18n(container, DICT);
      helpers.setupLayout(
        container.querySelector('.js-layout-slot'),
        container.querySelector('#hashWorkbench')
      );

      var inputCard = container.querySelector('#hashInputCard');
      var unifiedArea = container.querySelector('#hashUnifiedArea');
      var sourceBadge = container.querySelector('#hashSourceBadge');
      var sourceBadgeText = container.querySelector('#hashSourceBadgeText');
      var enginePill = container.querySelector('#hashEnginePill');
      var textSurface = container.querySelector('#hashTextSurface');
      var fileSurface = container.querySelector('#hashFileSurface');
      var textInput = container.querySelector('#hashTextInput');
      var textByteStat = container.querySelector('#textByteStat');
      var hmacToggle = container.querySelector('#hmacToggle');
      var hmacBox = container.querySelector('#hmacBox');
      var hmacKeyInput = container.querySelector('#hmacKeyInput');
      var fileInput = container.querySelector('#hashFileInput');
      var pickFileBtn = container.querySelector('#pickFileBtn');
      var fileNameText = container.querySelector('#fileNameText');
      var fileSizeText = container.querySelector('#fileSizeText');
      var recalcFileBtn = container.querySelector('#recalcFileBtn');
      var cancelFileBtn = container.querySelector('#cancelFileBtn');
      var replaceFileBtn = container.querySelector('#replaceFileBtn');
      var switchToTextBtn = container.querySelector('#switchToTextBtn');
      var fileProgressWrap = container.querySelector('#fileProgressWrap');
      var fileProgressBar = container.querySelector('#fileProgressBar');
      var fileProgressText = container.querySelector('#fileProgressText');
      var fileSpeedText = container.querySelector('#fileSpeedText');
      var resultList = container.querySelector('#hashResultList');
      var copyAllBtn = container.querySelector('#copyAllHashesBtn');
      var compareInput = container.querySelector('#compareHashInput');
      var compareStatusBox = container.querySelector('#compareStatusBox');

      function terminateActiveWorkers() {
        for (var i = 0; i < activeWorkers.length; i++) {
          try { activeWorkers[i].terminate(); } catch (e) {}
        }
        activeWorkers = [];
      }

      function clearCachedResults() {
        state.rawHexResults = Object.create(null);
        state.rawB64Results = Object.create(null);
        state.hasResult = false;
      }

      function getHmacKey() {
        return state.hmacEnabled ? hmacKeyInput.value : null;
      }

      function getActiveAlgos() {
        return ALGORITHMS.filter(function (a) { return !!state.enabledAlgos[a.id]; });
      }

      function getMissingActiveAlgos() {
        return getActiveAlgos().filter(function (a) { return !state.rawHexResults[a.id]; });
      }

      function renderSourceBadge() {
        sourceBadge.classList.remove('is-text', 'is-file');
        if (state.mode === 'file' && state.currentFile) {
          sourceBadge.classList.add('is-file');
          sourceBadgeText.textContent = t('badgeFile');
        } else if (state.mode === 'text' && textInput.value.length > 0) {
          sourceBadge.classList.add('is-text');
          sourceBadgeText.textContent = t('badgeText');
        } else {
          sourceBadgeText.textContent = t('badgeIdle');
        }
      }

      function renderEnginePill() {
        if (!state.engineTag) {
          enginePill.style.display = 'none';
          return;
        }
        var keyMap = {
          subtle: 'engineSubtle',
          hybrid: 'engineHybrid',
          workers: 'engineWorkers',
          stream: 'engineStream'
        };
        var k = keyMap[state.engineTag];
        if (!k) {
          enginePill.style.display = 'none';
          return;
        }
        enginePill.textContent = t(k);
        enginePill.style.display = 'inline-flex';
      }

      function renderByteStat() {
        textByteStat.textContent = t('charStat', {
          chars: state.lastChars,
          size: helpers.formatBytes(state.lastBytes),
          bytes: state.lastBytes
        });
      }

      function renderFileMeta() {
        if (!state.currentFile) return;
        fileNameText.textContent = state.currentFile.name || 'clipboard-file';
        fileSizeText.textContent = t('fileSizeMeta', {
          size: helpers.formatBytes(state.currentFile.size),
          bytes: state.currentFile.size.toLocaleString()
        });
      }

      function renderFileStatus() {
        var fs = state.fileStatus;
        if (!fs) return;
        if (fs.type === 'prep') fileProgressText.textContent = t('prepRead');
        else if (fs.type === 'done') fileProgressText.textContent = t('doneMsg', { sec: fs.sec });
        else if (fs.type === 'hmacChanged') fileProgressText.textContent = t('hmacChangedMsg');
        else if (fs.type === 'cancelled') fileProgressText.textContent = t('cancelledMsg');
        else if (fs.type === 'error') fileProgressText.textContent = t('readErrMsg', { msg: fs.msg || t('unknownErr') });
      }

      function renderResults() {
        var active = getActiveAlgos();
        var anyReady = active.some(function (a) { return !!state.rawHexResults[a.id]; });
        if (copyAllBtn) {
          copyAllBtn.disabled = !(anyReady && !state.isComputing && active.length > 0);
        }
        if (active.length === 0) {
          resultList.innerHTML = '<div class="empty-state">' + helpers.escapeHtml(t('noAlgo')) + '</div>';
          compareStatusBox.style.display = 'none';
          return;
        }

        var expectedRaw = compareInput.value.trim().replace(/\s+/g, '');
        var matchedAlgoLabel = null;
        var emptyHint = t('waitInput');
        var copyLabel = t('copy');
        var matchTag = t('matchTag');
        var computingLabel = t('computing');

        resultList.innerHTML = active.map(function (a) {
          var hexLower = state.rawHexResults[a.id] || '';
          var b64Val = state.rawB64Results[a.id] || '';
          var formatted = '';
          if (hexLower) {
            formatted = state.encoding === 'base64'
              ? b64Val
              : (state.encoding === 'upper' ? hexLower.toUpperCase() : hexLower);
          }
          var isMatch = false;

          if (expectedRaw && hexLower) {
            if (expectedRaw.toLowerCase() === hexLower || (b64Val && expectedRaw === b64Val)) {
              isMatch = true;
              matchedAlgoLabel = (state.hmacEnabled ? 'HMAC-' : '') + a.label;
            }
          }

          var badgeText = (state.hmacEnabled ? 'HMAC-' : '') + a.label;
          return '<div class="hash-row' + (isMatch ? ' matched' : '') + '">' +
            '<div class="hash-row-top">' +
              '<div class="hash-algo-wrap">' +
                '<span class="hash-algo-badge">' + helpers.escapeHtml(badgeText) + '</span>' +
                (isMatch ? '<span class="hash-match-tag">' + helpers.escapeHtml(matchTag) + '</span>' : '') +
              '</div>' +
              '<button type="button" class="btn btn-sm btn-copy copy-single-btn" data-val="' + helpers.escapeHtml(formatted) + '"' + (formatted ? '' : ' disabled') + '>' + helpers.escapeHtml(copyLabel) + '</button>' +
            '</div>' +
            (formatted
              ? '<div class="hash-value">' + helpers.escapeHtml(formatted) + '</div>'
              : '<div class="hash-value placeholder">' + helpers.escapeHtml(state.isComputing ? computingLabel : emptyHint) + '</div>') +
          '</div>';
        }).join('');

        if (expectedRaw && anyReady && !state.isComputing) {
          compareStatusBox.style.display = 'block';
          if (matchedAlgoLabel) {
            compareStatusBox.className = 'compare-status ok';
            compareStatusBox.textContent = t('compareOk', { algo: matchedAlgoLabel });
          } else {
            compareStatusBox.className = 'compare-status fail';
            compareStatusBox.textContent = t('compareFail');
          }
        } else {
          compareStatusBox.style.display = 'none';
        }
      }

      function cancelTextDebounce() {
        if (state.textDebounceId !== null) {
          window.clearTimeout(state.textDebounceId);
          state.textDebounceId = null;
        }
      }

      function showTextSurface() {
        state.mode = 'text';
        textSurface.style.display = 'flex';
        fileSurface.style.display = 'none';
        renderSourceBadge();
      }

      function showFileSurface() {
        state.mode = 'file';
        textSurface.style.display = 'none';
        fileSurface.style.display = 'flex';
        renderSourceBadge();
      }

      // ---- Worker Wrapper (supports both file streaming & in-memory Uint8Array) ----
      function spawnWorkerRunner(algoIds, hmacKey) {
        return new Promise(function (resolve, reject) {
          var worker;
          try {
            worker = new window.Worker('./js/hash-worker.js?v=20261229');
          } catch (err) {
            workersAllowed = false;
            reject(err);
            return;
          }
          activeWorkers.push(worker);
          var pendingAck = null;
          var pendingDone = null;
          var settledInit = false;

          worker.onerror = function (ev) {
            var msg = (ev && ev.message) ? ev.message : 'Worker failed';
            if (!settledInit) {
              settledInit = true;
              workersAllowed = false;
              reject(new Error(msg));
            } else if (pendingAck) {
              var rej = pendingAck.reject;
              pendingAck = null;
              rej(new Error(msg));
            } else if (pendingDone) {
              var rejD = pendingDone.reject;
              pendingDone = null;
              rejD(new Error(msg));
            }
          };

          worker.onmessage = function (ev) {
            var d = ev.data;
            if (!d) return;
            if (d.type === 'ready' && !settledInit) {
              settledInit = true;
              resolve({
                worker: worker,
                sendChunk: function (id, payload, transferList) {
                  return new Promise(function (res, rej) {
                    pendingAck = { resolve: res, reject: rej };
                    if (transferList && transferList.length > 0) {
                      worker.postMessage({ type: 'chunk', id: id, data: payload }, transferList);
                    } else {
                      worker.postMessage({ type: 'chunk', id: id, data: payload });
                    }
                  });
                },
                finalize: function () {
                  return new Promise(function (res, rej) {
                    pendingDone = { resolve: res, reject: rej };
                    worker.postMessage({ type: 'final' });
                  });
                }
              });
            } else if (d.type === 'ack' && pendingAck) {
              var r = pendingAck.resolve;
              pendingAck = null;
              r();
            } else if (d.type === 'done' && pendingDone) {
              var rd = pendingDone.resolve;
              pendingDone = null;
              rd(d.results);
            } else if (d.type === 'error') {
              var eObj = new Error(d.message || 'Worker error');
              if (!settledInit) {
                settledInit = true;
                reject(eObj);
              } else if (pendingAck) {
                var r1 = pendingAck.reject;
                pendingAck = null;
                r1(eObj);
              } else if (pendingDone) {
                var r2 = pendingDone.reject;
                pendingDone = null;
                r2(eObj);
              }
            }
          };

          worker.postMessage({ type: 'init', algos: algoIds, hmacKey: hmacKey });
        });
      }

      async function hashBytesWithWorkerPool(algos, bytes, hmacKey, myToken) {
        var buckets = partitionAlgosForWorkers(algos);
        var runners = await Promise.all(buckets.map(function (ids) {
          return spawnWorkerRunner(ids, hmacKey);
        }));
        if (myToken !== state.jobToken || disposed) {
          terminateActiveWorkers();
          return null;
        }

        var total = bytes.byteLength;
        var chunkId = 0;
        for (var off = 0; off < total; off += CHUNK_SIZE) {
          if (myToken !== state.jobToken || disposed) {
            terminateActiveWorkers();
            return null;
          }
          var end = Math.min(off + CHUNK_SIZE, total);
          var slice = bytes.slice(off, end);
          chunkId++;
          if (runners.length === 1) {
            await runners[0].sendChunk(chunkId, slice.buffer, [slice.buffer]);
          } else {
            await Promise.all(runners.map(function (runner) {
              return runner.sendChunk(chunkId, slice, null);
            }));
          }
        }

        var parts = await Promise.all(runners.map(function (r) { return r.finalize(); }));
        terminateActiveWorkers();
        if (myToken !== state.jobToken || disposed) return null;

        var merged = Object.create(null);
        for (var i = 0; i < parts.length; i++) {
          var obj = parts[i];
          for (var k in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) merged[k] = obj[k];
          }
        }
        return merged;
      }

      async function hashBytesJsMainThread(algos, bytes, hmacKey, myToken) {
        var hashers = Object.create(null);
        for (var i = 0; i < algos.length; i++) {
          var h = algos[i].create(hmacKey);
          h.update(new Uint8Array(0));
          hashers[algos[i].id] = h;
        }
        var total = bytes.byteLength;
        var lastYield = performance.now();
        for (var off = 0; off < total; off += CHUNK_SIZE) {
          if (myToken !== state.jobToken || disposed) return null;
          var slice = bytes.subarray(off, Math.min(off + CHUNK_SIZE, total));
          for (var j = 0; j < algos.length; j++) {
            hashers[algos[j].id].update(slice);
          }
          if (off + CHUNK_SIZE < total && (performance.now() - lastYield) > 28) {
            await new Promise(function (r) { setTimeout(r, 0); });
            lastYield = performance.now();
          }
        }
        if (myToken !== state.jobToken || disposed) return null;
        var out = Object.create(null);
        for (var m = 0; m < algos.length; m++) {
          out[algos[m].id] = hashers[algos[m].id].hex();
        }
        return out;
      }

      async function computeBufferFast(algos, bytes, hmacKey, myToken) {
        var hmacKeyBytes = hmacKey !== null ? encodeUtf8(hmacKey) : null;
        var canUseSubtle = HAS_SUBTLE && (hmacKeyBytes === null || hmacKeyBytes.byteLength > 0);
        var subtleAlgos = [];
        var jsAlgos = [];

        for (var i = 0; i < algos.length; i++) {
          if (canUseSubtle && algos[i].subtle) subtleAlgos.push(algos[i]);
          else jsAlgos.push(algos[i]);
        }

        var merged = Object.create(null);
        var usedSubtle = false;
        var usedWorkers = false;

        var subtlePromise = Promise.resolve();
        if (subtleAlgos.length > 0) {
          subtlePromise = Promise.all(subtleAlgos.map(function (a) {
            return computeSubtleOne(a.subtle, bytes, hmacKeyBytes).then(function (hex) {
              merged[a.id] = hex;
            });
          })).then(function () {
            usedSubtle = true;
          }).catch(function () {
            // SubtleCrypto 在极少数非安全上下文可能抛错，静默回退到纯 JS
            jsAlgos = jsAlgos.concat(subtleAlgos);
          });
        }

        var jsPromise = Promise.resolve();
        if (jsAlgos.length > 0) {
          if (workersAllowed && bytes.byteLength >= WORKER_BYTES_THRESHOLD) {
            jsPromise = hashBytesWithWorkerPool(jsAlgos, bytes, hmacKey, myToken).then(function (res) {
              if (res) {
                usedWorkers = true;
                for (var k in res) {
                  if (Object.prototype.hasOwnProperty.call(res, k)) merged[k] = res[k];
                }
              }
            }).catch(function () {
              return hashBytesJsMainThread(jsAlgos, bytes, hmacKey, myToken).then(function (res) {
                if (res) {
                  for (var k in res) {
                    if (Object.prototype.hasOwnProperty.call(res, k)) merged[k] = res[k];
                  }
                }
              });
            });
          } else {
            jsPromise = hashBytesJsMainThread(jsAlgos, bytes, hmacKey, myToken).then(function (res) {
              if (res) {
                for (var k in res) {
                  if (Object.prototype.hasOwnProperty.call(res, k)) merged[k] = res[k];
                }
              }
            });
          }
        }

        await Promise.all([subtlePromise, jsPromise]);
        if (myToken !== state.jobToken || disposed) return null;

        // 如果 subtle 回退后还有未计算的算法，补算一遍
        var remaining = algos.filter(function (a) { return !merged[a.id]; });
        if (remaining.length > 0) {
          var fallbackRes = await hashBytesJsMainThread(remaining, bytes, hmacKey, myToken);
          if (!fallbackRes || myToken !== state.jobToken || disposed) return null;
          for (var fk in fallbackRes) {
            if (Object.prototype.hasOwnProperty.call(fallbackRes, fk)) merged[fk] = fallbackRes[fk];
          }
        }

        var engine = usedSubtle && usedWorkers
          ? 'hybrid'
          : (usedSubtle ? 'subtle' : (usedWorkers ? 'workers' : 'stream'));

        return { results: merged, engine: engine };
      }

      // ---- Text Compute (with incremental algorithm cache + async Web Crypto) ----
      async function computeText(onlyMissing) {
        if (state.mode !== 'text') return;
        cancelTextDebounce();

        var val = textInput.value;
        var utf8Bytes = encodeUtf8(val);
        state.lastChars = countCodePoints(val);
        state.lastBytes = utf8Bytes.byteLength;
        renderByteStat();
        renderSourceBadge();

        if (!onlyMissing) {
          clearCachedResults();
        }

        if (val.length === 0) {
          state.jobToken++;
          terminateActiveWorkers();
          state.isComputing = false;
          state.engineTag = '';
          clearCachedResults();
          renderEnginePill();
          renderResults();
          return;
        }

        var targetAlgos = onlyMissing ? getMissingActiveAlgos() : getActiveAlgos();
        if (targetAlgos.length === 0) {
          state.hasResult = getActiveAlgos().some(function (a) { return !!state.rawHexResults[a.id]; });
          renderResults();
          return;
        }

        var myToken = ++state.jobToken;
        terminateActiveWorkers();
        var hmacKey = getHmacKey();

        // 短文本直接同步/微任务算完，不闪烁「计算中」
        if (utf8Bytes.byteLength > 256 * 1024) {
          state.isComputing = true;
          renderResults();
        }

        var pack = await computeBufferFast(targetAlgos, utf8Bytes, hmacKey, myToken);
        if (!pack || myToken !== state.jobToken || disposed) return;

        for (var k in pack.results) {
          if (Object.prototype.hasOwnProperty.call(pack.results, k)) {
            state.rawHexResults[k] = pack.results[k];
            state.rawB64Results[k] = hexToBase64(pack.results[k]);
          }
        }

        state.isComputing = false;
        state.hasResult = true;
        state.engineTag = pack.engine;
        renderEnginePill();
        renderResults();
      }

      function scheduleComputeText() {
        cancelTextDebounce();
        clearCachedResults();
        if (textInput.value.length <= TEXT_DEBOUNCE_THRESHOLD) {
          computeText(false);
          return;
        }
        state.textDebounceId = window.setTimeout(function () {
          state.textDebounceId = null;
          computeText(false);
        }, 100);
      }

      // ---- Large File Streaming (Multi-Core Workers + Double-Buffered I/O Prefetch, with Main-Thread Fallback) ----
      async function streamFileWithWorkers(file, algos, hmacKey, myToken, startTime) {
        var buckets = partitionAlgosForWorkers(algos);
        var runners = await Promise.all(buckets.map(function (ids) {
          return spawnWorkerRunner(ids, hmacKey);
        }));
        if (myToken !== state.jobToken || disposed) {
          terminateActiveWorkers();
          return null;
        }

        var total = file.size;
        var offset = 0;
        var chunkId = 0;
        var lastUiTime = 0;

        var nextEnd = Math.min(CHUNK_SIZE, total);
        var nextPromise = total > 0 ? readChunkBuffer(file.slice(0, nextEnd)) : null;

        while (offset < total) {
          if (myToken !== state.jobToken || disposed) {
            terminateActiveWorkers();
            return null;
          }
          var buffer = await nextPromise;
          if (myToken !== state.jobToken || disposed) {
            terminateActiveWorkers();
            return null;
          }

          var curEnd = Math.min(offset + CHUNK_SIZE, total);
          // 双缓冲预读：在 Worker 并行计算当前块的同时，立即启动磁盘读取下一块
          if (curEnd < total) {
            nextPromise = readChunkBuffer(file.slice(curEnd, Math.min(curEnd + CHUNK_SIZE, total)));
          } else {
            nextPromise = null;
          }

          chunkId++;
          if (runners.length === 1) {
            await runners[0].sendChunk(chunkId, buffer, [buffer]);
          } else {
            var bytesView = new Uint8Array(buffer);
            await Promise.all(runners.map(function (runner) {
              return runner.sendChunk(chunkId, bytesView, null);
            }));
          }

          offset = curEnd;
          var now = performance.now();
          if (offset >= total || (now - lastUiTime) >= 50) {
            lastUiTime = now;
            var pct = total > 0 ? Math.min(100, (offset / total) * 100) : 100;
            var elapsedSec = (now - startTime) / 1000;
            var mbPerSec = elapsedSec > 0.04 ? (offset / (1024 * 1024)) / elapsedSec : 0;
            state.fileStatus = { type: 'reading' };
            fileProgressBar.style.width = pct.toFixed(1) + '%';
            fileProgressText.textContent = pct.toFixed(1) + '%  (' + helpers.formatBytes(offset) + ' / ' + helpers.formatBytes(total) + ')';
            fileSpeedText.textContent = mbPerSec > 0 ? mbPerSec.toFixed(1) + ' MB/s' : '';
          }
        }

        var parts = await Promise.all(runners.map(function (r) { return r.finalize(); }));
        terminateActiveWorkers();
        if (myToken !== state.jobToken || disposed) return null;

        var merged = Object.create(null);
        for (var i = 0; i < parts.length; i++) {
          var obj = parts[i];
          for (var k in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) merged[k] = obj[k];
          }
        }
        return merged;
      }

      async function streamFileMainThread(file, algos, hmacKey, myToken, startTime) {
        var hashers = Object.create(null);
        for (var i = 0; i < algos.length; i++) {
          var h = algos[i].create(hmacKey);
          h.update(new Uint8Array(0));
          hashers[algos[i].id] = h;
        }

        var total = file.size;
        var offset = 0;
        var lastYield = performance.now();
        var nextEnd = Math.min(CHUNK_SIZE, total);
        var nextPromise = total > 0 ? readChunkBuffer(file.slice(0, nextEnd)) : null;

        while (offset < total) {
          if (myToken !== state.jobToken || disposed) return null;
          var buffer = await nextPromise;
          if (myToken !== state.jobToken || disposed) return null;

          var curEnd = Math.min(offset + CHUNK_SIZE, total);
          if (curEnd < total) {
            nextPromise = readChunkBuffer(file.slice(curEnd, Math.min(curEnd + CHUNK_SIZE, total)));
          } else {
            nextPromise = null;
          }

          var bytes = new Uint8Array(buffer);
          for (var j = 0; j < algos.length; j++) {
            hashers[algos[j].id].update(bytes);
          }

          offset = curEnd;
          var now = performance.now();
          var pct = total > 0 ? Math.min(100, (offset / total) * 100) : 100;
          var elapsedSec = (now - startTime) / 1000;
          var mbPerSec = elapsedSec > 0.04 ? (offset / (1024 * 1024)) / elapsedSec : 0;

          state.fileStatus = { type: 'reading' };
          fileProgressBar.style.width = pct.toFixed(1) + '%';
          fileProgressText.textContent = pct.toFixed(1) + '%  (' + helpers.formatBytes(offset) + ' / ' + helpers.formatBytes(total) + ')';
          fileSpeedText.textContent = mbPerSec > 0 ? mbPerSec.toFixed(1) + ' MB/s' : '';

          if (offset < total && (now - lastYield) > 28) {
            await new Promise(function (r) { setTimeout(r, 0); });
            lastYield = performance.now();
          }
        }

        if (myToken !== state.jobToken || disposed) return null;
        var out = Object.create(null);
        for (var m = 0; m < algos.length; m++) {
          out[algos[m].id] = hashers[algos[m].id].hex();
        }
        return out;
      }

      async function computeFile(file, onlyMissing) {
        if (!file) return;
        cancelTextDebounce();
        var isSameFile = onlyMissing && state.currentFile === file;
        var myToken = ++state.jobToken;
        terminateActiveWorkers();

        state.currentFile = file;
        showFileSurface();
        renderFileMeta();

        if (!isSameFile) {
          clearCachedResults();
        }

        var targetAlgos = isSameFile ? getMissingActiveAlgos() : getActiveAlgos();
        if (targetAlgos.length === 0) {
          state.isComputing = false;
          state.hasResult = getActiveAlgos().some(function (a) { return !!state.rawHexResults[a.id]; });
          cancelFileBtn.style.display = 'none';
          recalcFileBtn.style.display = getActiveAlgos().length > 0 ? 'inline-flex' : 'none';
          renderResults();
          return;
        }

        state.isComputing = true;
        recalcFileBtn.style.display = 'none';
        cancelFileBtn.style.display = 'inline-flex';
        fileProgressWrap.style.display = 'block';
        fileProgressBar.style.width = '0%';
        state.fileStatus = { type: 'prep' };
        renderFileStatus();
        fileSpeedText.textContent = '';
        renderResults();

        var hmacKey = getHmacKey();
        var startTime = performance.now();

        try {
          var finalResults = null;
          var usedEngine = 'stream';

          if (file.size <= NATIVE_FAST_LIMIT) {
            // Tier 1：<= 64 MB 一次性读入，Web Crypto 原生硬件加速（SHA 系）+ Worker 并行（MD5）
            var fullBuf = await readChunkBuffer(file);
            if (myToken !== state.jobToken || disposed) return;
            var fullBytes = new Uint8Array(fullBuf);
            var fastPack = await computeBufferFast(targetAlgos, fullBytes, hmacKey, myToken);
            if (!fastPack || myToken !== state.jobToken || disposed) return;
            finalResults = fastPack.results;
            usedEngine = fastPack.engine;
          } else {
            // Tier 2 / Tier 3：> 64 MB 大文件，优先多核 Worker 并行 + 双缓冲预读，不支持 Worker（如 file://）时自动降级到主线程双缓冲流式
            if (workersAllowed) {
              try {
                finalResults = await streamFileWithWorkers(file, targetAlgos, hmacKey, myToken, startTime);
                usedEngine = 'workers';
              } catch (wErr) {
                terminateActiveWorkers();
                if (myToken !== state.jobToken || disposed) return;
                finalResults = await streamFileMainThread(file, targetAlgos, hmacKey, myToken, startTime);
                usedEngine = 'stream';
              }
            } else {
              finalResults = await streamFileMainThread(file, targetAlgos, hmacKey, myToken, startTime);
              usedEngine = 'stream';
            }
          }

          if (!finalResults || myToken !== state.jobToken || disposed) return;

          for (var k in finalResults) {
            if (Object.prototype.hasOwnProperty.call(finalResults, k)) {
              state.rawHexResults[k] = finalResults[k];
              state.rawB64Results[k] = hexToBase64(finalResults[k]);
            }
          }

          var totalElapsedSec = (performance.now() - startTime) / 1000;
          var totalElapsedStr = totalElapsedSec.toFixed(totalElapsedSec < 0.1 ? 3 : 2);
          var avgMbPerSec = (totalElapsedSec > 0.002 && file.size > 0) ? (file.size / (1024 * 1024)) / totalElapsedSec : 0;

          fileProgressBar.style.width = '100%';
          state.fileStatus = { type: 'done', sec: totalElapsedStr };
          renderFileStatus();
          fileSpeedText.textContent = avgMbPerSec > 0 ? avgMbPerSec.toFixed(1) + ' MB/s' : '';
          state.isComputing = false;
          state.hasResult = true;
          state.engineTag = usedEngine;
          cancelFileBtn.style.display = 'none';
          recalcFileBtn.style.display = 'inline-flex';
          renderEnginePill();
          renderResults();
        } catch (err) {
          terminateActiveWorkers();
          if (myToken !== state.jobToken || disposed) return;
          state.isComputing = false;
          cancelFileBtn.style.display = 'none';
          recalcFileBtn.style.display = 'inline-flex';
          state.fileStatus = { type: 'error', msg: err && err.message ? err.message : '' };
          renderFileStatus();
          renderResults();
        }
      }

      function resetToTextMode(focusInput) {
        state.jobToken++;
        terminateActiveWorkers();
        cancelTextDebounce();
        state.isComputing = false;
        state.currentFile = null;
        state.fileStatus = null;
        state.engineTag = '';
        fileProgressWrap.style.display = 'none';
        clearCachedResults();
        showTextSurface();
        renderEnginePill();
        computeText(false);
        if (focusInput) textInput.focus();
      }

      // ---- Event Bindings ----
      container.querySelectorAll('[data-enc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.encoding = btn.getAttribute('data-enc');
          container.querySelectorAll('[data-enc]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-enc') === state.encoding);
          });
          renderResults();
        });
      });

      container.querySelector('#algoCheckGroup').addEventListener('change', function (e) {
        if (e.target && e.target.type === 'checkbox') {
          state.enabledAlgos[e.target.value] = e.target.checked;
          if (state.mode === 'text') {
            computeText(true);
          } else if (state.currentFile) {
            if (state.isComputing) {
              computeFile(state.currentFile, false);
            } else {
              computeFile(state.currentFile, true);
            }
          } else {
            renderResults();
          }
        }
      });

      hmacToggle.addEventListener('change', function () {
        state.hmacEnabled = hmacToggle.checked;
        hmacBox.style.display = state.hmacEnabled ? 'block' : 'none';
        clearCachedResults();
        if (state.mode === 'text') {
          computeText(false);
        } else if (state.currentFile) {
          computeFile(state.currentFile, false);
        } else {
          renderResults();
        }
      });

      hmacKeyInput.addEventListener('input', function () {
        clearCachedResults();
        if (state.mode === 'text') {
          scheduleComputeText();
        } else if (state.currentFile) {
          if (state.currentFile.size <= NATIVE_FAST_LIMIT) {
            // 中小文件（<= 64 MB）走硬件加速只需几十毫秒，防抖后自动刷新即可
            cancelTextDebounce();
            state.textDebounceId = window.setTimeout(function () {
              state.textDebounceId = null;
              if (state.mode === 'file' && state.currentFile) {
                computeFile(state.currentFile, false);
              }
            }, 120);
          } else {
            if (state.isComputing) {
              state.jobToken++;
              terminateActiveWorkers();
              state.isComputing = false;
              cancelFileBtn.style.display = 'none';
            }
            fileProgressWrap.style.display = 'block';
            fileProgressBar.style.width = '0%';
            state.fileStatus = { type: 'hmacChanged' };
            renderFileStatus();
            fileSpeedText.textContent = '';
            recalcFileBtn.style.display = 'inline-flex';
            renderResults();
          }
        }
      });

      textInput.addEventListener('input', scheduleComputeText);

      container.querySelector('#clearTextBtn').addEventListener('click', function () {
        textInput.value = '';
        state.engineTag = '';
        renderEnginePill();
        computeText(false);
        textInput.focus();
      });

      pickFileBtn.addEventListener('click', function () { fileInput.click(); });
      replaceFileBtn.addEventListener('click', function () { fileInput.click(); });
      switchToTextBtn.addEventListener('click', function () { resetToTextMode(true); });

      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
          computeFile(fileInput.files[0], false);
          fileInput.value = '';
        }
      });

      // 整个输入卡片均支持拖拽文件（带计数防子元素闪烁，且忽略拖选纯文本）
      var dragDepth = 0;
      function isFileDrag(e) {
        if (!e.dataTransfer || !e.dataTransfer.types) return false;
        for (var i = 0; i < e.dataTransfer.types.length; i++) {
          if (e.dataTransfer.types[i] === 'Files') return true;
        }
        return false;
      }

      inputCard.addEventListener('dragenter', function (e) {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        dragDepth++;
        unifiedArea.classList.add('is-dragover');
      });
      inputCard.addEventListener('dragover', function (e) {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        unifiedArea.classList.add('is-dragover');
      });
      inputCard.addEventListener('dragleave', function (e) {
        if (!isFileDrag(e)) return;
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) unifiedArea.classList.remove('is-dragover');
      });
      inputCard.addEventListener('drop', function (e) {
        dragDepth = 0;
        unifiedArea.classList.remove('is-dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          e.preventDefault();
          computeFile(e.dataTransfer.files[0], false);
        }
      });

      // 全局 Ctrl+V 智能识别：剪贴板为文件/截图 -> 自动切入文件哈希；剪贴板为文本 -> 自动切回文本哈希
      function onDocumentPaste(e) {
        if (helpers.isActive && !helpers.isActive()) return;
        var cd = e.clipboardData;
        if (!cd) return;

        var textData = cd.getData('text/plain') || '';
        var pastedFile = extractClipboardFile(cd);
        var hasHtml = clipboardHasType(cd, 'text/html');
        // Excel/Word 复制富文本时会附带一张合成 image/png，用 !textData || !hasHtml 精准区分真实文件与富文本附图
        var isFilePayload = Boolean(pastedFile) && (!textData || !hasHtml);

        if (isFilePayload) {
          e.preventDefault();
          computeFile(pastedFile, false);
          helpers.showToast(t('toastPastedFile', { name: pastedFile.name || 'clipboard-file' }));
          return;
        }

        if (!textData) return;
        // 焦点在 HMAC 密钥框或哈希比对框时，保持原生文本粘贴，不干扰输入
        if (e.target === hmacKeyInput || e.target === compareInput) return;
        // 焦点已在统一文本框中时，交由原生粘贴（保留光标与 Ctrl+Z 撤销栈）并由 input 事件自动触发计算
        if (e.target === textInput && state.mode === 'text') return;

        // 焦点在页面空白处或当前处于文件卡片状态：自动切回文本模式并填入粘贴内容
        e.preventDefault();
        state.jobToken++;
        terminateActiveWorkers();
        state.isComputing = false;
        state.currentFile = null;
        state.fileStatus = null;
        fileProgressWrap.style.display = 'none';
        showTextSurface();
        textInput.value = textData;
        textInput.focus();
        computeText(false);
        helpers.showToast(t('toastPastedText'));
      }
      document.addEventListener('paste', onDocumentPaste);

      cancelFileBtn.addEventListener('click', function () {
        state.jobToken++;
        terminateActiveWorkers();
        state.isComputing = false;
        cancelFileBtn.style.display = 'none';
        recalcFileBtn.style.display = 'inline-flex';
        state.fileStatus = { type: 'cancelled' };
        renderFileStatus();
        fileSpeedText.textContent = '';
        renderResults();
      });

      recalcFileBtn.addEventListener('click', function () {
        if (state.currentFile) computeFile(state.currentFile, false);
      });

      resultList.addEventListener('click', function (e) {
        var btn = e.target.closest('.copy-single-btn');
        if (btn && !btn.disabled) {
          helpers.copyText(btn.getAttribute('data-val'), t('copiedOne'));
        }
      });

      container.querySelector('#copyAllHashesBtn').addEventListener('click', function () {
        var lines = [];
        getActiveAlgos().forEach(function (a) {
          var hex = state.rawHexResults[a.id];
          if (hex) {
            var prefix = (state.hmacEnabled ? 'HMAC-' : '') + a.label;
            lines.push(prefix + ': ' + formatDigest(hex, state.encoding));
          }
        });
        if (lines.length === 0) {
          helpers.showToast(t('nothingToCopy'));
          return;
        }
        helpers.copyText(lines.join('\n'), t('copiedAll'));
      });

      compareInput.addEventListener('input', renderResults);
      container.querySelector('#clearCompareBtn').addEventListener('click', function () {
        compareInput.value = '';
        renderResults();
      });

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        renderSourceBadge();
        renderEnginePill();
        renderByteStat();
        renderFileMeta();
        renderFileStatus();
        renderResults();
      });

      renderSourceBadge();
      computeText(false);

      return function cleanup() {
        disposed = true;
        document.removeEventListener('paste', onDocumentPaste);
        cancelTextDebounce();
        state.jobToken++;
        terminateActiveWorkers();
        state.currentFile = null;
        clearCachedResults();
      };
    }
  });
})();
