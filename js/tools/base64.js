(function () {
  'use strict';

  var TEXT_DEBOUNCE_THRESHOLD = 8192;
  var MAX_ENCODE_FILE_BYTES = 20 * 1024 * 1024;   // 20 MB 安全上限避免浏览器内存卡死
  var TEXTAREA_PREVIEW_LIMIT = 32 * 1024;         // 超长结果仅在文本框节选展示前 32 KB，复制与下载仍取完整字符串
  var textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  var textDecoderFatal = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8', { fatal: true }) : null;

  var DICT = {
    'zh-CN': {
      title: 'Base64 编解码',
      subtitle: '纯离线本地转换：完整支持 UTF-8 中文/Emoji、标准与 Base64URL 变体，以及文件/图片与 Base64 双向互转。',
      tabText: '文本编解码',
      tabFile2B64: '文件 → Base64',
      tabB642File: 'Base64 → 图片/文件',
      dirAria: '编解码方向',
      dirEncode: '编码 (文本 → Base64)',
      dirDecode: '解码 (Base64 → 文本)',
      optUrlSafe: 'URL 安全 Base64URL',
      optWrap76: '76字符换行',
      clear: '清空',
      outputPlaceholder: '结果将在此处实时显示...',
      swapBtn: '⇄ 反转使用',
      swapTitle: '将当前结果填入左侧输入框并反转方向',
      copyResult: '复制结果',
      inputLabelEnc: '待编码原文（UTF-8）',
      inputLabelDec: '待解码 Base64（自动兼容标准 / Base64URL / Data URI）',
      inputPhEnc: '在此输入或粘贴需要编码的文本（支持中文与 Emoji）...',
      inputPhDec: '在此粘贴 Base64、JWT 片段或 data:...;base64, 字符串...',
      outTitleB64Url: 'Base64URL 编码结果',
      outTitleB64: 'Base64 编码结果',
      outTitleUtf8: 'UTF-8 解码结果',
      charStat: '{chars} 字符 · {size} ({bytes} B)',
      binaryStat: '二进制 · {size}',
      emptyStat: '0 字符 · 0 B',
      truncatedSuffix: '\n\n...（结果超长已截断预览前 32 KB，点击“复制结果”可复制完整内容）',
      dataUriNotice: '已自动剥离 Data URI 头 ({mime}) 并完成 UTF-8 解码',
      binaryNotice: '解码得到 {size} 二进制数据（非 UTF-8 文本），建议切换到「Base64 → 图片/文件」还原下载。Hex 头部：{hex}',
      fileEncTitle: '文件 / 图片编码为 Base64',
      optDataUri: '附带 Data URI 前缀 (data:...;base64,)',
      dropTitle: '点击选择文件或图片，或拖入此处（单文件建议 ≤ 20 MB）',
      dropHint: '所有字节在本地内存编码，绝不上传至任何服务器',
      copyAllB64: '复制全部 Base64',
      downloadTxt: '下载为 .txt',
      fileOutPh: '选择文件后，此处显示 Base64 / Data URI 编码结果...',
      fileTruncatedSuffix: '\n\n...（结果共 {len} 字符，文本框仅预览前 32 KB；请使用上方“复制全部 Base64”或“下载为 .txt”）',
      toastTooLarge: '文件超过 20 MB（当前 {size}），为防止浏览器内存溢出已拦截',
      toastReadFail: '读取文件失败：{msg}',
      unknownErr: '未知错误',
      restoreTitle: 'Base64 / Data URI 还原为图片或二进制文件',
      restorePh: '在此粘贴完整的 data:image/png;base64,... 或纯 Base64 字符串...',
      downloadDecoded: '下载还原文件',
      tagMime: '识别类型: {mime}',
      tagSize: '文件大小: {size} ({bytes} B)',
      tagExt: '建议后缀: .{ext}',
      previewAlt: 'Base64 解码图片预览',
      toastNoSwap: '当前没有可反转的输出内容',
      toastCopied: '结果已复制到剪贴板',
      toastFileCopied: '文件 Base64 编码已复制',
      errNotB64Uri: '检测到非 Base64 编码的 Data URI（缺少 ;base64, 标记）',
      errBadChars: '包含非法的 Base64 字符（仅允许 A-Z、a-z、0-9、+/ 或 -_ 及末尾 =）',
      errBadPad: '填充符 "=" 位置或数量不正确',
      errBadLen: 'Base64 有效长度不合法（余数为 1，无法解码）',
      errDecodeFail: 'Base64 解码失败：编码格式无效'
    },
    'en': {
      title: 'Base64 Codec',
      subtitle: '100% offline conversion: full UTF-8 Chinese/Emoji support, Standard & Base64URL, plus bidirectional File/Image ↔ Base64.',
      tabText: 'Text Codec',
      tabFile2B64: 'File → Base64',
      tabB642File: 'Base64 → File / Image',
      dirAria: 'Codec direction',
      dirEncode: 'Encode (Text → Base64)',
      dirDecode: 'Decode (Base64 → Text)',
      optUrlSafe: 'URL-Safe Base64URL',
      optWrap76: 'Wrap 76 chars',
      clear: 'Clear',
      outputPlaceholder: 'Result appears here in real time...',
      swapBtn: '⇄ Swap & Invert',
      swapTitle: 'Send output back to input and flip direction',
      copyResult: 'Copy Result',
      inputLabelEnc: 'Plain Text Input (UTF-8)',
      inputLabelDec: 'Base64 Input (auto-supports Standard / Base64URL / Data URI)',
      inputPhEnc: 'Type or paste text to encode (UTF-8 & Emoji supported)...',
      inputPhDec: 'Paste Base64, JWT segment, or data:...;base64, string...',
      outTitleB64Url: 'Base64URL Output',
      outTitleB64: 'Base64 Output',
      outTitleUtf8: 'UTF-8 Decoded Text',
      charStat: '{chars} chars · {size} ({bytes} B)',
      binaryStat: 'Binary · {size}',
      emptyStat: '0 chars · 0 B',
      truncatedSuffix: '\n\n... (Preview truncated at 32 KB — use "Copy Result" for full output)',
      dataUriNotice: 'Stripped Data URI header ({mime}) and decoded UTF-8 successfully',
      binaryNotice: 'Decoded {size} of binary data (not valid UTF-8 text). Switch to "Base64 → File / Image" to download. Hex head: {hex}',
      fileEncTitle: 'Encode File / Image to Base64',
      optDataUri: 'Include Data URI prefix (data:...;base64,)',
      dropTitle: 'Click to select a file or image, or drag & drop here (≤ 20 MB)',
      dropHint: 'All bytes encoded locally in memory — never uploaded',
      copyAllB64: 'Copy Full Base64',
      downloadTxt: 'Download .txt',
      fileOutPh: 'Base64 / Data URI output will appear here after selecting a file...',
      fileTruncatedSuffix: '\n\n... ({len} chars total — preview truncated at 32 KB; use "Copy Full Base64" or "Download .txt")',
      toastTooLarge: 'File exceeds 20 MB ({size}) — blocked to keep browser responsive',
      toastReadFail: 'Failed to read file: {msg}',
      unknownErr: 'Unknown error',
      restoreTitle: 'Restore Base64 / Data URI to Image or Binary File',
      restorePh: 'Paste full data:image/png;base64,... or plain Base64 string...',
      downloadDecoded: 'Download Restored File',
      tagMime: 'MIME: {mime}',
      tagSize: 'Size: {size} ({bytes} B)',
      tagExt: 'Ext: .{ext}',
      previewAlt: 'Decoded Base64 image preview',
      toastNoSwap: 'No output to swap yet',
      toastCopied: 'Result copied to clipboard',
      toastFileCopied: 'File Base64 copied',
      errNotB64Uri: 'Non-Base64 Data URI detected (missing ;base64, marker)',
      errBadChars: 'Invalid Base64 characters (allowed: A-Z, a-z, 0-9, +/ or -_ and trailing =)',
      errBadPad: 'Invalid "=" padding placement or count',
      errBadLen: 'Invalid Base64 length (mod 4 cannot be 1)',
      errDecodeFail: 'Base64 decode failed: malformed encoding'
    }
  };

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

  function bytesToBase64(bytes, urlSafe, wrap76) {
    if (!bytes || bytes.length === 0) return '';
    var parts = [];
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + step)));
    }
    var b64 = window.btoa(parts.join(''));
    if (urlSafe) {
      b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } else if (wrap76 && b64.length > 76) {
      b64 = b64.match(/.{1,76}/g).join('\n');
    }
    return b64;
  }

  function stripDataUri(raw) {
    var s = String(raw || '').trim();
    var m = s.match(/^data:([^;,\s]+)?(?:;charset=[^;,\s]+)?(?:;(base64))?,([\s\S]*)$/i);
    if (m) {
      if (!m[2]) return { errKey: 'errNotB64Uri' };
      return {
        mime: (m[1] || 'application/octet-stream').toLowerCase(),
        payload: m[3]
      };
    }
    return { mime: '', payload: s };
  }

  function decodeBase64ToBytes(rawInput) {
    var stripped = stripDataUri(rawInput);
    if (stripped.errKey) return { errKey: stripped.errKey };

    var cleaned = stripped.payload.replace(/\s+/g, '');
    if (!cleaned) return { empty: true };

    if (/[^A-Za-z0-9+/_=-]/.test(cleaned)) {
      return { errKey: 'errBadChars' };
    }

    var normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    var firstEq = normalized.indexOf('=');
    if (firstEq !== -1) {
      if (!/=+$/.test(normalized.slice(firstEq)) || normalized.length - firstEq > 2) {
        return { errKey: 'errBadPad' };
      }
    }

    var unpaddedLen = normalized.replace(/=+$/, '').length;
    if (unpaddedLen % 4 === 1) {
      return { errKey: 'errBadLen' };
    }
    while (normalized.length % 4 !== 0) {
      normalized += '=';
    }

    try {
      var bin = window.atob(normalized);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return {
        bytes: bytes,
        mime: stripped.mime
      };
    } catch (e) {
      return { errKey: 'errDecodeFail' };
    }
  }

  function detectMagicMime(bytes) {
    if (!bytes || bytes.length < 4) return 'application/octet-stream';
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
    if (bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
      return 'image/webp';
    }
    if (bytes[0] === 0x42 && bytes[1] === 0x4D) return 'image/bmp';
    if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'application/pdf';
    if (bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04) return 'application/zip';
    return 'application/octet-stream';
  }

  function extForMime(mime) {
    var map = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/bmp': 'bmp',
      'image/svg+xml': 'svg',
      'application/pdf': 'pdf',
      'application/zip': 'zip',
      'text/plain': 'txt',
      'application/json': 'json'
    };
    return Object.prototype.hasOwnProperty.call(map, mime) ? map[mime] : 'bin';
  }

  function isSafeRasterPreviewMime(mime) {
    return (
      mime === 'image/png' ||
      mime === 'image/jpeg' ||
      mime === 'image/gif' ||
      mime === 'image/webp' ||
      mime === 'image/bmp' ||
      mime === 'image/x-icon' ||
      mime === 'image/vnd.microsoft.icon'
    );
  }

  function bytesToHexPreview(bytes, limit) {
    var n = Math.min(bytes.length, limit || 64);
    var out = [];
    for (var i = 0; i < n; i++) {
      var h = bytes[i].toString(16).toUpperCase();
      out.push(h.length < 2 ? '0' + h : h);
    }
    return out.join(' ') + (bytes.length > n ? ' ...' : '');
  }

  function readFileBuffer(file) {
    if (typeof file.arrayBuffer === 'function') {
      return file.arrayBuffer();
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error('File read failed')); };
      reader.readAsArrayBuffer(file);
    });
  }

  window.Toolbox.register({
    id: 'base64',
    name: 'Base64 编解码',
    subtitle: 'UTF-8 · Base64URL · 图片互转',
    category: '编码与转换',
    defaultLayout: 'left',
    description: '支持标准 Base64 / URL 安全 Base64URL、76 字符换行、全 UTF-8 中文支持，以及本地文件/图片与 Base64 离线双向互转。',
    i18n: {
      en: {
        name: 'Base64 Codec',
        subtitle: 'UTF-8 · Base64URL · Image Codec',
        description: 'Standard Base64 & Base64URL codec with full UTF-8 support, plus offline file/image Base64 encode and decode.'
      }
    },
    keywords: ['base64', 'base64url', 'encode', 'decode', 'datauri', 'utf8', '编码', '解码', '图片转base64'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };

      var state = {
        mode: 'text',
        direction: 'encode',
        urlSafe: false,
        wrap76: false,
        fullTextOutput: '',
        includeDataUri: true,
        fileUrlSafe: false,
        fileBytes: null,
        fileMime: 'application/octet-stream',
        fileName: '',
        fullFileB64: '',
        decodedFileBlobUrl: null,
        decodedPreviewUrl: null,
        textExportBlobUrl: null,
        textDebounceId: null,
        fileDebounceId: null,
        disposed: false
      };

      function revokeUrl(propName) {
        if (state[propName]) {
          URL.revokeObjectURL(state[propName]);
          state[propName] = null;
        }
      }

      container.innerHTML =
        '<div class="tool-head">' +
          '<div class="tool-head-main">' +
            '<h1 data-i18n="title"></h1>' +
            '<p data-i18n="subtitle"></p>' +
          '</div>' +
          '<div class="tool-head-actions">' +
            '<div class="tabs" id="b64ModeTabs" role="tablist">' +
              '<button type="button" class="tab-btn active" data-bmode="text" data-i18n="tabText"></button>' +
              '<button type="button" class="tab-btn" data-bmode="file2b64" data-i18n="tabFile2B64"></button>' +
              '<button type="button" class="tab-btn" data-bmode="b642file" data-i18n="tabB642File"></button>' +
            '</div>' +
            '<div class="js-layout-slot" id="b64LayoutSlot"></div>' +
          '</div>' +
        '</div>' +

        '<div id="b64TextView" class="b64-text-view">' +
          '<div class="tool-workbench" id="b64Workbench">' +
            '<div class="workbench-pane pane-input">' +
              '<div class="wb-card">' +
                '<div class="toolbar-row">' +
                  '<div class="tabs" id="b64DirTabs" role="group" data-i18n-aria="dirAria">' +
                    '<button type="button" class="tab-btn active" data-dir="encode" data-i18n="dirEncode"></button>' +
                    '<button type="button" class="tab-btn" data-dir="decode" data-i18n="dirDecode"></button>' +
                  '</div>' +
                  '<div class="check-group">' +
                    '<label class="chip-check"><input type="checkbox" id="b64UrlSafeChk"><span data-i18n="optUrlSafe"></span></label>' +
                    '<label class="chip-check" id="b64WrapLabel"><input type="checkbox" id="b64Wrap76Chk"><span data-i18n="optWrap76"></span></label>' +
                  '</div>' +
                '</div>' +

                '<div class="field-head">' +
                  '<label class="field-label" for="b64TextInput" id="b64InputLabel"></label>' +
                  '<div style="display:flex;align-items:center;gap:0.5rem;">' +
                    '<span class="field-meta" id="b64InputStat"></span>' +
                    '<button type="button" class="btn btn-sm" id="b64ClearTextBtn" data-i18n="clear"></button>' +
                  '</div>' +
                '</div>' +
                '<textarea id="b64TextInput" class="textarea mono b64-textarea" autocomplete="off" spellcheck="false"></textarea>' +
              '</div>' +
            '</div>' +

            '<div class="workbench-pane pane-output">' +
              '<div class="wb-card">' +
                '<div class="wb-card-header">' +
                  '<span class="wb-card-title" id="b64OutputTitle"></span>' +
                  '<div class="hash-output-actions">' +
                    '<span class="field-meta" id="b64OutputStat"></span>' +
                    '<button type="button" class="btn btn-sm" id="b64SwapBtn" data-i18n-title="swapTitle" data-i18n="swapBtn"></button>' +
                    '<button type="button" class="btn btn-sm btn-copy" id="b64CopyTextBtn" disabled data-i18n="copyResult"></button>' +
                  '</div>' +
                '</div>' +
                '<textarea id="b64TextOutput" class="textarea mono b64-textarea" readonly data-i18n-placeholder="outputPlaceholder" spellcheck="false"></textarea>' +
                '<div id="b64TextNotice" style="display:none;margin-top:1.1vh;"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div id="b64FileEncodeView" class="b64-sub-view" style="display:none;">' +
          '<section class="wb-card">' +
            '<div class="toolbar-row">' +
              '<span class="wb-card-title" data-i18n="fileEncTitle"></span>' +
              '<div class="check-group">' +
                '<label class="chip-check"><input type="checkbox" id="b64DataUriChk" checked><span data-i18n="optDataUri"></span></label>' +
                '<label class="chip-check" id="b64FileUrlSafeWrap"><input type="checkbox" id="b64FileUrlSafeChk"><span>Base64URL</span></label>' +
              '</div>' +
            '</div>' +

            '<input type="file" id="b64FileInput" style="display:none;">' +
            '<div class="dropzone b64-dropzone-compact" id="b64Dropzone">' +
              '<svg class="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
                '<polyline points="17 8 12 3 7 8"></polyline>' +
                '<line x1="12" y1="3" x2="12" y2="15"></line>' +
              '</svg>' +
              '<div class="dropzone-title" data-i18n="dropTitle"></div>' +
              '<div class="dropzone-hint" data-i18n="dropHint"></div>' +
            '</div>' +

            '<div class="file-meta-bar" id="b64FileMetaBar" style="display:none;">' +
              '<span class="mono" id="b64FileMetaText"></span>' +
              '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-sm btn-copy" id="b64CopyFileOutBtn" disabled data-i18n="copyAllB64"></button>' +
                '<a class="btn btn-sm" id="b64DownloadTxtLink" style="display:none;" download="base64.txt" data-i18n="downloadTxt"></a>' +
              '</div>' +
            '</div>' +

            '<div style="margin-top:1vh;flex:1;min-height:0;display:flex;flex-direction:column;">' +
              '<textarea id="b64FileOutArea" class="textarea mono b64-textarea" readonly data-i18n-placeholder="fileOutPh" spellcheck="false"></textarea>' +
            '</div>' +
          '</section>' +
        '</div>' +

        '<div id="b64FileDecodeView" class="b64-sub-view" style="display:none;">' +
          '<section class="wb-card">' +
            '<div class="wb-card-header">' +
              '<span class="wb-card-title" data-i18n="restoreTitle"></span>' +
              '<button type="button" class="btn btn-sm" id="b64ClearRestoreBtn" data-i18n="clear"></button>' +
            '</div>' +

            '<textarea id="b64RestoreInput" class="textarea mono b64-textarea-restore" data-i18n-placeholder="restorePh" autocomplete="off" spellcheck="false"></textarea>' +

            '<div id="b64RestoreStatus" style="margin-top:1.2vh;display:none;"></div>' +

            '<div class="b64-restore-card" id="b64RestoreCard" style="display:none;">' +
              '<div class="b64-restore-meta">' +
                '<div class="parsed-tags" id="b64RestoreTags"></div>' +
                '<a class="btn btn-primary" id="b64DownloadDecodedLink" download="decoded.bin" data-i18n="downloadDecoded"></a>' +
              '</div>' +
              '<div class="b64-preview-box" id="b64PreviewBox" style="display:none;"></div>' +
            '</div>' +
          '</section>' +
        '</div>';

      helpers.applyI18n(container, DICT);

      var workbench = container.querySelector('#b64Workbench');
      var layoutSlot = container.querySelector('#b64LayoutSlot');
      helpers.setupLayout(layoutSlot, workbench);

      var textView = container.querySelector('#b64TextView');
      var fileEncodeView = container.querySelector('#b64FileEncodeView');
      var fileDecodeView = container.querySelector('#b64FileDecodeView');

      var urlSafeChk = container.querySelector('#b64UrlSafeChk');
      var wrap76Chk = container.querySelector('#b64Wrap76Chk');
      var wrapLabel = container.querySelector('#b64WrapLabel');
      var inputLabel = container.querySelector('#b64InputLabel');
      var outputTitle = container.querySelector('#b64OutputTitle');
      var inputStat = container.querySelector('#b64InputStat');
      var outputStat = container.querySelector('#b64OutputStat');
      var textInput = container.querySelector('#b64TextInput');
      var textOutput = container.querySelector('#b64TextOutput');
      var textNotice = container.querySelector('#b64TextNotice');
      var copyTextBtn = container.querySelector('#b64CopyTextBtn');
      var swapBtn = container.querySelector('#b64SwapBtn');

      var dataUriChk = container.querySelector('#b64DataUriChk');
      var fileUrlSafeChk = container.querySelector('#b64FileUrlSafeChk');
      var fileUrlSafeWrap = container.querySelector('#b64FileUrlSafeWrap');
      var fileInput = container.querySelector('#b64FileInput');
      var dropzone = container.querySelector('#b64Dropzone');
      var fileMetaBar = container.querySelector('#b64FileMetaBar');
      var fileMetaText = container.querySelector('#b64FileMetaText');
      var copyFileOutBtn = container.querySelector('#b64CopyFileOutBtn');
      var downloadTxtLink = container.querySelector('#b64DownloadTxtLink');
      var fileOutArea = container.querySelector('#b64FileOutArea');

      var restoreInput = container.querySelector('#b64RestoreInput');
      var restoreStatus = container.querySelector('#b64RestoreStatus');
      var restoreCard = container.querySelector('#b64RestoreCard');
      var restoreTags = container.querySelector('#b64RestoreTags');
      var downloadDecodedLink = container.querySelector('#b64DownloadDecodedLink');
      var previewBox = container.querySelector('#b64PreviewBox');

      function updateTextStats(el, str, knownBytesLen, isAscii) {
        var bytesLen = typeof knownBytesLen === 'number'
          ? knownBytesLen
          : (textEncoder ? textEncoder.encode(str).byteLength : str.length);
        var charLen = isAscii ? str.length : countCodePoints(str);
        el.textContent = t('charStat', {
          chars: charLen,
          size: helpers.formatBytes(bytesLen),
          bytes: bytesLen
        });
      }

      function showNotice(kind, message) {
        textNotice.style.display = 'block';
        textNotice.className = 'compare-status ' + kind;
        textNotice.textContent = message;
      }

      function hideNotice() {
        textNotice.style.display = 'none';
        textNotice.textContent = '';
      }

      function cancelTextDebounce() {
        if (state.textDebounceId !== null) {
          window.clearTimeout(state.textDebounceId);
          state.textDebounceId = null;
        }
      }

      function computeTextCodec() {
        cancelTextDebounce();
        var raw = textInput.value;
        updateTextStats(inputStat, raw);

        if (!raw) {
          state.fullTextOutput = '';
          textOutput.value = '';
          outputStat.textContent = t('emptyStat');
          copyTextBtn.disabled = true;
          hideNotice();
          return;
        }

        if (state.direction === 'encode') {
          hideNotice();
          var utf8 = textEncoder ? textEncoder.encode(raw) : new TextEncoder().encode(raw);
          var encoded = bytesToBase64(utf8, state.urlSafe, state.wrap76);
          state.fullTextOutput = encoded;
          textOutput.value = encoded.length > TEXTAREA_PREVIEW_LIMIT
            ? encoded.slice(0, TEXTAREA_PREVIEW_LIMIT) + t('truncatedSuffix')
            : encoded;
          updateTextStats(outputStat, encoded, encoded.length, true);
          copyTextBtn.disabled = false;
          return;
        }

        var res = decodeBase64ToBytes(raw);
        if (res.empty) {
          state.fullTextOutput = '';
          textOutput.value = '';
          outputStat.textContent = t('emptyStat');
          copyTextBtn.disabled = true;
          hideNotice();
          return;
        }
        if (res.errKey) {
          state.fullTextOutput = '';
          textOutput.value = '';
          outputStat.textContent = t('emptyStat');
          copyTextBtn.disabled = true;
          showNotice('fail', t(res.errKey));
          return;
        }

        try {
          var decodedText = textDecoderFatal
            ? textDecoderFatal.decode(res.bytes)
            : new TextDecoder('utf-8', { fatal: true }).decode(res.bytes);
          state.fullTextOutput = decodedText;
          textOutput.value = decodedText.length > TEXTAREA_PREVIEW_LIMIT
            ? decodedText.slice(0, TEXTAREA_PREVIEW_LIMIT) + t('truncatedSuffix')
            : decodedText;
          updateTextStats(outputStat, decodedText, res.bytes.length, false);
          copyTextBtn.disabled = false;
          if (res.mime) {
            showNotice('ok', t('dataUriNotice', { mime: res.mime }));
          } else {
            hideNotice();
          }
        } catch (errUtf8) {
          state.fullTextOutput = '';
          textOutput.value = '';
          outputStat.textContent = t('binaryStat', { size: helpers.formatBytes(res.bytes.length) });
          copyTextBtn.disabled = true;
          showNotice(
            'fail',
            t('binaryNotice', {
              size: helpers.formatBytes(res.bytes.length),
              hex: bytesToHexPreview(res.bytes, 24)
            })
          );
        }
      }

      function scheduleTextCodec() {
        cancelTextDebounce();
        if (textInput.value.length <= TEXT_DEBOUNCE_THRESHOLD) {
          computeTextCodec();
          return;
        }
        state.textDebounceId = window.setTimeout(function () {
          state.textDebounceId = null;
          computeTextCodec();
        }, 120);
      }

      function syncDirectionLabels() {
        var isEnc = state.direction === 'encode';
        inputLabel.textContent = isEnc ? t('inputLabelEnc') : t('inputLabelDec');
        textInput.placeholder = isEnc ? t('inputPhEnc') : t('inputPhDec');
        outputTitle.textContent = isEnc
          ? (state.urlSafe ? t('outTitleB64Url') : t('outTitleB64'))
          : t('outTitleUtf8');
        wrapLabel.style.display = (isEnc && !state.urlSafe) ? 'inline-flex' : 'none';
      }

      function refreshFileOutPreview() {
        var full = state.fullFileB64;
        if (!full) return;
        fileOutArea.value = full.length > TEXTAREA_PREVIEW_LIMIT
          ? full.slice(0, TEXTAREA_PREVIEW_LIMIT) + t('fileTruncatedSuffix', { len: full.length.toLocaleString() })
          : full;
      }

      function renderFileBase64Output() {
        if (!state.fileBytes) return;
        revokeUrl('textExportBlobUrl');

        fileUrlSafeWrap.style.display = state.includeDataUri ? 'none' : 'inline-flex';
        var b64 = bytesToBase64(state.fileBytes, !state.includeDataUri && state.fileUrlSafe, false);
        var full = state.includeDataUri
          ? ('data:' + (state.fileMime || 'application/octet-stream') + ';base64,' + b64)
          : b64;

        state.fullFileB64 = full;
        refreshFileOutPreview();
        copyFileOutBtn.disabled = !full;

        var txtBlob = new Blob([full], { type: 'text/plain;charset=utf-8' });
        state.textExportBlobUrl = URL.createObjectURL(txtBlob);
        downloadTxtLink.href = state.textExportBlobUrl;
        downloadTxtLink.download = (state.fileName || 'encoded') + '.base64.txt';
        downloadTxtLink.style.display = 'inline-flex';
      }

      async function handleEncodeFile(file) {
        if (!file || state.disposed) return;
        if (file.size > MAX_ENCODE_FILE_BYTES) {
          helpers.showToast(t('toastTooLarge', { size: helpers.formatBytes(file.size) }));
          return;
        }
        try {
          var buf = await readFileBuffer(file);
          if (state.disposed) return;
          state.fileBytes = new Uint8Array(buf);
          state.fileName = file.name || 'file';
          state.fileMime = file.type || detectMagicMime(state.fileBytes);
          fileMetaBar.style.display = 'flex';
          fileMetaText.textContent = state.fileName + ' · ' + helpers.formatBytes(state.fileBytes.length) + ' · ' + state.fileMime;
          renderFileBase64Output();
        } catch (err) {
          helpers.showToast(t('toastReadFail', { msg: err && err.message ? err.message : t('unknownErr') }));
        }
      }

      function renderRestoreFromBase64() {
        revokeUrl('decodedFileBlobUrl');
        revokeUrl('decodedPreviewUrl');
        previewBox.innerHTML = '';
        previewBox.style.display = 'none';

        var raw = restoreInput.value;
        var res = decodeBase64ToBytes(raw);
        if (res.empty) {
          restoreStatus.style.display = 'none';
          restoreCard.style.display = 'none';
          return;
        }
        if (res.errKey) {
          restoreCard.style.display = 'none';
          restoreStatus.style.display = 'block';
          restoreStatus.className = 'compare-status fail';
          restoreStatus.textContent = t(res.errKey);
          return;
        }

        restoreStatus.style.display = 'none';
        var mime = res.mime || detectMagicMime(res.bytes);
        var ext = extForMime(mime);
        var dlBlob = new Blob([res.bytes], { type: 'application/octet-stream' });
        var dlUrl = URL.createObjectURL(dlBlob);
        state.decodedFileBlobUrl = dlUrl;
        downloadDecodedLink.href = dlUrl;
        downloadDecodedLink.download = 'decoded.' + ext;

        restoreTags.innerHTML =
          '<span class="tag-pill">' + helpers.escapeHtml(t('tagMime', { mime: mime })) + '</span>' +
          '<span class="tag-pill">' + helpers.escapeHtml(t('tagSize', { size: helpers.formatBytes(res.bytes.length), bytes: res.bytes.length.toLocaleString() })) + '</span>' +
          '<span class="tag-pill">' + helpers.escapeHtml(t('tagExt', { ext: ext })) + '</span>';

        if (isSafeRasterPreviewMime(mime)) {
          var imgBlob = new Blob([res.bytes], { type: mime });
          var imgUrl = URL.createObjectURL(imgBlob);
          state.decodedPreviewUrl = imgUrl;
          var img = document.createElement('img');
          img.src = imgUrl;
          img.alt = t('previewAlt');
          img.className = 'b64-preview-img';
          previewBox.appendChild(img);
          previewBox.style.display = 'flex';
        }

        restoreCard.style.display = 'flex';
      }

      function scheduleRestore() {
        if (state.fileDebounceId !== null) {
          window.clearTimeout(state.fileDebounceId);
          state.fileDebounceId = null;
        }
        if (restoreInput.value.length <= TEXT_DEBOUNCE_THRESHOLD) {
          renderRestoreFromBase64();
          return;
        }
        state.fileDebounceId = window.setTimeout(function () {
          state.fileDebounceId = null;
          renderRestoreFromBase64();
        }, 120);
      }

      container.querySelector('#b64ModeTabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-bmode]');
        if (!btn) return;
        var next = btn.getAttribute('data-bmode');
        if (next === state.mode) return;
        state.mode = next;
        container.querySelectorAll('#b64ModeTabs .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });

        textView.style.display = next === 'text' ? 'flex' : 'none';
        fileEncodeView.style.display = next === 'file2b64' ? 'flex' : 'none';
        fileDecodeView.style.display = next === 'b642file' ? 'flex' : 'none';
        layoutSlot.style.display = next === 'text' ? 'block' : 'none';
      });

      container.querySelector('#b64DirTabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-dir]');
        if (!btn) return;
        var dir = btn.getAttribute('data-dir');
        if (dir === state.direction) return;
        state.direction = dir;
        container.querySelectorAll('#b64DirTabs .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        syncDirectionLabels();
        computeTextCodec();
      });

      urlSafeChk.addEventListener('change', function () {
        state.urlSafe = urlSafeChk.checked;
        syncDirectionLabels();
        computeTextCodec();
      });

      wrap76Chk.addEventListener('change', function () {
        state.wrap76 = wrap76Chk.checked;
        computeTextCodec();
      });

      textInput.addEventListener('input', scheduleTextCodec);

      container.querySelector('#b64ClearTextBtn').addEventListener('click', function () {
        textInput.value = '';
        computeTextCodec();
        textInput.focus();
      });

      swapBtn.addEventListener('click', function () {
        if (!state.fullTextOutput) {
          helpers.showToast(t('toastNoSwap'));
          return;
        }
        textInput.value = state.fullTextOutput;
        state.direction = state.direction === 'encode' ? 'decode' : 'encode';
        container.querySelectorAll('#b64DirTabs .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-dir') === state.direction);
        });
        syncDirectionLabels();
        computeTextCodec();
      });

      copyTextBtn.addEventListener('click', function () {
        if (state.fullTextOutput) {
          helpers.copyText(state.fullTextOutput, t('toastCopied'));
        }
      });

      dataUriChk.addEventListener('change', function () {
        state.includeDataUri = dataUriChk.checked;
        if (state.fileBytes) renderFileBase64Output();
        else fileUrlSafeWrap.style.display = state.includeDataUri ? 'none' : 'inline-flex';
      });
      fileUrlSafeChk.addEventListener('change', function () {
        state.fileUrlSafe = fileUrlSafeChk.checked;
        if (state.fileBytes) renderFileBase64Output();
      });

      dropzone.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) {
          handleEncodeFile(fileInput.files[0]);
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
          handleEncodeFile(e.dataTransfer.files[0]);
        }
      });
      copyFileOutBtn.addEventListener('click', function () {
        if (state.fullFileB64) {
          helpers.copyText(state.fullFileB64, t('toastFileCopied'));
        }
      });

      restoreInput.addEventListener('input', scheduleRestore);
      container.querySelector('#b64ClearRestoreBtn').addEventListener('click', function () {
        restoreInput.value = '';
        renderRestoreFromBase64();
        restoreInput.focus();
      });

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        syncDirectionLabels();
        computeTextCodec();
        if (state.fullFileB64) refreshFileOutPreview();
        if (restoreInput.value.trim()) renderRestoreFromBase64();
      });

      syncDirectionLabels();
      fileUrlSafeWrap.style.display = 'none';
      computeTextCodec();

      return function cleanup() {
        state.disposed = true;
        cancelTextDebounce();
        if (state.fileDebounceId !== null) {
          window.clearTimeout(state.fileDebounceId);
          state.fileDebounceId = null;
        }
        revokeUrl('decodedFileBlobUrl');
        revokeUrl('decodedPreviewUrl');
        revokeUrl('textExportBlobUrl');
        state.fileBytes = null;
        state.fullFileB64 = '';
        state.fullTextOutput = '';
      };
    }
  });
})();
