(function () {
  'use strict';

  var RING_C = 2 * Math.PI * 38;

  var DICT = {
    'zh-CN': {
      title: '在线 2FA 动态验证码',
      subtitle: '纯离线本地 TOTP 计算与二维码识别（支持页面任意处 Ctrl+V 粘贴二维码截图，所有密钥仅驻留内存）',
      viewModeAria: '页面排版模式',
      vmVertical: '竖向流式',
      vmSplit: '左右双栏',
      inputTitle: '密钥输入',
      inputHintEmpty: '支持多行输入（一行一个）',
      inputHintCount: '已识别 {n} 组',
      paramsBtn: '高级参数',
      paramsBtnTitle: '展开或收起默认算法、位数与刷新周期设置',
      algoLabel: '默认算法',
      digitsLabel: '位数',
      periodLabel: '周期（秒）',
      digits6: '6位',
      digits8: '8位',
      hide: '隐藏密钥',
      show: '显示密钥',
      secretPlaceholder: '直接输入或粘贴 Base32 密钥（支持多行，一行一个；需要备注可写 名称:密钥，也支持 otpauth:// 链接或 Ctrl+V 二维码截图）...',
      pickQr: '选择二维码图片',
      clearAll: '清空全部',
      multilineTip: '提示：默认使用通用 SHA-1 · 6位 · 30s，支持多行粘贴与 名称:密钥 格式',
      errInvalidLines: '第 {lines} 行密钥格式有误：Base32 仅允许 A–Z 与 2–7',
      liveTitlePrefix: '实时动态验证码（',
      liveTitleSuffix: ' 组同步）',
      localLabel: '本机',
      utcLabel: 'UTC',
      offsetAria: '时间片偏移',
      offNow: '实时 0s',
      qrSectionTitle: '二维码识别（二维码转文本与密钥）',
      qrWaitingPill: '等待 Ctrl+V 粘贴二维码截图',
      qrRawLabel: '二维码原文内容',
      copyRaw: '复制原文',
      qrRawEmpty: '在页面任意位置按 Ctrl+V 粘贴二维码截图（或拖拽/选择图片），此处会打出完整二维码原文内容，并自动填入上方密钥框...',
      qrDropTitle: '点击选择或直接拖拽二维码图片到此处',
      qrDropMain: '拖拽图片 / 点击上传 / Ctrl+V',
      qrDropSub: '自动识别二维码并填入密钥框',
      qrContinue: '可继续 Ctrl+V 粘贴新图片识别',
      guideTitle: 'ⓘ 使用说明',
      guideNote: '本工具为纯离线 2FA（TOTP）验证器与二维码转文本助手，所有计算与识图均在本地浏览器内存中完成，不发送网络请求、不写入本地存储。',
      guideLi1: '1. <strong>全页面 Ctrl+V 识图</strong>：截图包含 2FA 二维码的图片后，直接在本页面任意位置按 <span class="mono">Ctrl+V</span>（或拖入图片），自动打出二维码原文，并提取账号名称与纯 Base32 密钥填入上方输入框。',
      guideLi2: '2. <strong>极简多行输入</strong>：直接粘贴纯 Base32 密钥即可出码；需要备注名称时写 <span class="mono">Google: 密钥</span>；多组密钥直接换行（一行一个），留空名称自动按 <span class="mono">密钥 #1</span>、<span class="mono">密钥 #2</span> 排序。',
      guideLi3: '3. <strong>默认参数与按需调整</strong>：默认采用通用的 <span class="mono">SHA-1 · 6位 · 30s</span>，极少数特殊站点点击右上角「高级参数」展开修改；若粘贴或扫码 <span class="mono">otpauth://</span> 链接会自动按链接内参数计算。',
      guideLi4: '4. <strong>时间偏移校验</strong>：若验证码不匹配，可核对本机/UTC 时间，或切换 <span class="mono">-30s / +30s</span> 查看相邻时间片动态码。',
      guideLi5: '5. <strong>隐私安全</strong>：点「清空全部」会同步清除密钥、二维码原文与预览图；关闭或刷新页面后全部内存数据立即销毁。',
      keySeq: '密钥 #{n}',
      emptyGrid: '请在上方输入 Base32 密钥，或按 Ctrl+V 粘贴二维码截图',
      clickToCopy: '点击复制',
      ringTitle: '本周期剩余时间',
      nextLabel: '下一组',
      copy: '复制',
      statusDone: '完成',
      noText: '未获取到文本',
      imgAlt: '粘贴的二维码',
      statusNoQr: '未识别到有效二维码',
      rawNoQr: '未能从图片中解析出二维码，请确保二维码清晰完整。',
      tagImgSize: '图片尺寸: {w}×{h}',
      toastNoQr: '未识别到二维码，请换一张清晰截图',
      statusHotp: '已识别 HOTP 二维码（暂不支持动态时间码）',
      tagHotpType: '类型: HOTP 计数器',
      toastHotp: '已打出二维码原文（HOTP 模式暂不支持）',
      statusTotp: '已识别 TOTP 二维码 · 已填入第 {n} 行',
      tagName: '名称: {v}',
      tagSecret: '纯密钥: {v}',
      tagAlgo: '算法: {v}',
      tagDigits: '位数: {v}',
      tagPeriod: '周期: {v}s',
      toastTotpOk: '二维码识别成功：已填入第 {n} 行',
      statusBase32: '已识别纯密钥二维码 · 已填入第 {n} 行',
      toastBase32Ok: '已识别 Base32 密钥并填入第 {n} 行',
      statusPlainQr: '已识别文本二维码（非 2FA 格式）',
      tagLen: '长度: {n} 字符',
      toastPlainQr: '已识别二维码原文',
      toastImgErr: '图片读取失败',
      toastRawCopied: '二维码原文已复制',
      toastCodeCopied: '验证码 {code} 已复制'
    },
    'en': {
      title: 'Online 2FA Authenticator',
      subtitle: '100% offline TOTP generator & QR decoder (press Ctrl+V anywhere to paste QR screenshots — keys stay in memory only)',
      viewModeAria: 'Page layout mode',
      vmVertical: 'Stacked Flow',
      vmSplit: 'Split View',
      inputTitle: 'Secret Input',
      inputHintEmpty: 'One key per line',
      inputHintCount: '{n} keys active',
      paramsBtn: 'Advanced',
      paramsBtnTitle: 'Toggle default hash algorithm, digits, and period settings',
      algoLabel: 'Algorithm',
      digitsLabel: 'Digits',
      periodLabel: 'Period (s)',
      digits6: '6 digits',
      digits8: '8 digits',
      hide: 'Hide Keys',
      show: 'Show Keys',
      secretPlaceholder: 'Paste Base32 secrets here (one per line; optionally Name: Secret, otpauth:// URI, or Ctrl+V a QR screenshot)...',
      pickQr: 'Select QR Image',
      clearAll: 'Clear All',
      multilineTip: 'Tip: defaults to standard SHA-1 · 6d · 30s — supports multi-line & Name: Secret format',
      errInvalidLines: 'Invalid Base32 on line(s) {lines}: only A–Z and 2–7 allowed',
      liveTitlePrefix: 'Live 2FA Codes (',
      liveTitleSuffix: ' synced)',
      localLabel: 'Local',
      utcLabel: 'UTC',
      offsetAria: 'Time step offset',
      offNow: 'Live 0s',
      qrSectionTitle: 'QR Decoder (QR Image to Text & Secret)',
      qrWaitingPill: 'Waiting for Ctrl+V QR screenshot',
      qrRawLabel: 'Decoded QR Content',
      copyRaw: 'Copy Raw',
      qrRawEmpty: 'Press Ctrl+V anywhere on this page (or drop/pick an image) to print raw QR content and extract the secret...',
      qrDropTitle: 'Click or drag & drop a QR code image here',
      qrDropMain: 'Drop Image / Upload / Ctrl+V',
      qrDropSub: 'Auto-decode QR & fill secret box',
      qrContinue: 'Paste another image with Ctrl+V anytime',
      guideTitle: 'ⓘ How to Use',
      guideNote: 'This offline 2FA (TOTP) authenticator and QR decoder runs entirely inside browser memory — zero network requests, zero local storage.',
      guideLi1: '1. <strong>Whole-page Ctrl+V QR Scan</strong>: Take a screenshot of a 2FA QR code and press <span class="mono">Ctrl+V</span> anywhere (or drop an image) to print the raw URI and append the account name & plain Base32 secret above.',
      guideLi2: '2. <strong>Clean Multi-Line Input</strong>: Paste a plain Base32 secret directly; add an optional label with <span class="mono">Google: SECRET</span>; put multiple keys on separate lines (unnamed keys show as <span class="mono">Key #1</span>, <span class="mono">Key #2</span>).',
      guideLi3: '3. <strong>Smart Defaults</strong>: Uses standard <span class="mono">SHA-1 · 6d · 30s</span> by default. Click "Advanced" only when custom settings are needed; pasted or scanned <span class="mono">otpauth://</span> URIs apply their own parameters automatically.',
      guideLi4: '4. <strong>Clock Offset</strong>: Verify Local/UTC time above, or toggle <span class="mono">-30s / +30s</span> to inspect adjacent time windows.',
      guideLi5: '5. <strong>Privacy</strong>: "Clear All" wipes secrets, raw QR text, and image previews together; closing or refreshing clears all volatile memory.',
      keySeq: 'Key #{n}',
      emptyGrid: 'Enter a Base32 secret above, or press Ctrl+V to paste a QR screenshot',
      clickToCopy: 'Click to copy',
      ringTitle: 'Remaining time in period',
      nextLabel: 'Next',
      copy: 'Copy',
      statusDone: 'Done',
      noText: 'No text found',
      imgAlt: 'Pasted QR image',
      statusNoQr: 'No valid QR code detected',
      rawNoQr: 'Could not decode a QR code from this image. Ensure it is clear and complete.',
      tagImgSize: 'Image Size: {w}×{h}',
      toastNoQr: 'No QR code detected — try a clearer screenshot',
      statusHotp: 'HOTP QR detected (counter-based OTP not supported)',
      tagHotpType: 'Type: HOTP Counter',
      toastHotp: 'Raw QR text printed (HOTP not supported)',
      statusTotp: 'TOTP QR decoded · Added to line #{n}',
      tagName: 'Account: {v}',
      tagSecret: 'Secret: {v}',
      tagAlgo: 'Algo: {v}',
      tagDigits: 'Digits: {v}',
      tagPeriod: 'Period: {v}s',
      toastTotpOk: 'QR decoded: added to line #{n}',
      statusBase32: 'Plain Base32 QR decoded · Added to line #{n}',
      toastBase32Ok: 'Base32 secret decoded into line #{n}',
      statusPlainQr: 'Text QR decoded (non-2FA)',
      tagLen: 'Length: {n} chars',
      toastPlainQr: 'Raw QR content decoded',
      toastImgErr: 'Failed to load image',
      toastRawCopied: 'Raw QR content copied',
      toastCodeCopied: 'Code {code} copied'
    }
  };

  function cleanBase32(raw) {
    return String(raw || '')
      .replace(/[\s\-]/g, '')
      .replace(/=+$/, '')
      .toUpperCase();
  }

  function formatCodeDisplay(code) {
    if (!code) return '--- ---';
    var len = code.length;
    var half = Math.ceil(len / 2);
    return code.slice(0, half) + ' ' + code.slice(half);
  }

  function parseOtpauthUri(raw) {
    var normalized = String(raw || '')
      .replace(/[\r\n]+/g, '')
      .replace(/([?&]algorithm=)(sha)-?(1|256|512)\b/i, function (_, prefix, sha, bits) {
        return prefix + sha.toUpperCase() + bits;
      });
    var parsed = window.OTPAuth.URI.parse(normalized);
    if (!(parsed instanceof window.OTPAuth.TOTP)) {
      return { isHotp: true };
    }
    var issuer = (parsed.issuer || '').trim();
    var label = (parsed.label || '').trim();
    var name = '';
    if (issuer && label) {
      name = label.toLowerCase().indexOf(issuer.toLowerCase() + ':') === 0
        ? label
        : (issuer + ':' + label);
    } else {
      name = issuer || label || '';
    }
    var alg = String(parsed.algorithm || 'SHA1').toUpperCase();
    if (alg !== 'SHA1' && alg !== 'SHA256' && alg !== 'SHA512') alg = 'SHA1';
    var dig = (parsed.digits === 6 || parsed.digits === 8) ? parsed.digits : 6;
    var per = (parsed.period >= 5 && parsed.period <= 300) ? parsed.period : 30;
    return {
      isHotp: false,
      name: name,
      secret: cleanBase32(parsed.secret.base32),
      algorithm: alg,
      digits: dig,
      period: per
    };
  }

  window.Toolbox.register({
    id: 'totp',
    name: '2FA 计算',
    subtitle: 'TOTP 动态验证码 · 二维码识图',
    category: '加密与安全',
    description: '极简多行密钥输入，支持名称:密钥、otpauth:// 链接与全页面 Ctrl+V 粘贴二维码识图提取纯 Base32 密钥，即用即走刷新清空。',
    i18n: {
      en: {
        name: '2FA / TOTP',
        subtitle: 'TOTP Codes · QR Scanner',
        description: 'Clean multi-line secret input with Name: Secret, otpauth:// URI support, and whole-page Ctrl+V QR screenshot decoding in memory.'
      }
    },
    keywords: ['2fa', 'totp', 'otp', 'mfa', 'authenticator', 'qr', '动态码', '两步验证', '二维码'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path><circle cx="12" cy="16" r="1"></circle></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };

      var defaultAlgo = 'SHA1';
      var defaultDigits = 6;
      var defaultPeriod = 30;
      var isMasked = false;
      var paramsOpen = false;
      var scannedMeta = Object.create(null); // secret -> { algorithm, digits, period }
      var totpCache = Object.create(null);   // cacheKey -> { totp, slot, offset, code, next }

      var offsetSec = 0;
      var lastQrRaw = '';
      var lastQrResult = null;
      var lastGridSignature = '';
      var cardCache = Object.create(null);
      var lastClockLocal = '';
      var lastClockUtc = '';
      var lastLiveCount = '';
      var currentPreviewUrl = null;
      var disposed = false;
      var viewMode = 'vertical';
      var timerId = null;
      var parsedEntries = [];
      var invalidLineNumbers = [];

      function revokePreviewUrl() {
        if (currentPreviewUrl) {
          URL.revokeObjectURL(currentPreviewUrl);
          currentPreviewUrl = null;
        }
      }

      container.innerHTML =
        '<div class="tool-head">' +
          '<div class="tool-head-main">' +
            '<h1 data-i18n="title"></h1>' +
            '<p data-i18n="subtitle"></p>' +
          '</div>' +
          '<div class="tool-head-actions">' +
            '<div class="layout-switcher" id="totpViewModeSeg" role="group" data-i18n-aria="viewModeAria">' +
              '<button type="button" class="layout-btn active" data-vm="vertical" data-i18n="vmVertical"></button>' +
              '<button type="button" class="layout-btn" data-vm="split" data-i18n="vmSplit"></button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="flow-shell" id="totpFlowShell">' +
          '<div class="flow-col" id="totpLeftCol">' +
            '<section class="wb-card">' +
              '<div class="wb-card-header">' +
                '<div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">' +
                  '<span class="wb-card-title" data-i18n="inputTitle"></span>' +
                  '<span class="field-meta" id="totpInputHint"></span>' +
                '</div>' +
                '<div class="totp-input-actions">' +
                  '<button type="button" class="btn btn-sm" id="totpMaskBtn" data-i18n="hide"></button>' +
                  '<button type="button" class="btn btn-sm totp-params-toggle" id="totpParamsToggleBtn" aria-expanded="false" data-i18n-title="paramsBtnTitle">' +
                    '<span data-i18n="paramsBtn"></span>' +
                    '<span class="totp-params-dot" aria-hidden="true"></span>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<div class="totp-params-bar" id="totpParamsBar">' +
                '<label class="totp-param-group">' +
                  '<span data-i18n="algoLabel"></span>' +
                  '<select class="select" id="totpDefAlgo">' +
                    '<option value="SHA1">SHA-1</option>' +
                    '<option value="SHA256">SHA-256</option>' +
                    '<option value="SHA512">SHA-512</option>' +
                  '</select>' +
                '</label>' +
                '<label class="totp-param-group">' +
                  '<span data-i18n="digitsLabel"></span>' +
                  '<select class="select" id="totpDefDigits">' +
                    '<option value="6" data-i18n="digits6"></option>' +
                    '<option value="8" data-i18n="digits8"></option>' +
                  '</select>' +
                '</label>' +
                '<label class="totp-param-group">' +
                  '<span data-i18n="periodLabel"></span>' +
                  '<input type="number" class="input inp-per mono" id="totpDefPeriod" min="5" max="300" value="30">' +
                '</label>' +
              '</div>' +

              '<textarea id="totpSecretTextarea" class="textarea mono totp-secret-ta" data-i18n-placeholder="secretPlaceholder" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>' +
              '<div class="entry-err" id="totpInputError" style="display:none;"></div>' +

              '<div class="toolbar-foot">' +
                '<div class="toolbar-foot-actions">' +
                  '<button type="button" class="btn btn-primary" id="totpPickQrBtn" data-i18n="pickQr"></button>' +
                  '<input type="file" id="totpQrFileInput" accept="image/*" style="display:none;">' +
                  '<button type="button" class="btn btn-danger" id="totpClearAllBtn" data-i18n="clearAll"></button>' +
                '</div>' +
                '<span class="toolbar-foot-tip" data-i18n="multilineTip"></span>' +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div class="flow-col" id="totpRightCol">' +
            '<section class="wb-card">' +
              '<div class="wb-card-header">' +
                '<div style="display:flex;align-items:center;gap:0.8rem;flex-wrap:wrap;">' +
                  '<span class="wb-card-title"><span data-i18n="liveTitlePrefix"></span><span id="totpLiveCount">0</span><span data-i18n="liveTitleSuffix"></span></span>' +
                  '<span class="field-meta"><span data-i18n="localLabel"></span> <strong class="mono" id="totpClockLocal">--:--:--</strong> · <span data-i18n="utcLabel"></span> <strong class="mono" id="totpClockUtc">--:--:--</strong></span>' +
                '</div>' +
                '<div class="tabs tabs-sm" id="totpOffsetSeg" role="group" data-i18n-aria="offsetAria">' +
                  '<button type="button" class="tab-btn" data-off="-30">-30s</button>' +
                  '<button type="button" class="tab-btn active" data-off="0" data-i18n="offNow"></button>' +
                  '<button type="button" class="tab-btn" data-off="30">+30s</button>' +
                '</div>' +
              '</div>' +

              '<div class="totp-cards" id="totpCodeGrid"></div>' +
            '</section>' +

            '<section class="wb-card" id="totpQrSection">' +
              '<div class="wb-card-header">' +
                '<span class="wb-card-title" data-i18n="qrSectionTitle"></span>' +
                '<span class="tag-pill" id="totpQrStatusPill" data-i18n="qrWaitingPill"></span>' +
              '</div>' +

              '<div class="qr-panel-grid">' +
                '<div class="qr-raw-col">' +
                  '<div class="field-head">' +
                    '<span class="field-label" data-i18n="qrRawLabel"></span>' +
                    '<button type="button" class="btn btn-sm btn-copy" id="totpCopyRawBtn" disabled data-i18n="copyRaw"></button>' +
                  '</div>' +
                  '<div class="raw-box mono is-empty" id="totpQrRawOutput" data-i18n="qrRawEmpty"></div>' +
                  '<div class="parsed-tags" id="totpQrParsedTags"></div>' +
                '</div>' +

                '<div class="qr-preview-box" id="totpQrDropBox" data-i18n-title="qrDropTitle">' +
                  '<div id="totpQrPreviewVisual" class="qr-render-frame" style="display:none;"></div>' +
                  '<div id="totpQrPreviewText" style="font-size:0.82rem;color:var(--t-text-muted);">' +
                    '<div style="font-weight:700;color:var(--t-text-secondary);margin-bottom:0.25rem;" data-i18n="qrDropMain"></div>' +
                    '<div data-i18n="qrDropSub"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</section>' +

            '<section class="wb-card">' +
              '<div class="guide-title" data-i18n="guideTitle"></div>' +
              '<p class="guide-note" data-i18n="guideNote"></p>' +
              '<ul class="guide-list">' +
                '<li data-i18n-html="guideLi1"></li>' +
                '<li data-i18n-html="guideLi2"></li>' +
                '<li data-i18n-html="guideLi3"></li>' +
                '<li data-i18n-html="guideLi4"></li>' +
                '<li data-i18n-html="guideLi5"></li>' +
              '</ul>' +
            '</section>' +
          '</div>' +
        '</div>';

      helpers.applyI18n(container, DICT);

      var flowShell = container.querySelector('#totpFlowShell');
      var leftCol = container.querySelector('#totpLeftCol');
      var rightCol = container.querySelector('#totpRightCol');
      var qrSection = container.querySelector('#totpQrSection');
      var secretTextarea = container.querySelector('#totpSecretTextarea');
      var inputHintEl = container.querySelector('#totpInputHint');
      var inputErrorEl = container.querySelector('#totpInputError');
      var maskBtn = container.querySelector('#totpMaskBtn');
      var paramsToggleBtn = container.querySelector('#totpParamsToggleBtn');
      var paramsBar = container.querySelector('#totpParamsBar');
      var defAlgoSel = container.querySelector('#totpDefAlgo');
      var defDigitsSel = container.querySelector('#totpDefDigits');
      var defPeriodInp = container.querySelector('#totpDefPeriod');
      var codeGrid = container.querySelector('#totpCodeGrid');
      var liveCountEl = container.querySelector('#totpLiveCount');
      var clockLocalEl = container.querySelector('#totpClockLocal');
      var clockUtcEl = container.querySelector('#totpClockUtc');
      var qrStatusPill = container.querySelector('#totpQrStatusPill');
      var qrRawOutput = container.querySelector('#totpQrRawOutput');
      var copyRawBtn = container.querySelector('#totpCopyRawBtn');
      var qrParsedTags = container.querySelector('#totpQrParsedTags');
      var qrPreviewVisual = container.querySelector('#totpQrPreviewVisual');
      var qrPreviewText = container.querySelector('#totpQrPreviewText');
      var qrFileInput = container.querySelector('#totpQrFileInput');
      var qrDropBox = container.querySelector('#totpQrDropBox');

      function updateParamsCustomDot() {
        var isCustom = defaultAlgo !== 'SHA1' || defaultDigits !== 6 || defaultPeriod !== 30;
        paramsToggleBtn.classList.toggle('has-custom', isCustom);
      }

      function renderInputStatus() {
        if (parsedEntries.length > 0) {
          inputHintEl.textContent = t('inputHintCount', { n: parsedEntries.length });
        } else {
          inputHintEl.textContent = t('inputHintEmpty');
        }
        if (invalidLineNumbers.length > 0) {
          inputErrorEl.textContent = t('errInvalidLines', { lines: invalidLineNumbers.join(', ') });
          inputErrorEl.style.display = 'block';
        } else {
          inputErrorEl.style.display = 'none';
        }
      }

      function parseTextareaEntries() {
        var lines = secretTextarea.value.split(/\r?\n/);
        var nextEntries = [];
        var badLines = [];

        for (var i = 0; i < lines.length; i++) {
          var raw = lines[i].trim();
          if (!raw) continue;

          if (/^otpauth:\/\//i.test(raw)) {
            try {
              var info = parseOtpauthUri(raw);
              if (info.isHotp) {
                badLines.push(i + 1);
                continue;
              }
              nextEntries.push({
                id: 'L' + i,
                lineNum: i + 1,
                name: info.name,
                secret: info.secret,
                algorithm: info.algorithm,
                digits: info.digits,
                period: info.period
              });
              continue;
            } catch (e) {
              badLines.push(i + 1);
              continue;
            }
          }

          var name = '';
          var secretPart = raw;
          var colonIdx = raw.lastIndexOf(':');
          if (colonIdx > 0) {
            var candidate = cleanBase32(raw.slice(colonIdx + 1));
            if (/^[A-Z2-7]{8,}$/.test(candidate)) {
              name = raw.slice(0, colonIdx).trim();
              secretPart = candidate;
            }
          }

          var cleaned = cleanBase32(secretPart);
          if (!cleaned || !/^[A-Z2-7]+$/.test(cleaned)) {
            badLines.push(i + 1);
            continue;
          }

          var meta = scannedMeta[cleaned];
          nextEntries.push({
            id: 'L' + i,
            lineNum: i + 1,
            name: name,
            secret: cleaned,
            algorithm: meta ? meta.algorithm : defaultAlgo,
            digits: meta ? meta.digits : defaultDigits,
            period: meta ? meta.period : defaultPeriod
          });
        }

        parsedEntries = nextEntries;
        invalidLineNumbers = badLines;
        renderInputStatus();
      }

      function appendScannedSecret(newData) {
        if (newData.algorithm !== 'SHA1' || newData.digits !== 6 || newData.period !== 30) {
          scannedMeta[newData.secret] = {
            algorithm: newData.algorithm,
            digits: newData.digits,
            period: newData.period
          };
        }
        var formattedLine = newData.name ? (newData.name + ': ' + newData.secret) : newData.secret;
        var existing = secretTextarea.value.replace(/\s+$/, '');
        if (!existing.trim()) {
          secretTextarea.value = formattedLine;
          parseTextareaEntries();
          return 1;
        }
        secretTextarea.value = existing + '\n' + formattedLine;
        parseTextareaEntries();
        return secretTextarea.value.split(/\r?\n/).length;
      }

      function renderQrPanelTexts() {
        if (!lastQrResult) return;
        var st = lastQrResult;
        var status = t('statusDone');
        var rawOut = st.rawText || t('noText');
        var tags = [];

        if (st.kind === 'noqr') {
          status = t('statusNoQr');
          rawOut = t('rawNoQr');
          tags = [t('tagImgSize', { w: st.nw, h: st.nh })];
        } else if (st.kind === 'hotp') {
          status = t('statusHotp');
          tags = [t('tagHotpType')];
        } else if (st.kind === 'totp') {
          status = t('statusTotp', { n: st.lineNum });
          var dTxt = st.info.digits === 8 ? t('digits8') : t('digits6');
          tags = [
            t('tagName', { v: st.info.name || t('keySeq', { n: st.lineNum }) }),
            t('tagSecret', { v: st.info.secret }),
            t('tagAlgo', { v: st.info.algorithm }),
            t('tagDigits', { v: dTxt }),
            t('tagPeriod', { v: st.info.period })
          ];
        } else if (st.kind === 'base32') {
          status = t('statusBase32', { n: st.lineNum });
          tags = [
            t('tagSecret', { v: st.secret }),
            t('tagAlgo', { v: 'SHA-1' }),
            t('tagDigits', { v: t('digits6') }),
            t('tagPeriod', { v: 30 })
          ];
        } else if (st.kind === 'plain') {
          status = t('statusPlainQr');
          tags = [t('tagLen', { n: st.rawText.length })];
        }

        lastQrRaw = st.kind === 'noqr' ? t('rawNoQr') : (st.rawText || '');
        qrStatusPill.textContent = status;
        qrRawOutput.textContent = rawOut;
        qrRawOutput.classList.toggle('is-empty', !lastQrRaw);
        copyRawBtn.disabled = !lastQrRaw;

        qrParsedTags.innerHTML = tags.map(function (tag) {
          return '<span class="tag-pill">' + helpers.escapeHtml(tag) + '</span>';
        }).join('');

        if (qrPreviewVisual.style.display === 'flex') {
          qrPreviewText.innerHTML = '<div style="font-size:0.78rem;color:var(--t-text-muted);">' + helpers.escapeHtml(t('qrContinue')) + '</div>';
          var existingImg = qrPreviewVisual.querySelector('img');
          if (existingImg) existingImg.alt = t('imgAlt');
        }
      }

      function showQrPanelResult(stateObj, previewImgNode) {
        lastQrResult = stateObj;
        if (previewImgNode) {
          qrPreviewVisual.innerHTML = '';
          qrPreviewVisual.appendChild(previewImgNode);
          qrPreviewVisual.style.display = 'flex';
        }
        renderQrPanelTexts();
      }

      function resetQrPanel() {
        lastQrRaw = '';
        lastQrResult = null;
        revokePreviewUrl();
        qrPreviewVisual.innerHTML = '';
        qrPreviewVisual.style.display = 'none';
        qrPreviewText.innerHTML =
          '<div style="font-weight:700;color:var(--t-text-secondary);margin-bottom:0.25rem;" data-i18n="qrDropMain">' +
            helpers.escapeHtml(t('qrDropMain')) +
          '</div>' +
          '<div data-i18n="qrDropSub">' + helpers.escapeHtml(t('qrDropSub')) + '</div>';
        qrStatusPill.textContent = t('qrWaitingPill');
        qrRawOutput.textContent = t('qrRawEmpty');
        qrRawOutput.classList.add('is-empty');
        copyRawBtn.disabled = true;
        qrParsedTags.innerHTML = '';
      }

      function tryDecodeCanvas(img, w, h) {
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = w < img.naturalWidth;
        ctx.drawImage(img, 0, 0, w, h);
        var imgData = ctx.getImageData(0, 0, w, h);
        return window.jsQR(imgData.data, w, h, { inversionAttempts: 'attemptBoth' });
      }

      function decodeQrFromBlob(blob) {
        if (!blob || disposed) return;
        var objUrl = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          if (disposed) {
            URL.revokeObjectURL(objUrl);
            return;
          }
          var nw = img.naturalWidth || img.width;
          var nh = img.naturalHeight || img.height;
          var decoded = null;

          try {
            if (nw > 1600 || nh > 1600) {
              var ratio = Math.min(1600 / nw, 1600 / nh);
              decoded = tryDecodeCanvas(img, Math.round(nw * ratio), Math.round(nh * ratio));
            }
            if (!decoded) {
              if (nw <= 3200 && nh <= 3200) {
                decoded = tryDecodeCanvas(img, nw, nh);
              } else {
                var fallbackRatio = Math.min(2400 / nw, 2400 / nh);
                decoded = tryDecodeCanvas(img, Math.round(nw * fallbackRatio), Math.round(nh * fallbackRatio));
              }
            }
            if (!decoded && (nw < 360 || nh < 360)) {
              decoded = tryDecodeCanvas(img, nw * 2, nh * 2);
            }
          } catch (e) {}

          revokePreviewUrl();
          currentPreviewUrl = objUrl;
          var previewImg = document.createElement('img');
          previewImg.src = objUrl;
          previewImg.alt = t('imgAlt');

          if (!decoded || !decoded.data) {
            showQrPanelResult({ kind: 'noqr', nw: nw, nh: nh }, previewImg);
            helpers.showToast(t('toastNoQr'));
            return;
          }

          var rawText = decoded.data.trim();
          if (/^otpauth:\/\//i.test(rawText)) {
            try {
              var info = parseOtpauthUri(rawText);
              if (info.isHotp) {
                showQrPanelResult({ kind: 'hotp', rawText: rawText }, previewImg);
                helpers.showToast(t('toastHotp'));
                return;
              }
              var lineNum = appendScannedSecret(info);
              tickOutputs();
              showQrPanelResult({ kind: 'totp', rawText: rawText, lineNum: lineNum, info: info }, previewImg);
              helpers.showToast(t('toastTotpOk', { n: lineNum }));
              return;
            } catch (err) {}
          }

          var maybeBase32 = cleanBase32(rawText);
          if (/^[A-Z2-7]{8,}$/.test(maybeBase32)) {
            var b32Line = appendScannedSecret({ name: '', secret: maybeBase32, algorithm: 'SHA1', digits: 6, period: 30 });
            tickOutputs();
            showQrPanelResult({ kind: 'base32', rawText: rawText, lineNum: b32Line, secret: maybeBase32 }, previewImg);
            helpers.showToast(t('toastBase32Ok', { n: b32Line }));
            return;
          }

          showQrPanelResult({ kind: 'plain', rawText: rawText }, previewImg);
          helpers.showToast(t('toastPlainQr'));
        };
        img.onerror = function () {
          URL.revokeObjectURL(objUrl);
          if (!disposed) helpers.showToast(t('toastImgErr'));
        };
        img.src = objUrl;
      }

      function getCachedTotp(item) {
        var cacheKey = item.secret + '|' + item.algorithm + '|' + item.digits + '|' + item.period;
        if (!totpCache[cacheKey]) {
          totpCache[cacheKey] = {
            totp: new window.OTPAuth.TOTP({
              algorithm: item.algorithm,
              digits: item.digits,
              period: item.period,
              secret: window.OTPAuth.Secret.fromBase32(item.secret)
            }),
            slot: NaN,
            offset: NaN,
            code: '',
            next: ''
          };
        }
        return totpCache[cacheKey];
      }

      function tickOutputs() {
        var nowD = new Date();
        var localStr = nowD.toTimeString().slice(0, 8);
        var utcStr = nowD.toISOString().slice(11, 19);
        if (localStr !== lastClockLocal) {
          lastClockLocal = localStr;
          clockLocalEl.textContent = localStr;
        }
        if (utcStr !== lastClockUtc) {
          lastClockUtc = utcStr;
          clockUtcEl.textContent = utcStr;
        }

        var nowMs = Date.now() + offsetSec * 1000;
        var validItems = [];
        var digitSuffix = helpers.isEn() ? 'd' : '位';

        for (var idx = 0; idx < parsedEntries.length; idx++) {
          var item = parsedEntries[idx];
          try {
            var tc = getCachedTotp(item);
            if (!tc) continue;
            var pMs = tc.totp.period * 1000;
            var slot = Math.floor(nowMs / pMs);
            if (tc.slot !== slot || tc.offset !== offsetSec) {
              tc.slot = slot;
              tc.offset = offsetSec;
              tc.code = tc.totp.generate({ timestamp: nowMs });
              tc.next = tc.totp.generate({ timestamp: nowMs + pMs });
            }
            var remMs = pMs - (((nowMs % pMs) + pMs) % pMs);
            var remS = Math.ceil(remMs / 1000);
            var dashOffset = (RING_C * (1 - remMs / pMs)).toFixed(2);
            var customName = item.name.trim();
            validItems.push({
              id: item.id,
              title: customName || t('keySeq', { n: idx + 1 }),
              unnamed: !customName,
              algo: item.algorithm,
              digits: item.digits,
              digitSuffix: digitSuffix,
              remS: remS,
              dashOffset: dashOffset,
              code: tc.code,
              next: tc.next
            });
          } catch (e) {}
        }

        var liveCountStr = String(validItems.length);
        if (liveCountStr !== lastLiveCount) {
          lastLiveCount = liveCountStr;
          liveCountEl.textContent = liveCountStr;
        }

        if (validItems.length === 0) {
          if (lastGridSignature !== '__empty__') {
            lastGridSignature = '__empty__';
            cardCache = Object.create(null);
            codeGrid.className = 'totp-cards';
            codeGrid.innerHTML = '<div class="empty-state">' + helpers.escapeHtml(t('emptyGrid')) + '</div>';
          }
          return;
        }

        var nextGridClass = 'totp-cards ' + (validItems.length === 1 ? 'count-1' : (validItems.length === 2 ? 'count-2' : 'count-3'));
        if (codeGrid.className !== nextGridClass) {
          codeGrid.className = nextGridClass;
        }

        var sig = validItems.map(function (v) { return v.id; }).join(',');
        if (sig !== lastGridSignature) {
          lastGridSignature = sig;
          cardCache = Object.create(null);
          var clickCopyTitle = helpers.escapeHtml(t('clickToCopy'));
          var ringTitle = helpers.escapeHtml(t('ringTitle'));
          var nextLbl = helpers.escapeHtml(t('nextLabel'));
          var copyLbl = helpers.escapeHtml(t('copy'));

          codeGrid.innerHTML = validItems.map(function (v) {
            return (
              '<div class="code-card" data-cid="' + v.id + '">' +
                '<div class="code-head">' +
                  '<span class="code-name js-cname"></span>' +
                  '<span class="code-meta mono js-cmeta"></span>' +
                '</div>' +
                '<button type="button" class="code-num js-cnum" title="' + clickCopyTitle + '"></button>' +
                '<div class="ring-wrap" title="' + ringTitle + '">' +
                  '<svg class="ring-svg" viewBox="0 0 100 100">' +
                    '<circle class="ring-track" cx="50" cy="50" r="38"></circle>' +
                    '<circle class="ring-prog js-cring" cx="50" cy="50" r="38" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="0"></circle>' +
                  '</svg>' +
                  '<span class="ring-sec js-csec"></span>' +
                '</div>' +
                '<div class="code-foot">' +
                  '<span class="code-meta">' + nextLbl + ' <strong class="mono js-cnext"></strong></span>' +
                  '<button type="button" class="btn btn-sm btn-primary js-ccopy">' + copyLbl + '</button>' +
                '</div>' +
              '</div>'
            );
          }).join('');

          var cardNodes = codeGrid.querySelectorAll('.code-card');
          for (var c = 0; c < cardNodes.length; c++) {
            var cardEl = cardNodes[c];
            cardCache[cardEl.getAttribute('data-cid')] = {
              nameEl: cardEl.querySelector('.js-cname'),
              metaEl: cardEl.querySelector('.js-cmeta'),
              numBtn: cardEl.querySelector('.js-cnum'),
              copyBtn: cardEl.querySelector('.js-ccopy'),
              ringEl: cardEl.querySelector('.js-cring'),
              secEl: cardEl.querySelector('.js-csec'),
              nextEl: cardEl.querySelector('.js-cnext')
            };
          }
        }

        for (var i = 0; i < validItems.length; i++) {
          var v = validItems[i];
          var ref = cardCache[String(v.id)];
          if (!ref) continue;

          if (ref.lastTitle !== v.title) {
            ref.lastTitle = v.title;
            ref.nameEl.textContent = v.title;
          }
          if (ref.lastUnnamed !== v.unnamed) {
            ref.lastUnnamed = v.unnamed;
            ref.nameEl.classList.toggle('unnamed', v.unnamed);
          }

          var metaStr = v.algo + ' · ' + v.digits + v.digitSuffix;
          if (ref.lastMeta !== metaStr) {
            ref.lastMeta = metaStr;
            ref.metaEl.textContent = metaStr;
          }

          if (ref.lastCode !== v.code) {
            ref.lastCode = v.code;
            ref.numBtn.textContent = formatCodeDisplay(v.code);
            ref.numBtn.setAttribute('data-copy', v.code);
            ref.copyBtn.setAttribute('data-copy', v.code);
          }

          if (ref.lastNext !== v.next) {
            ref.lastNext = v.next;
            ref.nextEl.textContent = formatCodeDisplay(v.next);
          }

          var exp = v.remS <= 5;
          if (ref.lastDash !== v.dashOffset) {
            ref.lastDash = v.dashOffset;
            ref.ringEl.style.strokeDashoffset = v.dashOffset;
          }
          if (ref.lastExp !== exp) {
            ref.lastExp = exp;
            ref.ringEl.classList.toggle('exp', exp);
            ref.secEl.classList.toggle('exp', exp);
          }
          var remStr = v.remS + 's';
          if (ref.lastRem !== remStr) {
            ref.lastRem = remStr;
            ref.secEl.textContent = remStr;
          }
        }
      }

      container.querySelector('#totpViewModeSeg').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-vm]');
        if (!btn) return;
        viewMode = btn.getAttribute('data-vm');
        container.querySelectorAll('#totpViewModeSeg .layout-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        if (viewMode === 'split') {
          flowShell.classList.add('mode-split');
          leftCol.appendChild(qrSection);
        } else {
          flowShell.classList.remove('mode-split');
          rightCol.insertBefore(qrSection, rightCol.lastElementChild);
        }
      });

      secretTextarea.addEventListener('input', function () {
        parseTextareaEntries();
        tickOutputs();
      });

      maskBtn.addEventListener('click', function () {
        isMasked = !isMasked;
        secretTextarea.classList.toggle('secret-masked', isMasked);
        maskBtn.textContent = isMasked ? t('show') : t('hide');
      });

      paramsToggleBtn.addEventListener('click', function () {
        paramsOpen = !paramsOpen;
        paramsBar.classList.toggle('open', paramsOpen);
        paramsToggleBtn.setAttribute('aria-expanded', paramsOpen ? 'true' : 'false');
      });

      defAlgoSel.addEventListener('change', function () {
        defaultAlgo = defAlgoSel.value;
        updateParamsCustomDot();
        parseTextareaEntries();
        tickOutputs();
      });

      defDigitsSel.addEventListener('change', function () {
        defaultDigits = parseInt(defDigitsSel.value, 10) || 6;
        updateParamsCustomDot();
        parseTextareaEntries();
        tickOutputs();
      });

      defPeriodInp.addEventListener('input', function () {
        var v = parseInt(defPeriodInp.value, 10);
        defaultPeriod = (v >= 5 && v <= 300) ? v : 30;
        updateParamsCustomDot();
        parseTextareaEntries();
        tickOutputs();
      });

      container.querySelector('#totpClearAllBtn').addEventListener('click', function () {
        secretTextarea.value = '';
        scannedMeta = Object.create(null);
        totpCache = Object.create(null);
        parseTextareaEntries();
        resetQrPanel();
        tickOutputs();
        secretTextarea.focus();
      });

      copyRawBtn.addEventListener('click', function () {
        if (lastQrRaw) helpers.copyText(lastQrRaw, t('toastRawCopied'));
      });

      container.querySelector('#totpPickQrBtn').addEventListener('click', function () { qrFileInput.click(); });
      qrDropBox.addEventListener('click', function () { qrFileInput.click(); });
      qrFileInput.addEventListener('change', function () {
        if (qrFileInput.files && qrFileInput.files[0]) {
          decodeQrFromBlob(qrFileInput.files[0]);
          qrFileInput.value = '';
        }
      });
      qrDropBox.addEventListener('dragover', function (e) {
        e.preventDefault();
        qrDropBox.classList.add('dragover');
      });
      qrDropBox.addEventListener('dragleave', function () {
        qrDropBox.classList.remove('dragover');
      });
      qrDropBox.addEventListener('drop', function (e) {
        e.preventDefault();
        qrDropBox.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          decodeQrFromBlob(e.dataTransfer.files[0]);
        }
      });

      function onDocumentPaste(e) {
        if (helpers.isActive && !helpers.isActive()) return;
        var cd = e.clipboardData;
        if (!cd) return;
        var imgFile = null;
        if (cd.items) {
          for (var i = 0; i < cd.items.length; i++) {
            if (cd.items[i].type && cd.items[i].type.indexOf('image/') === 0) {
              imgFile = cd.items[i].getAsFile();
              break;
            }
          }
        }
        if (!imgFile && cd.files && cd.files.length > 0) {
          for (var j = 0; j < cd.files.length; j++) {
            if (cd.files[j].type && cd.files[j].type.indexOf('image/') === 0) {
              imgFile = cd.files[j];
              break;
            }
          }
        }
        if (imgFile) {
          e.preventDefault();
          decodeQrFromBlob(imgFile);
        }
      }
      document.addEventListener('paste', onDocumentPaste);

      container.querySelector('#totpOffsetSeg').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-off]');
        if (!btn) return;
        offsetSec = parseInt(btn.getAttribute('data-off'), 10) || 0;
        container.querySelectorAll('#totpOffsetSeg .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        tickOutputs();
      });

      codeGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-copy]');
        if (!btn) return;
        var code = btn.getAttribute('data-copy');
        if (code) helpers.copyText(code, t('toastCodeCopied', { code: code }));
      });

      function startTimer() {
        if (timerId !== null || disposed) return;
        timerId = window.setInterval(tickOutputs, 250);
      }

      function stopTimer() {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }

      function onVisibilityChange() {
        if (document.hidden || (helpers.isActive && !helpers.isActive())) {
          stopTimer();
        } else {
          tickOutputs();
          startTimer();
        }
      }
      document.addEventListener('visibilitychange', onVisibilityChange);

      if (helpers.onDeactivate) helpers.onDeactivate(stopTimer);
      if (helpers.onActivate) {
        helpers.onActivate(function () {
          if (!document.hidden) {
            tickOutputs();
            startTimer();
          }
        });
      }

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        maskBtn.textContent = isMasked ? t('show') : t('hide');
        renderInputStatus();
        lastGridSignature = '';
        tickOutputs();
        renderQrPanelTexts();
      });

      parseTextareaEntries();
      tickOutputs();
      if (!document.hidden) startTimer();
      secretTextarea.focus();

      return function cleanup() {
        disposed = true;
        document.removeEventListener('paste', onDocumentPaste);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stopTimer();
        revokePreviewUrl();
        parsedEntries = [];
        scannedMeta = Object.create(null);
        totpCache = Object.create(null);
        cardCache = Object.create(null);
        lastQrRaw = '';
        lastQrResult = null;
        qrPreviewVisual.innerHTML = '';
      };
    }
  });
})();
