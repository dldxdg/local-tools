(function () {
  'use strict';

  var ALGORITHMS = [
    { id: 'md5', label: 'MD5', create: function (hmacKey) { return hmacKey !== null ? window.md5.hmac.create(hmacKey) : window.md5.create(); } },
    { id: 'sha1', label: 'SHA-1', create: function (hmacKey) { return hmacKey !== null ? window.sha1.hmac.create(hmacKey) : window.sha1.create(); } },
    { id: 'sha256', label: 'SHA-256', create: function (hmacKey) { return hmacKey !== null ? window.sha256.hmac.create(hmacKey) : window.sha256.create(); } },
    { id: 'sha384', label: 'SHA-384', create: function (hmacKey) { return hmacKey !== null ? window.sha384.hmac.create(hmacKey) : window.sha384.create(); } },
    { id: 'sha512', label: 'SHA-512', create: function (hmacKey) { return hmacKey !== null ? window.sha512.hmac.create(hmacKey) : window.sha512.create(); } }
  ];

  var CHUNK_SIZE = 4 * 1024 * 1024; // 4 MB 分块流式读取
  var TEXT_DEBOUNCE_THRESHOLD = 8192;
  var textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

  var DICT = {
    'zh-CN': {
      title: '哈希计算',
      subtitle: '本地离线计算文本与大文件摘要（4 MB 流式分块），全程不上传任何数据。',
      tabText: '文本输入',
      tabFile: '文件计算',
      hmacMode: 'HMAC 密钥模式',
      hmacLabel: 'HMAC 密钥（UTF-8 文本）',
      hmacPlaceholder: '输入 HMAC 密钥...',
      inputLabel: '待计算文本（UTF-8）',
      inputPlaceholder: '在此输入或粘贴文本，实时输出哈希摘要...',
      clear: '清空',
      dropTitle: '点击选择文件，或将文件直接拖入此处',
      dropHint: '支持任意大小与格式，本地 4 MB 分块读取不占内存',
      recalc: '重新计算',
      cancel: '取消计算',
      prepRead: '准备读取...',
      resultsTitle: '计算结果',
      encAria: '输出格式',
      copyAll: '复制全部',
      copy: '复制',
      matchTag: '✓ 校验匹配',
      noAlgo: '请至少勾选一种哈希算法',
      waitText: '等待输入文本',
      waitFile: '等待选择文件',
      computing: '正在计算中...',
      compareLabel: '哈希比对校验（粘贴官方 MD5 / SHA 值，自动忽略空格与大小写）',
      comparePlaceholder: '粘贴预期哈希值进行比对...',
      compareOk: '✓ 校验通过：与 {algo} 计算结果完全一致',
      compareFail: '✗ 校验不匹配：当前计算出的所有摘要均与输入值不一致',
      charStat: '{chars} 字符 · {size} ({bytes} B)',
      fileMeta: '{name}  ({size} / {bytes} 字节)',
      doneMsg: '计算完成 · 耗时 {sec} 秒',
      hmacChangedMsg: 'HMAC 密钥已变更，请点击「重新计算」',
      cancelledMsg: '已取消计算',
      readErrMsg: '读取失败：{msg}',
      unknownErr: '未知错误',
      copiedOne: '哈希值已复制',
      nothingToCopy: '当前还没有可复制的结果',
      copiedAll: '全部哈希结果已复制'
    },
    'en': {
      title: 'Hash Calculator',
      subtitle: 'Offline MD5 & SHA hashing for text and large files (4 MB chunked streaming) — zero uploads.',
      tabText: 'Text',
      tabFile: 'File',
      hmacMode: 'HMAC Key Mode',
      hmacLabel: 'HMAC Key (UTF-8 Text)',
      hmacPlaceholder: 'Enter HMAC secret key...',
      inputLabel: 'Input Text (UTF-8)',
      inputPlaceholder: 'Type or paste text to compute digests in real time...',
      clear: 'Clear',
      dropTitle: 'Click to choose a file, or drag & drop here',
      dropHint: 'Any size or format — streamed locally in 4 MB chunks',
      recalc: 'Recalculate',
      cancel: 'Cancel',
      prepRead: 'Preparing...',
      resultsTitle: 'Results',
      encAria: 'Output Format',
      copyAll: 'Copy All',
      copy: 'Copy',
      matchTag: '✓ Match',
      noAlgo: 'Select at least one hash algorithm',
      waitText: 'Waiting for text input',
      waitFile: 'Waiting for file',
      computing: 'Calculating...',
      compareLabel: 'Verify Checksum (paste expected MD5 / SHA — spaces & case ignored)',
      comparePlaceholder: 'Paste expected hash to compare...',
      compareOk: '✓ Verified: identical to {algo} digest',
      compareFail: '✗ Mismatch: none of the computed digests match input',
      charStat: '{chars} chars · {size} ({bytes} B)',
      fileMeta: '{name}  ({size} / {bytes} bytes)',
      doneMsg: 'Done · {sec}s',
      hmacChangedMsg: 'HMAC key changed — click Recalculate',
      cancelledMsg: 'Cancelled',
      readErrMsg: 'Read failed: {msg}',
      unknownErr: 'Unknown error',
      copiedOne: 'Hash copied',
      nothingToCopy: 'No result to copy yet',
      copiedAll: 'All hashes copied'
    }
  };

  function countCodePoints(str) {
    var count = 0;
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
        var next = str.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          i++;
        }
      }
      count++;
    }
    return count;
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

  window.Toolbox.register({
    id: 'hash',
    name: '哈希计算',
    subtitle: 'MD5 · SHA · HMAC',
    category: '加密与安全',
    defaultLayout: 'left',
    description: '本地离线计算文本与大文件的 MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512（可选 HMAC），支持校验值比对。',
    i18n: {
      en: {
        name: 'Hash Calculator',
        subtitle: 'MD5 · SHA · HMAC',
        description: 'Compute MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512 (optional HMAC) for text or large files locally offline with checksum comparison.'
      }
    },
    keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha384', 'sha512', 'hmac', '哈希', '摘要', '校验', '文件校验'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="3" x2="8" y2="21"></line><line x1="16" y1="3" x2="14" y2="21"></line></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };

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
        isComputingFile: false,
        textDebounceId: null,
        lastChars: 0,
        lastBytes: 0,
        fileStatus: null        // { type: 'done'|'hmacChanged'|'cancelled'|'error'|'progress', sec, msg, pct, offset, total }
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
            '<div class="wb-card">' +
              '<div class="toolbar-row">' +
                '<div class="tabs" role="tablist">' +
                  '<button type="button" class="tab-btn active" data-mode="text" data-i18n="tabText"></button>' +
                  '<button type="button" class="tab-btn" data-mode="file" data-i18n="tabFile"></button>' +
                '</div>' +
                '<label class="chip-check">' +
                  '<input type="checkbox" id="hmacToggle">' +
                  '<span data-i18n="hmacMode"></span>' +
                '</label>' +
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

              '<div id="textPane">' +
                '<div class="field-head">' +
                  '<label class="field-label" for="hashTextInput" data-i18n="inputLabel"></label>' +
                  '<div style="display:flex;align-items:center;gap:0.5rem;">' +
                    '<span id="textByteStat" class="field-meta"></span>' +
                    '<button type="button" class="btn btn-sm" id="clearTextBtn" data-i18n="clear"></button>' +
                  '</div>' +
                '</div>' +
                '<textarea id="hashTextInput" class="textarea mono" data-i18n-placeholder="inputPlaceholder" spellcheck="false"></textarea>' +
              '</div>' +

              '<div id="filePane" style="display:none;">' +
                '<input type="file" id="hashFileInput" style="display:none;">' +
                '<div class="dropzone" id="hashDropzone">' +
                  '<svg class="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                    '<polyline points="17 8 12 3 7 8"></polyline>' +
                    '<line x1="12" y1="3" x2="12" y2="15"></line>' +
                  '</svg>' +
                  '<div class="dropzone-title" data-i18n="dropTitle"></div>' +
                  '<div class="dropzone-hint" data-i18n="dropHint"></div>' +
                '</div>' +
                '<div class="file-meta-bar" id="fileMetaBar" style="display:none;">' +
                  '<div id="fileMetaText" class="mono" style="word-break:break-all;"></div>' +
                  '<div style="display:flex;gap:0.5rem;">' +
                    '<button type="button" class="btn btn-sm" id="recalcFileBtn" style="display:none;" data-i18n="recalc"></button>' +
                    '<button type="button" class="btn btn-sm btn-danger" id="cancelFileBtn" style="display:none;" data-i18n="cancel"></button>' +
                  '</div>' +
                '</div>' +
                '<div class="progress-wrap" id="fileProgressWrap" style="display:none;">' +
                  '<div class="progress-track"><div class="progress-bar" id="fileProgressBar"></div></div>' +
                  '<div class="progress-info">' +
                    '<span id="fileProgressText"></span>' +
                    '<span id="fileSpeedText"></span>' +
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

      var textPane = container.querySelector('#textPane');
      var filePane = container.querySelector('#filePane');
      var textInput = container.querySelector('#hashTextInput');
      var textByteStat = container.querySelector('#textByteStat');
      var hmacToggle = container.querySelector('#hmacToggle');
      var hmacBox = container.querySelector('#hmacBox');
      var hmacKeyInput = container.querySelector('#hmacKeyInput');
      var fileInput = container.querySelector('#hashFileInput');
      var dropzone = container.querySelector('#hashDropzone');
      var fileMetaBar = container.querySelector('#fileMetaBar');
      var fileMetaText = container.querySelector('#fileMetaText');
      var recalcFileBtn = container.querySelector('#recalcFileBtn');
      var cancelFileBtn = container.querySelector('#cancelFileBtn');
      var fileProgressWrap = container.querySelector('#fileProgressWrap');
      var fileProgressBar = container.querySelector('#fileProgressBar');
      var fileProgressText = container.querySelector('#fileProgressText');
      var fileSpeedText = container.querySelector('#fileSpeedText');
      var resultList = container.querySelector('#hashResultList');
      var copyAllBtn = container.querySelector('#copyAllHashesBtn');
      var compareInput = container.querySelector('#compareHashInput');
      var compareStatusBox = container.querySelector('#compareStatusBox');

      function getHmacKey() {
        return state.hmacEnabled ? hmacKeyInput.value : null;
      }

      function getActiveAlgos() {
        return ALGORITHMS.filter(function (a) { return !!state.enabledAlgos[a.id]; });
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
        fileMetaText.textContent = t('fileMeta', {
          name: state.currentFile.name,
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
        if (copyAllBtn) {
          copyAllBtn.disabled = !(state.hasResult && !state.isComputingFile && active.length > 0);
        }
        if (active.length === 0) {
          resultList.innerHTML = '<div class="empty-state">' + helpers.escapeHtml(t('noAlgo')) + '</div>';
          compareStatusBox.style.display = 'none';
          return;
        }

        var expectedRaw = compareInput.value.trim().replace(/\s+/g, '');
        var matchedAlgoLabel = null;
        var emptyHint = state.mode === 'text' ? t('waitText') : t('waitFile');
        var copyLabel = t('copy');
        var matchTag = t('matchTag');
        var computingLabel = t('computing');

        resultList.innerHTML = active.map(function (a) {
          var hexLower = state.rawHexResults[a.id] || '';
          var b64Val = state.rawB64Results[a.id] || '';
          var formatted = '';
          if (state.hasResult && hexLower) {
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
              : '<div class="hash-value placeholder">' + helpers.escapeHtml(state.isComputingFile ? computingLabel : emptyHint) + '</div>') +
          '</div>';
        }).join('');

        if (expectedRaw && state.hasResult && !state.isComputingFile) {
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

      function computeText() {
        if (state.mode !== 'text') return;
        cancelTextDebounce();
        var val = textInput.value;
        var utf8Bytes = textEncoder ? textEncoder.encode(val) : new TextEncoder().encode(val);
        state.lastChars = countCodePoints(val);
        state.lastBytes = utf8Bytes.byteLength;
        renderByteStat();

        state.rawHexResults = Object.create(null);
        state.rawB64Results = Object.create(null);
        if (val.length === 0) {
          state.hasResult = false;
          renderResults();
          return;
        }

        var hmacKey = getHmacKey();
        getActiveAlgos().forEach(function (a) {
          var hasher = a.create(hmacKey);
          hasher.update(utf8Bytes);
          var hex = hasher.hex();
          state.rawHexResults[a.id] = hex;
          state.rawB64Results[a.id] = hexToBase64(hex);
        });

        state.hasResult = true;
        renderResults();
      }

      function scheduleComputeText() {
        cancelTextDebounce();
        if (textInput.value.length <= TEXT_DEBOUNCE_THRESHOLD) {
          computeText();
          return;
        }
        state.textDebounceId = window.setTimeout(function () {
          state.textDebounceId = null;
          computeText();
        }, 120);
      }

      async function computeFile(file) {
        if (!file) return;
        var myToken = ++state.jobToken;
        state.currentFile = file;
        state.isComputingFile = true;
        state.hasResult = false;
        state.rawHexResults = Object.create(null);
        state.rawB64Results = Object.create(null);

        fileMetaBar.style.display = 'flex';
        renderFileMeta();
        recalcFileBtn.style.display = 'none';
        cancelFileBtn.style.display = 'inline-flex';
        fileProgressWrap.style.display = 'block';
        fileProgressBar.style.width = '0%';
        state.fileStatus = { type: 'prep' };
        fileProgressText.textContent = '0%';
        fileSpeedText.textContent = '';
        renderResults();

        var active = getActiveAlgos();
        if (active.length === 0) {
          state.isComputingFile = false;
          cancelFileBtn.style.display = 'none';
          fileProgressWrap.style.display = 'none';
          return;
        }

        var hmacKey = getHmacKey();
        var hashers = Object.create(null);
        active.forEach(function (a) {
          var h = a.create(hmacKey);
          h.update(new Uint8Array(0));
          hashers[a.id] = h;
        });

        var total = file.size;
        var offset = 0;
        var startTime = performance.now();
        var chunkCount = 0;

        try {
          while (offset < total) {
            if (myToken !== state.jobToken) return;
            var end = Math.min(offset + CHUNK_SIZE, total);
            var buffer = await readChunkBuffer(file.slice(offset, end));
            if (myToken !== state.jobToken) return;

            var bytes = new Uint8Array(buffer);
            for (var i = 0; i < active.length; i++) {
              hashers[active[i].id].update(bytes);
            }

            offset = end;
            chunkCount++;
            var pct = total > 0 ? Math.min(100, (offset / total) * 100) : 100;
            var elapsedSec = (performance.now() - startTime) / 1000;
            var mbPerSec = elapsedSec > 0.05 ? (offset / (1024 * 1024)) / elapsedSec : 0;

            state.fileStatus = { type: 'reading' };
            fileProgressBar.style.width = pct.toFixed(1) + '%';
            fileProgressText.textContent = pct.toFixed(1) + '%  (' + helpers.formatBytes(offset) + ' / ' + helpers.formatBytes(total) + ')';
            fileSpeedText.textContent = mbPerSec > 0 ? mbPerSec.toFixed(1) + ' MB/s' : '';

            if (chunkCount % 2 === 0) {
              await new Promise(function (r) { setTimeout(r, 0); });
            }
          }

          if (myToken !== state.jobToken) return;

          active.forEach(function (a) {
            var hex = hashers[a.id].hex();
            state.rawHexResults[a.id] = hex;
            state.rawB64Results[a.id] = hexToBase64(hex);
          });

          var totalElapsed = ((performance.now() - startTime) / 1000).toFixed(2);
          fileProgressBar.style.width = '100%';
          state.fileStatus = { type: 'done', sec: totalElapsed };
          renderFileStatus();
          state.isComputingFile = false;
          state.hasResult = true;
          cancelFileBtn.style.display = 'none';
          recalcFileBtn.style.display = 'inline-flex';
          renderResults();
        } catch (err) {
          if (myToken !== state.jobToken) return;
          state.isComputingFile = false;
          cancelFileBtn.style.display = 'none';
          recalcFileBtn.style.display = 'inline-flex';
          state.fileStatus = { type: 'error', msg: err && err.message ? err.message : '' };
          renderFileStatus();
          renderResults();
        }
      }

      container.querySelectorAll('[data-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nextMode = btn.getAttribute('data-mode');
          if (nextMode === state.mode) return;
          state.jobToken++;
          state.isComputingFile = false;
          state.mode = nextMode;

          container.querySelectorAll('[data-mode]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-mode') === nextMode);
          });

          if (nextMode === 'text') {
            textPane.style.display = 'flex';
            filePane.style.display = 'none';
            computeText();
          } else {
            textPane.style.display = 'none';
            filePane.style.display = 'flex';
            cancelTextDebounce();
            state.rawHexResults = Object.create(null);
            state.rawB64Results = Object.create(null);
            state.hasResult = false;
            if (state.currentFile) {
              computeFile(state.currentFile);
            } else {
              renderResults();
            }
          }
        });
      });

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
            computeText();
          } else if (state.currentFile) {
            computeFile(state.currentFile);
          } else {
            renderResults();
          }
        }
      });

      hmacToggle.addEventListener('change', function () {
        state.hmacEnabled = hmacToggle.checked;
        hmacBox.style.display = state.hmacEnabled ? 'block' : 'none';
        if (state.mode === 'text') {
          computeText();
        } else if (state.currentFile) {
          computeFile(state.currentFile);
        } else {
          renderResults();
        }
      });

      hmacKeyInput.addEventListener('input', function () {
        if (state.mode === 'text') {
          scheduleComputeText();
        } else if (state.currentFile) {
          if (state.isComputingFile) {
            state.jobToken++;
            state.isComputingFile = false;
            cancelFileBtn.style.display = 'none';
          }
          state.rawHexResults = Object.create(null);
          state.rawB64Results = Object.create(null);
          state.hasResult = false;
          fileProgressWrap.style.display = 'block';
          fileProgressBar.style.width = '0%';
          state.fileStatus = { type: 'hmacChanged' };
          renderFileStatus();
          fileSpeedText.textContent = '';
          recalcFileBtn.style.display = 'inline-flex';
          renderResults();
        }
      });

      textInput.addEventListener('input', scheduleComputeText);
      container.querySelector('#clearTextBtn').addEventListener('click', function () {
        textInput.value = '';
        computeText();
        textInput.focus();
      });

      dropzone.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
          computeFile(fileInput.files[0]);
          fileInput.value = '';
        }
      });

      dropzone.addEventListener('dragover', function (e) {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', function () {
        dropzone.classList.remove('dragover');
      });
      dropzone.addEventListener('drop', function (e) {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          computeFile(e.dataTransfer.files[0]);
        }
      });

      cancelFileBtn.addEventListener('click', function () {
        state.jobToken++;
        state.isComputingFile = false;
        cancelFileBtn.style.display = 'none';
        recalcFileBtn.style.display = 'inline-flex';
        state.fileStatus = { type: 'cancelled' };
        renderFileStatus();
        fileSpeedText.textContent = '';
        renderResults();
      });

      recalcFileBtn.addEventListener('click', function () {
        if (state.currentFile) computeFile(state.currentFile);
      });

      resultList.addEventListener('click', function (e) {
        var btn = e.target.closest('.copy-single-btn');
        if (btn && !btn.disabled) {
          helpers.copyText(btn.getAttribute('data-val'), t('copiedOne'));
        }
      });

      container.querySelector('#copyAllHashesBtn').addEventListener('click', function () {
        if (!state.hasResult) {
          helpers.showToast(t('nothingToCopy'));
          return;
        }
        var lines = [];
        getActiveAlgos().forEach(function (a) {
          var hex = state.rawHexResults[a.id];
          if (hex) {
            var prefix = (state.hmacEnabled ? 'HMAC-' : '') + a.label;
            lines.push(prefix + ': ' + formatDigest(hex, state.encoding));
          }
        });
        if (lines.length > 0) {
          helpers.copyText(lines.join('\n'), t('copiedAll'));
        }
      });

      compareInput.addEventListener('input', renderResults);
      container.querySelector('#clearCompareBtn').addEventListener('click', function () {
        compareInput.value = '';
        renderResults();
      });

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        renderByteStat();
        renderFileMeta();
        renderFileStatus();
        renderResults();
      });

      computeText();

      return function cleanup() {
        cancelTextDebounce();
        state.jobToken++;
        state.currentFile = null;
      };
    }
  });
})();
