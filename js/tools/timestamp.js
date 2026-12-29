(function () {
  'use strict';

  var WORLD_ZONES = [
    { id: 'Asia/Shanghai', badge: 'CN', city: '中国 · 北京', cityEn: 'Beijing, China', primary: true },
    { id: 'UTC', badge: 'UTC', city: '协调世界时', cityEn: 'Coordinated Universal Time' },
    { id: 'America/New_York', badge: 'US-E', city: '美国 · 纽约', cityEn: 'New York, US' },
    { id: 'America/Los_Angeles', badge: 'US-W', city: '美国 · 洛杉矶', cityEn: 'Los Angeles, US' },
    { id: 'Europe/London', badge: 'UK', city: '英国 · 伦敦', cityEn: 'London, UK' },
    { id: 'Europe/Paris', badge: 'EU', city: '欧洲 · 巴黎 / 柏林', cityEn: 'Paris / Berlin, EU' },
    { id: 'Asia/Tokyo', badge: 'JP', city: '日本 · 东京', cityEn: 'Tokyo, Japan' },
    { id: 'Asia/Seoul', badge: 'KR', city: '韩国 · 首尔', cityEn: 'Seoul, South Korea' },
    { id: 'Asia/Singapore', badge: 'SG', city: '新加坡', cityEn: 'Singapore' },
    { id: 'Australia/Sydney', badge: 'AU', city: '澳大利亚 · 悉尼', cityEn: 'Sydney, Australia' }
  ];

  var INPUT_ZONES = [
    { id: 'Asia/Shanghai', label: '北京时间 (Asia/Shanghai, UTC+8)', labelEn: 'Beijing Time (Asia/Shanghai, UTC+8)' },
    { id: 'local', label: '本机当前时区', labelEn: 'Local System Timezone' },
    { id: 'UTC', label: 'UTC 标准时 (UTC+0)', labelEn: 'UTC Standard (UTC+0)' },
    { id: 'America/New_York', label: '美国东部 · 纽约', labelEn: 'US Eastern · New York' },
    { id: 'America/Los_Angeles', label: '美国西部 · 洛杉矶', labelEn: 'US Western · Los Angeles' },
    { id: 'Europe/London', label: '英国 · 伦敦', labelEn: 'UK · London' },
    { id: 'Europe/Paris', label: '欧洲中部 · 巴黎/柏林', labelEn: 'Central Europe · Paris/Berlin' },
    { id: 'Asia/Tokyo', label: '日本 · 东京 (UTC+9)', labelEn: 'Japan · Tokyo (UTC+9)' },
    { id: 'Australia/Sydney', label: '澳大利亚 · 悉尼', labelEn: 'Australia · Sydney' }
  ];

  var WEEK_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var formatterCache = Object.create(null);

  var DICT = {
    'zh-CN': {
      title: '时间戳转换与世界时钟',
      subtitle: '纯离线调用浏览器本地 IANA 时区引擎：实时展示北京时间与主要国家时间（自动处理夏令时），支持秒 / 毫秒与多时区日期双向互转。',
      nowSecLbl: '当前秒级 (s)',
      nowMsLbl: '当前毫秒 (ms)',
      copy: '复制',
      worldSrcAria: '世界时钟时间基准',
      wSrcNow: '实时当前时间',
      wSrcTs: '跟随左侧时间戳',
      pause: '暂停走时',
      resume: '恢复走时',
      worldCardTitle: '点击复制该地区完整时间',
      tsToDateTitle: '时间戳 → 日期时间',
      unitAria: '输入单位',
      unitAuto: '自动',
      unitS: '秒 (s)',
      unitMs: '毫秒 (ms)',
      tsNumLabel: '输入 Unix 时间戳（10位秒 / 13位毫秒 / 16位微秒）',
      tsNumPlaceholder: '例如 1764662400 或 1764662400000',
      nowBtn: '当前',
      clearBtn: '清空',
      dtToTsTitle: '日期时间 → 时间戳',
      dtZoneAria: '输入日期所属时区',
      dtLabel: '输入日期时间（支持 YYYY-MM-DD HH:mm:ss、斜杠或 ISO）',
      todayZeroBtn: '今日零点',
      waitInput: '等待输入',
      unitHintDefault: '自动识别单位',
      unitHintErr: '格式错误',
      unitAutoPrefix: '自动识别：',
      unitFixedPrefix: '指定：',
      unitNameS: '按 秒 (s)',
      unitNameMs: '按 毫秒 (ms)',
      unitNameUs: '按 微秒 (μs)',
      rowBj: '北京时间 (Asia/Shanghai)',
      rowBjEmpty: '请输入上方 Unix 时间戳',
      rowLocalEmptyLabel: '本机时间',
      rowLocalLabel: '本机时间 ({off})',
      rowIso: 'ISO 8601 (UTC)',
      rowBjIsoRel: '北京时间 ISO / 相对',
      rowRelLabel: '相对时间',
      waitConvert: '等待转换',
      rowSecEmptyLabel: '秒级时间戳 (10位 s)',
      rowSecPlaceholder: '请输入日期时间',
      rowMsEmptyLabel: '毫秒时间戳 (13位 ms)',
      rowSecLabel: '秒级时间戳 (s)',
      rowMsLabel: '毫秒时间戳 (ms)',
      rowCorBj: '对应北京时间 (UTC+8)',
      rowCorUtc: '对应 UTC (ISO 8601)',
      errTsFormat: '请输入合法的数字时间戳（支持正负整数或小数秒）',
      errTsOverflow: '时间戳数值超出有效范围',
      errDateLimit: '超出 JavaScript Date 可表示范围（±100,000,000 天）',
      errDtFormat: '格式无法识别，请输入 YYYY-MM-DD HH:mm:ss 或 ISO 格式',
      errDtRange: '日期或时间数值越界，请检查月/日/时/分/秒',
      errDtInvalidCal: '不存在的日历日期（请检查当月天数）',
      errZoneUnsupported: '当前浏览器不支持该时区解析',
      relJustNow: '就在刚才 / 当前',
      relSecAgo: '{n} 秒前',
      relSecLater: '{n} 秒后',
      relMinAgo: '{n} 分钟前',
      relMinLater: '{n} 分钟后',
      relHourAgo: '{n} 小时前',
      relHourLater: '{n} 小时后',
      relDayAgo: '{n} 天前',
      relDayLater: '{n} 天后',
      relYearAgo: '{n} 年前',
      relYearLater: '{n} 年后',
      toastSecCopied: '秒级时间戳已复制',
      toastMsCopied: '毫秒级时间戳已复制',
      toastNoTs: '当前未输入有效时间戳，暂显示实时时间',
      toastZoneCopied: '地区时间已复制',
      toastResCopied: '结果已复制'
    },
    'en': {
      title: 'Timestamp Converter & World Clocks',
      subtitle: 'Offline browser IANA timezone engine: live Beijing & global major clocks (auto DST), plus bidirectional Unix ↔ datetime conversion.',
      nowSecLbl: 'Unix (s)',
      nowMsLbl: 'Unix (ms)',
      copy: 'Copy',
      worldSrcAria: 'World clock time source',
      wSrcNow: 'Live Clock',
      wSrcTs: 'Sync Input Timestamp',
      pause: 'Pause',
      resume: 'Resume',
      worldCardTitle: 'Click to copy regional time',
      tsToDateTitle: 'Timestamp → Date & Time',
      unitAria: 'Input unit',
      unitAuto: 'Auto',
      unitS: 'Sec (s)',
      unitMs: 'Millis (ms)',
      tsNumLabel: 'Unix Timestamp (10d sec / 13d ms / 16d μs)',
      tsNumPlaceholder: 'e.g. 1764662400 or 1764662400000',
      nowBtn: 'Now',
      clearBtn: 'Clear',
      dtToTsTitle: 'Date & Time → Timestamp',
      dtZoneAria: 'Input datetime timezone',
      dtLabel: 'Date & Time (YYYY-MM-DD HH:mm:ss, slashes, or ISO)',
      todayZeroBtn: 'Today 00:00',
      waitInput: 'Waiting for input',
      unitHintDefault: 'Auto-detect unit',
      unitHintErr: 'Invalid format',
      unitAutoPrefix: 'Detected: ',
      unitFixedPrefix: 'Unit: ',
      unitNameS: 'Seconds (s)',
      unitNameMs: 'Milliseconds (ms)',
      unitNameUs: 'Microseconds (μs)',
      rowBj: 'Beijing Time (Asia/Shanghai)',
      rowBjEmpty: 'Enter a Unix timestamp above',
      rowLocalEmptyLabel: 'Local Time',
      rowLocalLabel: 'Local Time ({off})',
      rowIso: 'ISO 8601 (UTC)',
      rowBjIsoRel: 'Beijing ISO / Relative',
      rowRelLabel: 'Relative',
      waitConvert: 'Waiting',
      rowSecEmptyLabel: 'Unix Seconds (10d s)',
      rowSecPlaceholder: 'Enter date & time above',
      rowMsEmptyLabel: 'Unix Millis (13d ms)',
      rowSecLabel: 'Unix Seconds (s)',
      rowMsLabel: 'Unix Milliseconds (ms)',
      rowCorBj: 'Beijing Time (UTC+8)',
      rowCorUtc: 'UTC (ISO 8601)',
      errTsFormat: 'Enter a valid numeric timestamp (positive/negative or decimal seconds)',
      errTsOverflow: 'Timestamp value out of valid range',
      errDateLimit: 'Exceeds JavaScript Date range (±100,000,000 days)',
      errDtFormat: 'Unrecognized format — use YYYY-MM-DD HH:mm:ss or ISO 8601',
      errDtRange: 'Date or time value out of bounds',
      errDtInvalidCal: 'Invalid calendar date (check month/day)',
      errZoneUnsupported: 'Current browser cannot resolve this timezone',
      relJustNow: 'Just now / Current',
      relSecAgo: '{n}s ago',
      relSecLater: 'in {n}s',
      relMinAgo: '{n}m ago',
      relMinLater: 'in {n}m',
      relHourAgo: '{n}h ago',
      relHourLater: 'in {n}h',
      relDayAgo: '{n}d ago',
      relDayLater: 'in {n}d',
      relYearAgo: '{n}y ago',
      relYearLater: 'in {n}y',
      toastSecCopied: 'Unix seconds copied',
      toastMsCopied: 'Unix milliseconds copied',
      toastNoTs: 'No valid timestamp entered — showing live clock',
      toastZoneCopied: 'Regional time copied',
      toastResCopied: 'Result copied'
    }
  };

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function pad3(n) {
    if (n < 10) return '00' + n;
    if (n < 100) return '0' + n;
    return String(n);
  }

  function getPartsFormatter(timeZone) {
    var key = 'parts|' + timeZone;
    if (!formatterCache[key]) {
      var opts = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      if (timeZone && timeZone !== 'local') {
        opts.timeZone = timeZone;
      }
      formatterCache[key] = new Intl.DateTimeFormat('en-CA', opts);
    }
    return formatterCache[key];
  }

  function getOffsetFormatter(timeZone) {
    var key = 'off|' + timeZone;
    if (!formatterCache[key]) {
      var opts = { timeZoneName: 'shortOffset', hour: '2-digit', hour12: false };
      if (timeZone && timeZone !== 'local') {
        opts.timeZone = timeZone;
      }
      formatterCache[key] = new Intl.DateTimeFormat('en-US', opts);
    }
    return formatterCache[key];
  }

  function formatZoneInfo(ms, timeZone) {
    var date = new Date(ms);
    if (isNaN(date.getTime())) return null;

    var p;
    var offsetLabel = '';

    if (timeZone === 'local') {
      p = {
        year: String(date.getFullYear()),
        month: pad2(date.getMonth() + 1),
        day: pad2(date.getDate()),
        hour: pad2(date.getHours()),
        minute: pad2(date.getMinutes()),
        second: pad2(date.getSeconds()),
        weekdayIdx: date.getDay()
      };
      var offMin = -date.getTimezoneOffset();
      var sign = offMin >= 0 ? '+' : '-';
      var absM = Math.abs(offMin);
      var oh = Math.floor(absM / 60);
      var om = absM % 60;
      offsetLabel = 'UTC' + sign + oh + (om ? ':' + pad2(om) : '');
    } else {
      try {
        var fmt = getPartsFormatter(timeZone);
        var parts = fmt.formatToParts(date);
        var map = Object.create(null);
        for (var i = 0; i < parts.length; i++) {
          map[parts[i].type] = parts[i].value;
        }
        var h = map.hour === '24' ? '00' : map.hour;
        var utcWall = Date.UTC(
          parseInt(map.year, 10),
          parseInt(map.month, 10) - 1,
          parseInt(map.day, 10),
          parseInt(h, 10),
          parseInt(map.minute, 10),
          parseInt(map.second, 10)
        );
        p = {
          year: map.year,
          month: map.month,
          day: map.day,
          hour: h,
          minute: map.minute,
          second: map.second,
          weekdayIdx: new Date(utcWall).getUTCDay()
        };

        try {
          var offParts = getOffsetFormatter(timeZone).formatToParts(date);
          for (var j = 0; j < offParts.length; j++) {
            if (offParts[j].type === 'timeZoneName') {
              offsetLabel = offParts[j].value.replace(/^GMT$/i, 'UTC+0').replace(/^GMT/i, 'UTC');
              break;
            }
          }
        } catch (errOff) {
          var diffMin = Math.round((utcWall - Math.floor(ms / 1000) * 1000) / 60000);
          var sg = diffMin >= 0 ? '+' : '-';
          var ab = Math.abs(diffMin);
          offsetLabel = 'UTC' + sg + Math.floor(ab / 60) + (ab % 60 ? ':' + pad2(ab % 60) : '');
        }
      } catch (err) {
        return null;
      }
    }

    return {
      dateStr: p.year + '-' + p.month + '-' + p.day,
      timeStr: p.hour + ':' + p.minute + ':' + p.second,
      dateTimeStr: p.year + '-' + p.month + '-' + p.day + ' ' + p.hour + ':' + p.minute + ':' + p.second,
      weekdayIdx: p.weekdayIdx,
      offsetLabel: offsetLabel || 'UTC'
    };
  }

  function formatBjIso(ms) {
    var info = formatZoneInfo(ms, 'Asia/Shanghai');
    if (!info) return '';
    var remMs = ((ms % 1000) + 1000) % 1000;
    return info.dateStr + 'T' + info.timeStr + (remMs ? '.' + pad3(remMs) : '') + '+08:00';
  }

  function parseTimestampInput(raw, unitMode) {
    var s = String(raw || '').trim();
    if (!s) return { empty: true };
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { errKey: 'errTsFormat' };
    var num = Number(s);
    if (!isFinite(num)) return { errKey: 'errTsOverflow' };
    var intDigits = s.replace(/^-/, '').split('.')[0].length;
    var detectedUnit = unitMode;
    if (unitMode === 'auto') {
      if (s.indexOf('.') !== -1 || intDigits <= 10) detectedUnit = 's';
      else if (intDigits <= 13) detectedUnit = 'ms';
      else detectedUnit = 'us';
    }
    var ms = num;
    if (detectedUnit === 's') ms = num * 1000;
    else if (detectedUnit === 'us') ms = num / 1000;

    ms = Math.round(ms);
    if (Math.abs(ms) > 8.64e15) return { errKey: 'errDateLimit' };
    return {
      ms: ms,
      detectedUnit: detectedUnit
    };
  }

  function parseDateTimeString(raw, timeZone) {
    var s = String(raw || '').trim();
    if (!s) return { empty: true };

    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
      var directMs = Date.parse(s.replace(' ', 'T'));
      if (!isNaN(directMs)) return { ms: directMs, usedExplicitOffset: true };
    }

    var m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?)?$/);
    if (!m) {
      var fallback = Date.parse(s);
      if (!isNaN(fallback)) return { ms: fallback };
      return { errKey: 'errDtFormat' };
    }

    var yr = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10);
    var da = parseInt(m[3], 10);
    var ho = m[4] !== undefined ? parseInt(m[4], 10) : 0;
    var mi = m[5] !== undefined ? parseInt(m[5], 10) : 0;
    var se = m[6] !== undefined ? parseInt(m[6], 10) : 0;
    var msPart = m[7] !== undefined ? parseInt((m[7] + '00').slice(0, 3), 10) : 0;

    if (mo < 1 || mo > 12 || da < 1 || da > 31 || ho > 23 || mi > 59 || se > 59) {
      return { errKey: 'errDtRange' };
    }

    var testDate = new Date(Date.UTC(yr, mo - 1, da, ho, mi, se, msPart));
    if (
      isNaN(testDate.getTime()) ||
      testDate.getUTCFullYear() !== yr ||
      testDate.getUTCMonth() !== mo - 1 ||
      testDate.getUTCDate() !== da
    ) {
      return { errKey: 'errDtInvalidCal' };
    }

    if (timeZone === 'local') {
      return { ms: new Date(yr, mo - 1, da, ho, mi, se, msPart).getTime() };
    }

    if (timeZone === 'UTC') {
      return { ms: testDate.getTime() };
    }

    var targetWallUtc = Date.UTC(yr, mo - 1, da, ho, mi, se, 0);
    var guess = targetWallUtc;
    for (var pass = 0; pass < 3; pass++) {
      var info = formatZoneInfo(guess, timeZone);
      if (!info) return { errKey: 'errZoneUnsupported' };
      var dp = info.dateStr.split('-');
      var tp = info.timeStr.split(':');
      var wallAtGuess = Date.UTC(
        parseInt(dp[0], 10),
        parseInt(dp[1], 10) - 1,
        parseInt(dp[2], 10),
        parseInt(tp[0], 10),
        parseInt(tp[1], 10),
        parseInt(tp[2], 10),
        0
      );
      var delta = targetWallUtc - wallAtGuess;
      if (delta === 0) break;
      guess += delta;
    }
    return { ms: guess + msPart };
  }

  window.Toolbox.register({
    id: 'timestamp',
    name: '时间戳转换',
    subtitle: 'Unix 互转 · 北京与各国时间',
    category: '开发与时间',
    defaultLayout: 'left',
    description: '本地实时查看当前 Unix 时间戳、北京时间及世界主要国家时间，支持秒/毫秒与任意时区日期双向精确互转。',
    i18n: {
      en: {
        name: 'Timestamp Converter',
        subtitle: 'Unix · Beijing & World Clocks',
        description: 'Live Unix epoch, Beijing & global major city clocks, plus bidirectional seconds/millis conversion across IANA timezones.'
      }
    },
    keywords: ['timestamp', 'unix', 'epoch', 'time', 'timezone', 'beijing', 'utc', '时间戳', '北京时间', '世界时间', '时区'],
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>',
    mount: function (container, helpers) {
      var t = function (key, vars) { return helpers.t(DICT, key, vars); };
      var weekdayName = function (idx) {
        var list = helpers.isEn() ? WEEK_EN : WEEK_ZH;
        return list[idx] || '';
      };

      function formatRelativeTime(targetMs, nowMs) {
        var diffSec = Math.round((targetMs - nowMs) / 1000);
        var abs = Math.abs(diffSec);
        if (abs < 5) return t('relJustNow');
        var past = diffSec < 0;
        if (abs < 60) return t(past ? 'relSecAgo' : 'relSecLater', { n: abs });
        if (abs < 3600) return t(past ? 'relMinAgo' : 'relMinLater', { n: Math.floor(abs / 60) });
        if (abs < 86400) return t(past ? 'relHourAgo' : 'relHourLater', { n: Math.floor(abs / 3600) });
        var days = Math.floor(abs / 86400);
        if (days < 365) return t(past ? 'relDayAgo' : 'relDayLater', { n: days });
        return t(past ? 'relYearAgo' : 'relYearLater', { n: (days / 365).toFixed(1) });
      }

      var state = {
        livePaused: false,
        lastLiveMs: null,
        unitMode: 'auto',
        dtZone: 'Asia/Shanghai',
        worldSource: 'now',
        lastConvertedMs: null,
        timerId: null,
        disposed: false
      };

      container.innerHTML =
        '<div class="tool-head">' +
          '<div class="tool-head-main">' +
            '<h1 data-i18n="title"></h1>' +
            '<p data-i18n="subtitle"></p>' +
          '</div>' +
          '<div class="tool-head-actions js-layout-slot"></div>' +
        '</div>' +

        '<section class="wb-card" style="margin-bottom:1.1vh;flex-shrink:0;">' +
          '<div class="ts-live-banner">' +
            '<div class="ts-live-clocks">' +
              '<div class="ts-epoch-pill">' +
                '<span class="ts-epoch-label" data-i18n="nowSecLbl"></span>' +
                '<strong class="ts-epoch-num mono" id="tsNowSec">--</strong>' +
                '<button type="button" class="btn btn-sm btn-copy" id="tsCopyNowSec" data-i18n="copy"></button>' +
              '</div>' +
              '<div class="ts-epoch-pill">' +
                '<span class="ts-epoch-label" data-i18n="nowMsLbl"></span>' +
                '<strong class="ts-epoch-num mono" id="tsNowMs">--</strong>' +
                '<button type="button" class="btn btn-sm btn-copy" id="tsCopyNowMs" data-i18n="copy"></button>' +
              '</div>' +
            '</div>' +
            '<div class="ts-live-controls">' +
              '<div class="tabs tabs-sm" id="tsWorldSrcTabs" role="group" data-i18n-aria="worldSrcAria">' +
                '<button type="button" class="tab-btn active" data-wsrc="now" data-i18n="wSrcNow"></button>' +
                '<button type="button" class="tab-btn" data-wsrc="ts" data-i18n="wSrcTs"></button>' +
              '</div>' +
              '<button type="button" class="btn btn-sm" id="tsPauseBtn"></button>' +
            '</div>' +
          '</div>' +

          '<div class="world-clock-grid" id="tsWorldGrid">' +
            WORLD_ZONES.map(function (z) {
              return (
                '<button type="button" class="world-card' + (z.primary ? ' is-primary' : '') + '" data-tz="' + helpers.escapeHtml(z.id) + '" data-i18n-title="worldCardTitle">' +
                  '<div class="world-card-top">' +
                    '<span class="world-badge mono">' + helpers.escapeHtml(z.badge) + '</span>' +
                    '<span class="world-offset mono js-woff">--</span>' +
                  '</div>' +
                  '<div class="world-city js-wcity"></div>' +
                  '<div class="world-time mono js-wtime">--:--:--</div>' +
                  '<div class="world-date mono js-wdate">----/--/--</div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>' +

        '<div class="tool-workbench" id="tsWorkbench">' +
          '<div class="workbench-pane pane-input">' +
            '<div class="wb-card">' +
              '<div class="wb-card-header">' +
                '<span class="wb-card-title" data-i18n="tsToDateTitle"></span>' +
                '<div class="tabs tabs-sm" id="tsUnitTabs" role="group" data-i18n-aria="unitAria">' +
                  '<button type="button" class="tab-btn active" data-unit="auto" data-i18n="unitAuto"></button>' +
                  '<button type="button" class="tab-btn" data-unit="s" data-i18n="unitS"></button>' +
                  '<button type="button" class="tab-btn" data-unit="ms" data-i18n="unitMs"></button>' +
                '</div>' +
              '</div>' +

              '<div class="field-head">' +
                '<label class="field-label" for="tsNumInput" data-i18n="tsNumLabel"></label>' +
                '<span class="field-meta" id="tsUnitHint"></span>' +
              '</div>' +
              '<div class="input-with-actions">' +
                '<input type="text" id="tsNumInput" class="input mono" data-i18n-placeholder="tsNumPlaceholder" autocomplete="off" spellcheck="false">' +
                '<button type="button" class="btn btn-primary" id="tsFillNowBtn" data-i18n="nowBtn"></button>' +
                '<button type="button" class="btn" id="tsClearNumBtn" data-i18n="clearBtn"></button>' +
              '</div>' +

              '<div class="hash-list" id="tsToDateResult" style="margin-top:1vh;"></div>' +
            '</div>' +
          '</div>' +

          '<div class="workbench-pane pane-output">' +
            '<div class="wb-card">' +
              '<div class="wb-card-header">' +
                '<span class="wb-card-title" data-i18n="dtToTsTitle"></span>' +
                '<select class="select ts-zone-select" id="tsDtZoneSelect" data-i18n-aria="dtZoneAria">' +
                  INPUT_ZONES.map(function (z) {
                    return '<option value="' + helpers.escapeHtml(z.id) + '"></option>';
                  }).join('') +
                '</select>' +
              '</div>' +

              '<div class="field-head">' +
                '<label class="field-label" for="tsDtInput" data-i18n="dtLabel"></label>' +
                '<button type="button" class="btn btn-sm" id="tsFillTodayZeroBtn" data-i18n="todayZeroBtn"></button>' +
              '</div>' +
              '<div class="input-with-actions">' +
                '<input type="text" id="tsDtInput" class="input mono" placeholder="2026-12-02 17:00:00" autocomplete="off" spellcheck="false">' +
                '<button type="button" class="btn btn-primary" id="tsFillDtNowBtn" data-i18n="nowBtn"></button>' +
                '<button type="button" class="btn" id="tsClearDtBtn" data-i18n="clearBtn"></button>' +
              '</div>' +

              '<div class="hash-list" id="tsToNumResult" style="margin-top:1vh;"></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      helpers.applyI18n(container, DICT);
      helpers.setupLayout(
        container.querySelector('.js-layout-slot'),
        container.querySelector('#tsWorkbench')
      );

      var nowSecEl = container.querySelector('#tsNowSec');
      var nowMsEl = container.querySelector('#tsNowMs');
      var pauseBtn = container.querySelector('#tsPauseBtn');
      var worldGrid = container.querySelector('#tsWorldGrid');
      var numInput = container.querySelector('#tsNumInput');
      var unitHintEl = container.querySelector('#tsUnitHint');
      var toDateResult = container.querySelector('#tsToDateResult');
      var dtZoneSelect = container.querySelector('#tsDtZoneSelect');
      var dtInput = container.querySelector('#tsDtInput');
      var toNumResult = container.querySelector('#tsToNumResult');

      var worldCards = Object.create(null);
      var cardNodes = worldGrid.querySelectorAll('.world-card');
      for (var wc = 0; wc < cardNodes.length; wc++) {
        var el = cardNodes[wc];
        var tz = el.getAttribute('data-tz');
        worldCards[tz] = {
          el: el,
          cityEl: el.querySelector('.js-wcity'),
          offEl: el.querySelector('.js-woff'),
          timeEl: el.querySelector('.js-wtime'),
          dateEl: el.querySelector('.js-wdate'),
          lastOff: '',
          lastTime: '',
          lastDate: ''
        };
      }

      function syncZoneLabels() {
        var en = helpers.isEn();
        for (var i = 0; i < WORLD_ZONES.length; i++) {
          var z = WORLD_ZONES[i];
          var ref = worldCards[z.id];
          if (ref && ref.cityEl) {
            ref.cityEl.textContent = en ? z.cityEn : z.city;
          }
        }
        var opts = dtZoneSelect.options;
        for (var j = 0; j < INPUT_ZONES.length && j < opts.length; j++) {
          opts[j].textContent = en ? INPUT_ZONES[j].labelEn : INPUT_ZONES[j].label;
        }
        dtZoneSelect.value = state.dtZone;
        pauseBtn.textContent = state.livePaused ? t('resume') : t('pause');
      }

      var lastSecStr = '';
      var lastMsStr = '';
      var lastWorldRenderKey = '';

      function buildResultRowsHtml(rows) {
        var copyLabel = t('copy');
        var waitDefault = t('waitInput');
        return rows.map(function (r) {
          var val = r.value || '';
          return (
            '<div class="hash-row">' +
              '<div class="hash-row-top">' +
                '<span class="hash-algo-badge">' + helpers.escapeHtml(r.label) + '</span>' +
                '<button type="button" class="btn btn-sm btn-copy js-ts-copy" data-val="' + helpers.escapeHtml(val) + '"' + (val ? '' : ' disabled') + '>' + helpers.escapeHtml(copyLabel) + '</button>' +
              '</div>' +
              (val
                ? '<div class="hash-value">' + helpers.escapeHtml(val) + '</div>'
                : '<div class="hash-value placeholder">' + helpers.escapeHtml(r.placeholder || waitDefault) + '</div>') +
            '</div>'
          );
        }).join('');
      }

      function renderTimestampToDate() {
        var parsed = parseTimestampInput(numInput.value, state.unitMode);
        if (parsed.empty) {
          state.lastConvertedMs = null;
          unitHintEl.textContent = t('unitHintDefault');
          var wait = t('waitConvert');
          toDateResult.innerHTML = buildResultRowsHtml([
            { label: t('rowBj'), placeholder: t('rowBjEmpty') },
            { label: t('rowLocalEmptyLabel'), placeholder: wait },
            { label: t('rowIso'), placeholder: wait },
            { label: t('rowRelLabel'), placeholder: wait }
          ]);
          updateWorldClocks(getLiveClockMs());
          return;
        }
        if (parsed.errKey) {
          state.lastConvertedMs = null;
          unitHintEl.textContent = t('unitHintErr');
          toDateResult.innerHTML = '<div class="compare-status fail">' + helpers.escapeHtml(t(parsed.errKey)) + '</div>';
          updateWorldClocks(getLiveClockMs());
          return;
        }

        state.lastConvertedMs = parsed.ms;
        var unitKeyMap = { s: 'unitNameS', ms: 'unitNameMs', us: 'unitNameUs' };
        var uKey = unitKeyMap[parsed.detectedUnit];
        unitHintEl.textContent = (state.unitMode === 'auto' ? t('unitAutoPrefix') : t('unitFixedPrefix')) + (uKey ? t(uKey) : '');

        var bj = formatZoneInfo(parsed.ms, 'Asia/Shanghai');
        var loc = formatZoneInfo(parsed.ms, 'local');
        var iso = new Date(parsed.ms).toISOString();
        var rel = formatRelativeTime(parsed.ms, Date.now());

        toDateResult.innerHTML = buildResultRowsHtml([
          { label: t('rowBj'), value: bj ? (bj.dateTimeStr + '  ' + weekdayName(bj.weekdayIdx) + '  (' + bj.offsetLabel + ')') : '' },
          { label: t('rowLocalLabel', { off: loc ? loc.offsetLabel : 'Local' }), value: loc ? (loc.dateTimeStr + '  ' + weekdayName(loc.weekdayIdx)) : '' },
          { label: t('rowIso'), value: iso },
          { label: t('rowBjIsoRel'), value: formatBjIso(parsed.ms) + ' · ' + rel }
        ]);

        if (state.worldSource === 'ts') {
          updateWorldClocks(parsed.ms);
        }
      }

      function renderDateToTimestamp() {
        var parsed = parseDateTimeString(dtInput.value, state.dtZone);
        if (parsed.empty) {
          var wait = t('waitConvert');
          toNumResult.innerHTML = buildResultRowsHtml([
            { label: t('rowSecEmptyLabel'), placeholder: t('rowSecPlaceholder') },
            { label: t('rowMsEmptyLabel'), placeholder: wait },
            { label: t('rowCorBj'), placeholder: wait },
            { label: t('rowCorUtc'), placeholder: wait }
          ]);
          return;
        }
        if (parsed.errKey) {
          toNumResult.innerHTML = '<div class="compare-status fail">' + helpers.escapeHtml(t(parsed.errKey)) + '</div>';
          return;
        }

        var sec = Math.floor(parsed.ms / 1000);
        var bj = formatZoneInfo(parsed.ms, 'Asia/Shanghai');
        toNumResult.innerHTML = buildResultRowsHtml([
          { label: t('rowSecLabel'), value: String(sec) },
          { label: t('rowMsLabel'), value: String(parsed.ms) },
          { label: t('rowCorBj'), value: bj ? (bj.dateTimeStr + '  ' + weekdayName(bj.weekdayIdx)) : '' },
          { label: t('rowCorUtc'), value: new Date(parsed.ms).toISOString() }
        ]);
      }

      function updateWorldClocks(targetMs) {
        var useTs = state.worldSource === 'ts' && state.lastConvertedMs !== null;
        var baseMs = useTs ? state.lastConvertedMs : targetMs;
        var roundedSec = Math.floor(baseMs / 1000);
        var lang = helpers.getLang();
        var key = lang + '|' + (useTs ? 'T' : 'N') + '|' + roundedSec;
        if (key === lastWorldRenderKey) return;
        lastWorldRenderKey = key;

        var en = helpers.isEn();
        for (var i = 0; i < WORLD_ZONES.length; i++) {
          var z = WORLD_ZONES[i];
          var ref = worldCards[z.id];
          if (!ref) continue;
          var info = formatZoneInfo(baseMs, z.id);
          if (!info) continue;
          var wday = weekdayName(info.weekdayIdx);
          var dateWithDay = info.dateStr + ' ' + wday;
          if (ref.lastOff !== info.offsetLabel) {
            ref.lastOff = info.offsetLabel;
            ref.offEl.textContent = info.offsetLabel;
          }
          if (ref.lastTime !== info.timeStr) {
            ref.lastTime = info.timeStr;
            ref.timeEl.textContent = info.timeStr;
          }
          if (ref.lastDate !== dateWithDay) {
            ref.lastDate = dateWithDay;
            ref.dateEl.textContent = dateWithDay;
          }
          var cityName = en ? z.cityEn : z.city;
          ref.el.setAttribute('data-copy-text', cityName + ' (' + info.offsetLabel + '): ' + info.dateTimeStr + ' ' + wday);
        }
      }

      function getLiveClockMs() {
        return (state.livePaused && state.lastLiveMs !== null) ? state.lastLiveMs : Date.now();
      }

      function tickLive() {
        if (state.livePaused) return;
        var now = Date.now();
        state.lastLiveMs = now;
        var secStr = String(Math.floor(now / 1000));
        var msStr = String(now);
        if (secStr !== lastSecStr) {
          lastSecStr = secStr;
          nowSecEl.textContent = secStr;
        }
        if (msStr !== lastMsStr) {
          lastMsStr = msStr;
          nowMsEl.textContent = msStr;
        }
        if (state.worldSource === 'now' || state.lastConvertedMs === null) {
          updateWorldClocks(now);
        }
      }

      function startTimer() {
        if (state.timerId !== null || state.disposed || state.livePaused) return;
        state.timerId = window.setInterval(tickLive, 250);
      }

      function stopTimer() {
        if (state.timerId !== null) {
          window.clearInterval(state.timerId);
          state.timerId = null;
        }
      }

      function onVisibilityChange() {
        if (document.hidden || (helpers.isActive && !helpers.isActive())) {
          stopTimer();
        } else {
          tickLive();
          startTimer();
        }
      }

      container.querySelector('#tsCopyNowSec').addEventListener('click', function () {
        helpers.copyText(nowSecEl.textContent, t('toastSecCopied'));
      });

      container.querySelector('#tsCopyNowMs').addEventListener('click', function () {
        helpers.copyText(nowMsEl.textContent, t('toastMsCopied'));
      });

      pauseBtn.addEventListener('click', function () {
        state.livePaused = !state.livePaused;
        pauseBtn.textContent = state.livePaused ? t('resume') : t('pause');
        pauseBtn.classList.toggle('btn-primary', state.livePaused);
        if (state.livePaused) {
          stopTimer();
        } else {
          tickLive();
          startTimer();
        }
      });

      container.querySelector('#tsWorldSrcTabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-wsrc]');
        if (!btn) return;
        var next = btn.getAttribute('data-wsrc');
        if (next === state.worldSource) return;
        state.worldSource = next;
        container.querySelectorAll('#tsWorldSrcTabs .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        lastWorldRenderKey = '';
        updateWorldClocks(getLiveClockMs());
        if (next === 'ts' && state.lastConvertedMs === null) {
          helpers.showToast(t('toastNoTs'));
        }
      });

      worldGrid.addEventListener('click', function (e) {
        var card = e.target.closest('.world-card');
        if (!card) return;
        var txt = card.getAttribute('data-copy-text');
        if (txt) helpers.copyText(txt, t('toastZoneCopied'));
      });

      container.querySelector('#tsUnitTabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-unit]');
        if (!btn) return;
        state.unitMode = btn.getAttribute('data-unit');
        container.querySelectorAll('#tsUnitTabs .tab-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderTimestampToDate();
      });

      numInput.addEventListener('input', renderTimestampToDate);
      container.querySelector('#tsFillNowBtn').addEventListener('click', function () {
        numInput.value = state.unitMode === 'ms' ? String(Date.now()) : String(Math.floor(Date.now() / 1000));
        renderTimestampToDate();
      });
      container.querySelector('#tsClearNumBtn').addEventListener('click', function () {
        numInput.value = '';
        renderTimestampToDate();
        numInput.focus();
      });

      dtZoneSelect.addEventListener('change', function () {
        state.dtZone = dtZoneSelect.value;
        renderDateToTimestamp();
      });
      dtInput.addEventListener('input', renderDateToTimestamp);

      container.querySelector('#tsFillDtNowBtn').addEventListener('click', function () {
        var info = formatZoneInfo(Date.now(), state.dtZone);
        if (info) {
          dtInput.value = info.dateTimeStr;
          renderDateToTimestamp();
        }
      });

      container.querySelector('#tsFillTodayZeroBtn').addEventListener('click', function () {
        var info = formatZoneInfo(Date.now(), state.dtZone);
        if (info) {
          dtInput.value = info.dateStr + ' 00:00:00';
          renderDateToTimestamp();
        }
      });

      container.querySelector('#tsClearDtBtn').addEventListener('click', function () {
        dtInput.value = '';
        renderDateToTimestamp();
        dtInput.focus();
      });

      container.addEventListener('click', function (e) {
        var copyBtn = e.target.closest('.js-ts-copy');
        if (copyBtn && !copyBtn.disabled) {
          helpers.copyText(copyBtn.getAttribute('data-val'), t('toastResCopied'));
        }
      });

      document.addEventListener('visibilitychange', onVisibilityChange);

      if (helpers.onDeactivate) helpers.onDeactivate(stopTimer);
      if (helpers.onActivate) {
        helpers.onActivate(function () {
          if (!document.hidden && !state.livePaused) {
            tickLive();
            startTimer();
          }
        });
      }

      helpers.onLangChange(function () {
        helpers.applyI18n(container, DICT);
        syncZoneLabels();
        lastWorldRenderKey = '';
        updateWorldClocks(getLiveClockMs());
        renderTimestampToDate();
        renderDateToTimestamp();
      });

      syncZoneLabels();
      var initNow = Date.now();
      numInput.value = String(Math.floor(initNow / 1000));
      var initBj = formatZoneInfo(initNow, 'Asia/Shanghai');
      dtInput.value = initBj ? initBj.dateTimeStr : '';

      tickLive();
      renderTimestampToDate();
      renderDateToTimestamp();
      if (!document.hidden) startTimer();

      return function cleanup() {
        state.disposed = true;
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stopTimer();
        worldCards = Object.create(null);
      };
    }
  });
})();
