(function () {
  'use strict';

  var RING_C = 2 * Math.PI * 38;

  var DICT = {
    'zh-CN': {
      title: '在线 2FA 动态验证码',
      subtitle: '纯离线本地 TOTP 计算与二维码识别（支持页面任意处 Ctrl+V 粘贴二维码截图，所有密钥仅驻留内存）',
      pastePill: '全页面支持 Ctrl+V 粘贴二维码截图',
      viewModeAria: '页面排版模式',
      vmVertical: '竖向流式',
      vmSplit: '左右双栏',
      addRow: '+ 添加密钥框',
      pickQr: '选择二维码图片',
      clearAll: '清空全部',
      multilineTip: '提示：粘贴多行文本会自动拆分为多个独立编辑框',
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
      qrRawEmpty: '在页面任意位置按 Ctrl+V 粘贴二维码截图（或拖拽/选择图片），此处会打出完整二维码原文内容，并自动填入密钥框...',
      qrDropTitle: '点击选择或直接拖拽二维码图片到此处',
      qrDropMain: '拖拽图片 / 点击上传 / Ctrl+V',
      qrDropSub: '自动识别二维码并填入密钥框',
      qrContinue: '可继续 Ctrl+V 粘贴新图片识别',
      guideTitle: 'ⓘ 使用说明',
      guideNote: '本工具为纯离线 2FA（TOTP）验证器与二维码转文本助手，所有计算与识图均在本地浏览器内存中完成，不发送网络请求、不写入本地存储。',
      guideLi1: '1. <strong>全页面 Ctrl+V 识图</strong>：截图包含 2FA 二维码的图片后，直接在本页面任意位置按 <span class="mono">Ctrl+V</span>（或拖入图片），自动打出二维码原文，并自动提取账号名称（如 <span class="mono">GitHub:xxx</span>）、纯 Base32 密钥与算法/位数/周期填入密钥框。',
      guideLi2: '2. <strong>智能复用与多框管理</strong>：若当前或列表中已有空编辑框会直接填入，仅当所有框都已有密钥时才自动新增；名称留空时按灰色 <span class="mono">密钥 #1</span>、<span class="mono">密钥 #2</span> 顺序显示。',
      guideLi3: '3. <strong>多行自动拆分</strong>：在任意密钥框内粘贴多行文本（支持 <span class="mono">名称:密钥</span> 或多条 <span class="mono">otpauth://</span>），会自动拆成多条独立编辑框。',
      guideLi4: '4. <strong>时间偏移校验</strong>：若验证码不匹配，可核对上方本机/UTC 时间，或切换 <span class="mono">-30s / +30s</span> 查看相邻时间片动态码。',
      guideLi5: '5. <strong>隐私安全</strong>：关闭或刷新页面后，所有密钥与图片预览立即销毁。',
      keySeq: '密钥 #{n}',
      secretPlaceholder: 'Base32 纯密钥 或 粘贴 otpauth:// 链接 / 多行文本...',
      algoTitle: '哈希算法',
      digitsTitle: '验证码位数',
      digits6: '6位',
      digits8: '8位',
      periodTitle: '周期（秒）',
      hide: '隐藏',
      show: '显示',
      del: '删除',
      errBase32: '密钥格式有误：Base32 仅允许 A–Z 与 2–7',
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
      toastTotpOk: '二维码识别成功：已填入密钥 #{n}',
      statusBase32: '已识别纯密钥二维码 · 已填入第 {n} 行',
      toastBase32Ok: '已识别 Base32 密钥并填入密钥 #{n}',
      statusPlainQr: '已识别文本二维码（非 2FA 格式）',
      tagLen: '长度: {n} 字符',
      toastPlainQr: '已识别二维码原文',
      toastImgErr: '图片读取失败',
      toastOtpauth: '已从 otpauth:// 自动提取名称与纯密钥',
      toastSplit: '已自动拆分为 {n} 个独立编辑框',
      toastRawCopied: '二维码原文已复制',
      toastCodeCopied: '验证码 {code} 已复制'
    },
    'en': {
      title: 'Online 2FA Authenticator',
      subtitle: '100% offline TOTP generator & QR decoder (press Ctrl+V anywhere to paste QR screenshots — keys stay in memory only)',
      pastePill: 'Ctrl+V QR images anywhere',
      viewModeAria: 'Page layout mode',
      vmVertical: 'Stacked Flow',
      vmSplit: 'Split View',
      addRow: '+ Add Key',
      pickQr: 'Select QR Image',
      clearAll: 'Clear All',
      multilineTip: 'Tip: pasting multiple lines auto-splits into separate key rows',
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
      qrDropSub: 'Auto-decode QR & fill key row',
      qrContinue: 'Paste another image with Ctrl+V anytime',
      guideTitle: 'ⓘ How to Use',
      guideNote: 'This offline 2FA (TOTP) authenticator and QR decoder runs entirely inside browser memory — zero network requests, zero local storage.',
      guideLi1: '1. <strong>Whole-page Ctrl+V QR Scan</strong>: Take a screenshot of a 2FA QR code and press <span class="mono">Ctrl+V</span> anywhere (or drop an image) to print the raw URI and extract the account name (e.g. <span class="mono">GitHub:xxx</span>), plain Base32 secret, and parameters.',
      guideLi2: '2. <strong>Smart Row Reuse</strong>: Empty rows are filled first; new rows are added only when all existing boxes already contain keys. Blank labels display as <span class="mono">Key #1</span>, <span class="mono">Key #2</span>.',
      guideLi3: '3. <strong>Multi-line Auto-Split</strong>: Paste multiple lines (<span class="mono">Name:Secret</span> or multiple <span class="mono">otpauth://</span> URIs) into a secret field to split them into separate rows.',
      guideLi4: '4. <strong>Clock Offset</strong>: Verify Local/UTC time above, or toggle <span class="mono">-30s / +30s</span> to inspect adjacent time windows.',
      guideLi5: '5. <strong>Privacy</strong>: Closing or refreshing this page wipes all secrets and image previews immediately.',
      keySeq: 'Key #{n}',
      secretPlaceholder: 'Base32 secret, or paste otpauth:// URI / multiple lines...',
      algoTitle: 'Hash Algorithm',
      digitsTitle: 'Code Digits',
      digits6: '6 digits',
      digits8: '8 digits',
      periodTitle: 'Period (sec)',
      hide: 'Hide',
      show: 'Show',
      del: 'Delete',
      errBase32: 'Invalid Base32 secret: only A–Z and 2–7 allowed',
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
      statusTotp: 'TOTP QR decoded · Filled row #{n}',
      tagName: 'Account: {v}',
      tagSecret: 'Secret: {v}',
      tagAlgo: 'Algo: {v}',
      tagDigits: 'Digits: {v}',
      tagPeriod: 'Period: {v}s',
      toastTotpOk: 'QR decoded: filled Key #{n}',
      statusBase32: 'Plain Base32 QR decoded · Filled row #{n}',
      toastBase32Ok: 'Base32 secret decoded into Key #{n}',
      statusPlainQr: 'Text QR decoded (non-2FA)',
      tagLen: 'Length: {n} chars',
      toastPlainQr: 'Raw QR content decoded',
      toastImgErr: 'Failed to load image',
      toastOtpauth: 'Extracted account name & Base32 secret from otpauth://',
      toastSplit: 'Auto-split into {n} separate key rows',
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
    description: '支持多条独立密钥框、多行粘贴自动拆分、全页面 Ctrl+V 粘贴二维码图片识别原文并提取纯 Base32 密钥，即用即走刷新清空。',
    i18n: {
      en: {
        name: '2FA / TOTP',
        subtitle: 'TOTP Codes · QR Scanner',
        description: 'Multiple secret rows, auto multiline split, and whole-page Ctrl+V QR screenshot decoding to plain Base32 secrets in memory.'
      }
    },
    keywords: ['2fa', 'totp', 'otp', 'mfa', 'authenticator', 'qr', '动态码', '两步验证', '二维码'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path><circle cx="12" cy="16" r="1"></circle></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };

      var nextId = 1;
      var entries = [
        { id: nextId++, name: '', secret: '', algorithm: 'SHA1', digits: 6, period: 30, masked: false }
      ];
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
            '<span class="paste-hint-pill" data-i18n="pastePill"></span>' +
            '<div class="layout-switcher" id="totpViewModeSeg" role="group" data-i18n-aria="viewModeAria">' +
              '<button type="button" class="layout-btn active" data-vm="vertical" data-i18n="vmVertical"></button>' +
              '<button type="button" class="layout-btn" data-vm="split" data-i18n="vmSplit"></button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="flow-shell" id="totpFlowShell">' +
          '<div class="flow-col" id="totpLeftCol">' +
            '<section class="wb-card">' +
              '<div class="entry-list single-entry" id="totpEntryList"></div>' +

              '<div class="toolbar-foot">' +
                '<div class="toolbar-foot-actions">' +
                  '<button type="button" class="btn btn-primary" id="totpAddRowBtn" data-i18n="addRow"></button>' +
                  '<button type="button" class="btn" id="totpPickQrBtn" data-i18n="pickQr"></button>' +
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
      var entryList = container.querySelector('#totpEntryList');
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

      function findEntry(id) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].id === id) return i;
        }
        return -1;
      }

      function parseLineToEntry(line) {
        var s = line.trim();
        if (!s) return null;
        if (/^otpauth:\/\//i.test(s)) {
          try {
            var info = parseOtpauthUri(s);
            if (info.isHotp) return { name: '', secret: '', algorithm: 'SHA1', digits: 6, period: 30, masked: false };
            return { name: info.name, secret: info.secret, algorithm: info.algorithm, digits: info.digits, period: info.period, masked: false };
          } catch (e) {
            return { name: '', secret: s, algorithm: 'SHA1', digits: 6, period: 30, masked: false };
          }
        }
        var colon = s.lastIndexOf(':');
        if (colon > 0) {
          return {
            name: s.slice(0, colon).trim(),
            secret: cleanBase32(s.slice(colon + 1)),
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            masked: false
          };
        }
        return { name: '', secret: cleanBase32(s), algorithm: 'SHA1', digits: 6, period: 30, masked: false };
      }

      var SUPPORTS_TEXT_SECURITY =
        typeof document !== 'undefined' &&
        document.documentElement &&
        'webkitTextSecurity' in document.documentElement.style;

      function renderRows() {
        entryList.classList.toggle('single-entry', entries.length === 1);
        var secretPh = helpers.escapeHtml(t('secretPlaceholder'));
        var algTitle = helpers.escapeHtml(t('algoTitle'));
        var digTitle = helpers.escapeHtml(t('digitsTitle'));
        var perTitle = helpers.escapeHtml(t('periodTitle'));
        var d6 = helpers.escapeHtml(t('digits6'));
        var d8 = helpers.escapeHtml(t('digits8'));
        var hideTxt = helpers.escapeHtml(t('hide'));
        var showTxt = helpers.escapeHtml(t('show'));
        var delTxt = helpers.escapeHtml(t('del'));

        entryList.innerHTML = entries.map(function (item, idx) {
          var seqLabel = t('keySeq', { n: idx + 1 });
          var usePwdType = item.masked && !SUPPORTS_TEXT_SECURITY;
          var secretCls = 'input mono row-secret' + (item.masked ? ' secret-masked' : '');
          var errMsg = '';
          if (item.secret && !/^[A-Z2-7]+$/.test(cleanBase32(item.secret)) && !/^otpauth:\/\//i.test(item.secret.trim())) {
            errMsg = t('errBase32');
          }
          return (
            '<div class="entry-row" data-id="' + item.id + '">' +
              '<div class="entry-grid">' +
                '<span class="entry-idx">#' + (idx + 1) + '</span>' +
                '<input type="text" class="input row-name" placeholder="' + helpers.escapeHtml(seqLabel) + '" value="' + helpers.escapeHtml(item.name) + '" autocomplete="off">' +
                '<input type="' + (usePwdType ? 'password' : 'text') + '" class="' + secretCls + '" placeholder="' + secretPh + '" value="' + helpers.escapeHtml(item.secret) + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' +
                '<div class="entry-params">' +
                  '<select class="select row-algo" title="' + algTitle + '">' +
                    '<option value="SHA1"' + (item.algorithm === 'SHA1' ? ' selected' : '') + '>SHA-1</option>' +
                    '<option value="SHA256"' + (item.algorithm === 'SHA256' ? ' selected' : '') + '>SHA-256</option>' +
                    '<option value="SHA512"' + (item.algorithm === 'SHA512' ? ' selected' : '') + '>SHA-512</option>' +
                  '</select>' +
                  '<select class="select row-digits" title="' + digTitle + '">' +
                    '<option value="6"' + (item.digits === 6 ? ' selected' : '') + '>' + d6 + '</option>' +
                    '<option value="8"' + (item.digits === 8 ? ' selected' : '') + '>' + d8 + '</option>' +
                  '</select>' +
                  '<input type="number" class="input inp-per mono row-period" min="5" max="300" value="' + item.period + '" title="' + perTitle + '">' +
                '</div>' +
                '<div class="entry-actions">' +
                  '<button type="button" class="btn row-mask">' + (item.masked ? showTxt : hideTxt) + '</button>' +
                  '<button type="button" class="btn btn-danger row-del">' + delTxt + '</button>' +
                '</div>' +
              '</div>' +
              (errMsg ? '<div class="entry-err">' + helpers.escapeHtml(errMsg) + '</div>' : '') +
            '</div>'
          );
        }).join('');
      }

      function fillRowWithScanned(row, newData) {
        if (!row.name.trim() && newData.name) {
          row.name = newData.name;
        }
        row.secret = newData.secret;
        row.algorithm = newData.algorithm;
        row.digits = newData.digits;
        row.period = newData.period;
      }

      function addScannedEntry(newData) {
        var activeEl = document.activeElement;
        if (activeEl && activeEl.closest) {
          var activeRowEl = activeEl.closest('.entry-row');
          if (activeRowEl && container.contains(activeRowEl)) {
            var activeIdx = findEntry(parseInt(activeRowEl.getAttribute('data-id'), 10));
            if (activeIdx >= 0 && !entries[activeIdx].secret.trim()) {
              fillRowWithScanned(entries[activeIdx], newData);
              return activeIdx;
            }
          }
        }
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].secret.trim()) {
            fillRowWithScanned(entries[i], newData);
            return i;
          }
        }
        entries.push({
          id: nextId++,
          name: newData.name || '',
          secret: newData.secret,
          algorithm: newData.algorithm,
          digits: newData.digits,
          period: newData.period,
          masked: false
        });
        return entries.length - 1;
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
          status = t('statusTotp', { n: st.rowIndex + 1 });
          var dTxt = st.info.digits === 8 ? t('digits8') : t('digits6');
          tags = [
            t('tagName', { v: st.info.name || t('keySeq', { n: st.rowIndex + 1 }) }),
            t('tagSecret', { v: st.info.secret }),
            t('tagAlgo', { v: st.info.algorithm }),
            t('tagDigits', { v: dTxt }),
            t('tagPeriod', { v: st.info.period })
          ];
        } else if (st.kind === 'base32') {
          status = t('statusBase32', { n: st.rowIndex + 1 });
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
              var targetIdx = addScannedEntry(info);
              renderRows();
              tickOutputs();
              showQrPanelResult({ kind: 'totp', rawText: rawText, rowIndex: targetIdx, info: info }, previewImg);
              helpers.showToast(t('toastTotpOk', { n: targetIdx + 1 }));
              return;
            } catch (err) {}
          }

          var maybeBase32 = cleanBase32(rawText);
          if (/^[A-Z2-7]{8,}$/.test(maybeBase32)) {
            var b32Idx = addScannedEntry({ name: '', secret: maybeBase32, algorithm: 'SHA1', digits: 6, period: 30 });
            renderRows();
            tickOutputs();
            showQrPanelResult({ kind: 'base32', rawText: rawText, rowIndex: b32Idx, secret: maybeBase32 }, previewImg);
            helpers.showToast(t('toastBase32Ok', { n: b32Idx + 1 }));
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
        var cleaned = cleanBase32(item.secret);
        if (!cleaned || !/^[A-Z2-7]+$/.test(cleaned)) {
          item._totpCache = null;
          return null;
        }
        var cacheKey = cleaned + '|' + item.algorithm + '|' + item.digits + '|' + item.period;
        if (!item._totpCache || item._totpCache.key !== cacheKey) {
          item._totpCache = {
            key: cacheKey,
            totp: new window.OTPAuth.TOTP({
              algorithm: item.algorithm,
              digits: item.digits,
              period: item.period,
              secret: window.OTPAuth.Secret.fromBase32(cleaned)
            }),
            slot: NaN,
            offset: NaN,
            code: '',
            next: ''
          };
        }
        return item._totpCache;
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

        for (var idx = 0; idx < entries.length; idx++) {
          var item = entries[idx];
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
            var remMs = pMs - (nowMs % pMs);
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
                  '<span class="ring-sec mono js-csec"></span>' +
                '</div>' +
                '<div class="code-foot">' +
                  '<span class="code-meta">' + nextLbl + ' <strong class="mono js-cnext"></strong></span>' +
                  '<button type="button" class="btn btn-copy js-ccopy">' + copyLbl + '</button>' +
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

      entryList.addEventListener('input', function (e) {
        var rowEl = e.target.closest('.entry-row');
        if (!rowEl) return;
        var idx = findEntry(parseInt(rowEl.getAttribute('data-id'), 10));
        if (idx < 0) return;
        var item = entries[idx];

        if (e.target.classList.contains('row-name')) {
          item.name = e.target.value;
          tickOutputs();
          return;
        }
        if (e.target.classList.contains('row-secret')) {
          var val = e.target.value.trim();
          if (/^otpauth:\/\//i.test(val)) {
            try {
              var info = parseOtpauthUri(val);
              if (!info.isHotp) {
                if (info.name) item.name = info.name;
                item.secret = info.secret;
                item.algorithm = info.algorithm;
                item.digits = info.digits;
                item.period = info.period;
                renderRows();
                tickOutputs();
                helpers.showToast(t('toastOtpauth'));
                return;
              }
            } catch (err) {}
          }
          item.secret = e.target.value;
          var errNode = rowEl.querySelector('.entry-err');
          var bad = item.secret.trim() && !/^[A-Z2-7]+$/.test(cleanBase32(item.secret));
          if (bad && !errNode) {
            var d = document.createElement('div');
            d.className = 'entry-err';
            d.textContent = t('errBase32');
            rowEl.appendChild(d);
          } else if (!bad && errNode) {
            errNode.parentNode.removeChild(errNode);
          }
          tickOutputs();
          return;
        }
        if (e.target.classList.contains('row-period')) {
          var rawPer = parseInt(e.target.value, 10);
          if (!isNaN(rawPer) && rawPer >= 5 && rawPer <= 300) {
            item.period = rawPer;
            tickOutputs();
          }
        }
      });

      entryList.addEventListener('change', function (e) {
        var rowEl = e.target.closest('.entry-row');
        if (!rowEl) return;
        var idx = findEntry(parseInt(rowEl.getAttribute('data-id'), 10));
        if (idx < 0) return;
        if (e.target.classList.contains('row-algo')) entries[idx].algorithm = e.target.value;
        if (e.target.classList.contains('row-digits')) entries[idx].digits = parseInt(e.target.value, 10) || 6;
        if (e.target.classList.contains('row-period')) {
          var nextPer = Math.max(5, Math.min(300, parseInt(e.target.value, 10) || 30));
          entries[idx].period = nextPer;
          e.target.value = String(nextPer);
        }
        tickOutputs();
      });

      entryList.addEventListener('paste', function (e) {
        if (!e.target.classList.contains('row-secret')) return;
        var items = e.clipboardData && e.clipboardData.items;
        if (items) {
          for (var k = 0; k < items.length; k++) {
            if (items[k].type && items[k].type.indexOf('image/') === 0) return;
          }
        }
        var files = e.clipboardData && e.clipboardData.files;
        if (files) {
          for (var f = 0; f < files.length; f++) {
            if (files[f].type && files[f].type.indexOf('image/') === 0) return;
          }
        }
        var text = (e.clipboardData && e.clipboardData.getData('text')) || '';
        var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (lines.length >= 2) {
          e.preventDefault();
          var rowEl = e.target.closest('.entry-row');
          var idx = findEntry(parseInt(rowEl.getAttribute('data-id'), 10));
          var parsedList = lines.map(parseLineToEntry).filter(Boolean).map(function (obj) {
            obj.id = nextId++;
            return obj;
          });
          if (idx >= 0 && parsedList.length > 0) {
            var replaceCount = (!entries[idx].name.trim() && !entries[idx].secret.trim()) ? 1 : 0;
            Array.prototype.splice.apply(entries, [idx + (replaceCount ? 0 : 1), replaceCount].concat(parsedList));
            renderRows();
            tickOutputs();
            helpers.showToast(t('toastSplit', { n: parsedList.length }));
          }
        }
      });

      entryList.addEventListener('click', function (e) {
        var rowEl = e.target.closest('.entry-row');
        if (!rowEl) return;
        var idx = findEntry(parseInt(rowEl.getAttribute('data-id'), 10));
        if (idx < 0) return;
        var item = entries[idx];

        if (e.target.classList.contains('row-mask')) {
          item.masked = !item.masked;
          renderRows();
        } else if (e.target.classList.contains('row-del')) {
          if (entries.length === 1) {
            entries[0] = { id: nextId++, name: '', secret: '', algorithm: 'SHA1', digits: 6, period: 30, masked: false };
          } else {
            entries.splice(idx, 1);
          }
          renderRows();
          tickOutputs();
        }
      });

      container.querySelector('#totpAddRowBtn').addEventListener('click', function () {
        entries.push({ id: nextId++, name: '', secret: '', algorithm: 'SHA1', digits: 6, period: 30, masked: false });
        renderRows();
        tickOutputs();
      });

      container.querySelector('#totpClearAllBtn').addEventListener('click', function () {
        entries = [{ id: nextId++, name: '', secret: '', algorithm: 'SHA1', digits: 6, period: 30, masked: false }];
        resetQrPanel();
        renderRows();
        tickOutputs();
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
        if (document.hidden) {
          stopTimer();
        } else {
          tickOutputs();
          startTimer();
        }
      }
      document.addEventListener('visibilitychange', onVisibilityChange);

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        renderRows();
        lastGridSignature = '';
        tickOutputs();
        renderQrPanelTexts();
      });

      renderRows();
      tickOutputs();
      if (!document.hidden) startTimer();

      var firstSecret = container.querySelector('.row-secret');
      if (firstSecret) firstSecret.focus();

      return function cleanup() {
        disposed = true;
        document.removeEventListener('paste', onDocumentPaste);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stopTimer();
        revokePreviewUrl();
        entries = [];
        cardCache = Object.create(null);
        lastQrRaw = '';
        lastQrResult = null;
        qrPreviewVisual.innerHTML = '';
      };
    }
  });
})();
