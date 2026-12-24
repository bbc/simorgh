import {
  CONFIG_ATTRIBUTE,
  CONTAINER_ATTRIBUTE,
  LIST_ATTRIBUTE,
  SECTION_ATTRIBUTE,
  TRACKING_PLACEHOLDERS,
} from './types';
import type { LiteDateConfig } from './getLiteDateConfig';

export type LiteOnwardJourneyScriptConfig = {
  services: string[];
  numerals: string[];
  text: {
    liveLabel: string;
    liveLabelIsEnglish: boolean;
    video: string;
    audio: string;
    photogallery: string;
    duration: string;
    lastUpdated: string;
  };
  date: LiteDateConfig;
};

export const serialiseForScript = (value: unknown) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

// Everything below the config must stay ES5: this runs in old browsers that
// lack Promise, fetch, Intl, URL and IntersectionObserver.
const script = String.raw`
(function (window, document) {
  'use strict';
  if (window.liteOnwardJourneysStarted) { return; }
  window.liteOnwardJourneysStarted = true;

  var CONFIG = __CONFIG__;
  var DATE = CONFIG.date;
  var TEXT = CONFIG.text;
  var PLACEHOLDERS = CONFIG.placeholders;
  var ATTRIBUTES = CONFIG.attributes;
  var VIEW_ATTRIBUTE = 'data-static-reverb-view';
  var CLICK_ATTRIBUTE = 'data-static-reverb-click';
  var REQUEST_TIMEOUT = 15000;
  var TEN_HOURS = 36000000;
  var SIXTY_DAYS = 5184000000;
  var VIEW_THRESHOLD = 0.5;
  var VIEW_DELAY = 1000;
  var JALALI_DIGITS = ['\u06F0', '\u06F1', '\u06F2', '\u06F3', '\u06F4', '\u06F5', '\u06F6', '\u06F7', '\u06F8', '\u06F9'];
  var SERVICES = {};
  var requests = {};
  var firedViews = {};
  var viewObserver = null;
  var i;

  for (i = 0; i < CONFIG.services.length; i += 1) {
    SERVICES[CONFIG.services[i]] = true;
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
  }

  function logError(message, error) {
    if (window.console && typeof window.console.error === 'function') {
      window.console.error(message, error);
    }
  }

  function reportMalformed(kind, index) {
    logError('Lite onward journey skipped a malformed ' + kind + ' item at position ' + index);
  }

  function replaceAll(text, search, replacement) {
    return String(text).split(search).join(replacement);
  }

  /* Requests */

  function requestJourney(url, callback) {
    var previous = requests[url];
    var request;
    var xhr;

    if (previous) {
      if (previous.completed) { callback(previous.error, previous.data); }
      else { previous.callbacks.push(callback); }
      return;
    }

    request = { callbacks: [callback], completed: false, error: null, data: undefined };
    requests[url] = request;

    function finish(error, data) {
      var queued;
      var index;
      if (request.completed) { return; }
      request.completed = true;
      request.error = error;
      request.data = data;
      queued = request.callbacks;
      request.callbacks = [];
      for (index = 0; index < queued.length; index += 1) {
        queued[index](error, data);
      }
    }

    try {
      xhr = new window.XMLHttpRequest();
    } catch (error) {
      finish(new Error('Unable to create onward journey request'));
      return;
    }

    xhr.onreadystatechange = function onReadyStateChange() {
      var response;
      if (xhr.readyState !== 4) { return; }
      if (xhr.status < 200 || xhr.status >= 300) {
        finish(new Error('Onward journey request failed: ' + xhr.status));
        return;
      }
      try {
        response = JSON.parse(xhr.responseText);
      } catch (error) {
        finish(new Error('Invalid onward journey JSON'));
        return;
      }
      if (!response || typeof response !== 'object' || !hasOwn(response, 'data')) {
        finish(new Error('Invalid onward journey response'));
        return;
      }
      finish(null, response.data);
    };
    xhr.onerror = function onError() {
      finish(new Error('Onward journey network error'));
    };
    xhr.ontimeout = function onTimeout() {
      finish(new Error('Onward journey request timed out'));
    };
    xhr.onabort = function onAbort() {
      finish(new Error('Onward journey request aborted'));
    };

    try {
      xhr.open('GET', url, true);
      try { xhr.timeout = REQUEST_TIMEOUT; } catch (timeoutError) { /* unsupported */ }
      xhr.send();
    } catch (error) {
      finish(new Error('Onward journey request failed'));
    }
  }

  /* Identifiers and links */

  function getId(value) {
    var parts = String(value || '').split('?')[0].split('#')[0].split(':').pop().split('/');
    var id = '';
    var index;
    for (index = 0; index < parts.length; index += 1) {
      if (parts[index] && parts[index] !== 'amp') { id = parts[index]; }
    }
    return id.replace(/\.(lite|amp|app)$/, '');
  }

  function parseHref(href) {
    var rest = href;
    var scheme = null;
    var authority = null;
    var schemeMatch;
    var end;
    var hashAt;
    var queryAt;
    var hash = '';
    var search = '';

    if (typeof href !== 'string' || href === '' || /[\s\\\u0000-\u001f\u007f]/.test(href)) { return null; }

    schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.\-]*):/.exec(rest);
    if (schemeMatch) {
      scheme = schemeMatch[1].toLowerCase();
      if (scheme !== 'http' && scheme !== 'https') { return null; }
      rest = rest.slice(schemeMatch[0].length);
    }

    if (rest.slice(0, 2) === '//') {
      end = rest.slice(2).search(/[\/?#]/);
      end = end < 0 ? rest.length : end + 2;
      authority = rest.slice(2, end);
      rest = rest.slice(end);
      if (authority.slice(authority.lastIndexOf('@') + 1) === '') { return null; }
    } else if (scheme || rest.charAt(0) !== '/') {
      return null;
    }

    hashAt = rest.indexOf('#');
    if (hashAt >= 0) { hash = rest.slice(hashAt); rest = rest.slice(0, hashAt); }
    queryAt = rest.indexOf('?');
    if (queryAt >= 0) { search = rest.slice(queryAt); rest = rest.slice(0, queryAt); }

    return { scheme: scheme, authority: authority, path: rest === '' ? '/' : rest, search: search, hash: hash };
  }

  function isValidDomain(authority) {
    var host;
    if (authority === null) { return true; }
    host = authority.slice(authority.lastIndexOf('@') + 1).toLowerCase().replace(/:\d*$/, '');
    return host === 'localhost' || host === 'www.bbc.com' || host === 'bbc.com' ||
      host === 'www.bbcrussian.com' || host === 'bbcrussian.com';
  }

  function rewriteForLite(href, parsed) {
    var path = parsed.path;
    var extension = path.split('.').pop();
    var rewritten;

    if (!isValidDomain(parsed.authority)) { return href; }
    if (/(^|\/)\.\.?(\/|$)/.test(path)) { return href; }
    if (!hasOwn(SERVICES, path.split('/')[1] || '')) { return href; }
    if (extension === 'amp' || extension === 'app' || extension === 'lite') { return href; }
    if (path === '/ws/languages') { return href; }

    rewritten = path + '.lite' + parsed.search + parsed.hash;
    if (href.charAt(0) === '/') { return rewritten; }
    return parsed.scheme + '://' + parsed.authority + rewritten;
  }

  function getLink(href) {
    var parsed = parseHref(href);
    if (!parsed) { return null; }
    return rewriteForLite(href, parsed);
  }

  /* Dates and numbers */

  function pad(value, length) {
    var text = String(value);
    while (text.length < length) { text = '0' + text; }
    return text;
  }

  function localise(text) {
    var localised = String(text).replace(/[0-9]/g, function mapDigit(digit) {
      return DATE.digits[Number(digit)];
    });
    return DATE.comma === ',' ? localised : replaceAll(localised, ',', DATE.comma);
  }

  function getRankText(rank) {
    if (CONFIG.numerals[rank]) { return CONFIG.numerals[rank]; }
    return String(rank).replace(/[0-9]/g, function mapDigit(digit) {
      return CONFIG.numerals[Number(digit)];
    });
  }

  function parseTimestamp(value) {
    if (typeof value === 'number') { return value; }
    if (typeof value !== 'string' || value === '') { return NaN; }
    if (/^\d+$/.test(value)) { return Number(value); }
    return Date.parse(value);
  }

  function getLocalParts(timestamp, zone) {
    var index = 0;
    var local;
    if (!zone) { return null; }
    while (index < zone.untils.length && zone.untils[index] !== null && timestamp >= zone.untils[index]) {
      index += 1;
    }
    if (index >= zone.offsets.length) { index = zone.offsets.length - 1; }
    local = new Date(timestamp - zone.offsets[index] * 60000);
    return { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() };
  }

  function div(a, b) { return ~~(a / b); }
  function mod(a, b) { return a - ~~(a / b) * b; }

  var JALALI_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

  function gregorianToDay(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  }

  function dayToGregorianYear(jdn) {
    var j = 4 * jdn + 139361631;
    var i;
    var gm;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    i = div(mod(j, 1461), 4) * 5 + 308;
    gm = mod(div(i, 153), 12) + 1;
    return div(j, 1461) - 100100 + div(8 - gm, 6);
  }

  function jalaliCalendar(jy) {
    var gy = jy + 621;
    var leapJ = -14;
    var jp = JALALI_BREAKS[0];
    var jump = 0;
    var jm;
    var n;
    var leap;
    var leapG;
    var index;

    if (jy < jp || jy >= JALALI_BREAKS[JALALI_BREAKS.length - 1]) { return null; }
    for (index = 1; index < JALALI_BREAKS.length; index += 1) {
      jm = JALALI_BREAKS[index];
      jump = jm - jp;
      if (jy < jm) { break; }
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) { leapJ += 1; }
    leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    if (jump - n < 6) { n = n - jump + div(jump + 4, 33) * 33; }
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) { leap = 4; }
    return { leap: leap, gy: gy, march: 20 + leapJ - leapG };
  }

  function toJalali(gy, gm, gd) {
    var jdn = gregorianToDay(gy, gm, gd);
    var jy = dayToGregorianYear(jdn) - 621;
    var calendar = jalaliCalendar(jy);
    var k;
    if (!calendar) { return null; }
    k = jdn - gregorianToDay(calendar.gy, 3, calendar.march);
    if (k >= 0) {
      if (k <= 185) { return { year: jy, month: 1 + div(k, 31), day: mod(k, 31) + 1 }; }
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (calendar.leap === 1) { k += 1; }
    }
    return { year: jy, month: 7 + div(k, 30), day: mod(k, 30) + 1 };
  }

  function toJalaliDigits(value) {
    return String(value).replace(/[0-9]/g, function mapDigit(digit) {
      return JALALI_DIGITS[Number(digit)];
    });
  }

  function formatAbsolute(parts, current, altParts) {
    var hasAltCalendar = DATE.altMonths.length > 0;
    var useShort = DATE.omitCurrentYear && !hasAltCalendar && current !== null && parts.year === current.year;
    var format = useShort ? DATE.shortFormat : DATE.fullFormat;
    var months = useShort && DATE.shortMonths.length ? DATE.shortMonths : DATE.fullMonths;
    var text = format.replace(/\[([^\]]*)\]|YYYY|MMMM|MM|M|DD|Do|D/g, function mapToken(token) {
      switch (token) {
        case 'YYYY': return pad(parts.year, 4);
        case 'MMMM': return months[parts.month - 1];
        case 'MM': return pad(parts.month, 2);
        case 'M': return String(parts.month);
        case 'DD': return pad(parts.day, 2);
        case 'Do': return DATE.ordinals[parts.day - 1];
        case 'D': return String(parts.day);
        default: return token.slice(1, -1);
      }
    });
    var jalali;
    text = localise(text);
    if (hasAltCalendar) {
      jalali = altParts ? toJalali(altParts.year, altParts.month, altParts.day) : null;
      if (!jalali) { return null; }
      text = toJalaliDigits(jalali.day) + ' ' + DATE.altMonths[jalali.month - 1] + ' ' +
        toJalaliDigits(jalali.year) + ' - ' + text;
    }
    return text;
  }

  function formatRelative(timestamp, now) {
    var difference = now - timestamp;
    var future = difference < 0;
    var minutes;
    var hours;
    var days;
    var months;
    var count;
    var table;
    var lookup;
    if (difference > TEN_HOURS) { return null; }
    minutes = Math.max(1, Math.floor(Math.abs(difference) / 60000));
    hours = Math.floor(minutes / 60);
    days = Math.floor(minutes / 1440);
    months = Math.floor(minutes / 1440 * 4800 / 146097);
    if (minutes < 60) {
      count = minutes;
      table = future ? DATE.futureMinutes : DATE.relativeMinutes;
    } else if (hours < 24) {
      count = hours;
      table = future ? DATE.futureHours : DATE.relativeHours;
    } else if (days < 30) {
      count = days;
      table = DATE.futureDays;
    } else if (months < 12) {
      count = Math.max(1, months);
      table = DATE.futureMonths;
    } else {
      count = Math.max(1, Math.floor(months / 12));
      table = DATE.futureYears;
    }
    lookup = count > 200 ? 100 + count % 100 : count;
    return table.templates[table.indices.charCodeAt(lookup - 1) - 65].replace('{number}', function numberText() {
      return localise(count);
    });
  }

  function formatTimestamp(value, options) {
    var timestamp = parseTimestamp(value);
    var now = new Date().getTime();
    var parts;
    var text;
    if (!DATE.isSupported || timestamp !== timestamp) { return null; }
    if (options.onlyOlderThanSixtyDays && now - timestamp <= SIXTY_DAYS) { return null; }
    parts = getLocalParts(timestamp, DATE.zone);
    if (!parts) { return null; }
    text = options.allowRelative ? formatRelative(timestamp, now) : null;
    if (text === null) {
      text = formatAbsolute(parts, getLocalParts(now, DATE.zone), getLocalParts(timestamp, DATE.altZone));
    }
    if (text === null) { return null; }
    return {
      text: options.prefix ? options.prefix + ' ' + text : text,
      iso: pad(parts.year, 4) + '-' + pad(parts.month, 2) + '-' + pad(parts.day, 2)
    };
  }

  function getDuration(value) {
    var iso = typeof value === 'string'
      ? /^PT(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(value)
      : null;
    var seconds;
    var hours;
    var minutes;
    var parts;
    var rest;
    if (iso) {
      seconds = Number(iso[1] || 0) * 3600 + Number(iso[2] || 0) * 60 + Number(iso[3] || 0);
    } else if (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) {
      seconds = Number(value);
    } else {
      return null;
    }
    seconds = Math.floor(seconds);
    if (!(seconds > 0) || seconds === Infinity) { return null; }
    hours = Math.floor(seconds / 3600);
    minutes = Math.floor((seconds % 3600) / 60);
    rest = pad(seconds % 60, 2);
    parts = hours ? [String(hours), pad(minutes, 2), rest] : [String(minutes), rest];
    return {
      text: localise(parts.join(':')),
      accessible: localise(parts.join(','))
    };
  }

  /* Normalisation */

  function getRecords(data) {
    var records = [];
    var keys;
    var index;
    if (isArray(data)) { return data; }
    if (data && typeof data === 'object') {
      keys = [];
      for (index in data) {
        if (hasOwn(data, index) && /^\d+$/.test(index)) { keys.push(index); }
      }
      keys.sort(function byNumber(a, b) { return Number(a) - Number(b); });
      for (index = 0; index < keys.length; index += 1) { records.push(data[keys[index]]); }
    }
    return records;
  }

  function isCurrentArticle(articleId, id, href) {
    var current = getId(articleId);
    return current !== '' && (getId(id) === current || getId(href) === current);
  }

  function normaliseRanked(data, articleId, excludeCurrent) {
    var records = data && isArray(data.items) ? data.items : [];
    var items = [];
    var index;
    var record;
    var link;
    for (index = 0; index < records.length; index += 1) {
      record = records[index];
      link = record && typeof record.title === 'string' && record.title !== '' ? getLink(record.href) : null;
      if (link === null) {
        reportMalformed('ranked', index);
      } else if (!(excludeCurrent && isCurrentArticle(articleId, record.id, record.href))) {
        items.push({
          title: record.title,
          href: link,
          resourceId: record.id || record.href,
          timestamp: record.timestamp,
          isLive: record.isLive === true
        });
      }
    }
    return items;
  }

  function getMediaLabel(format, isPhotoGallery) {
    if (isPhotoGallery) { return TEXT.photogallery; }
    if (format === 'video') { return TEXT.video; }
    if (format === 'audio') { return TEXT.audio; }
    return '';
  }

  function normaliseLatestMedia(data, articleId) {
    var records = getRecords(data);
    var items = [];
    var index;
    var record;
    var link;
    for (index = 0; index < records.length; index += 1) {
      record = records[index];
      link = record && typeof record.title === 'string' && record.title !== '' ? getLink(record.link) : null;
      if (link === null) {
        reportMalformed('latest media', index);
      } else if ((record.type === 'video' || record.type === 'audio') &&
        !isCurrentArticle(articleId, record.id, record.link)) {
        items.push({
          title: record.title,
          href: link,
          mediaLabel: getMediaLabel(record.type, false),
          duration: getDuration(record.duration),
          timestamp: record.firstPublished,
          isLive: false
        });
      }
    }
    return items;
  }

  function getHeadline(item) {
    var headlines = item.headlines || {};
    var promo = headlines.promoHeadline;
    var text = promo && promo.blocks && promo.blocks[0] && promo.blocks[0].model &&
      promo.blocks[0].model.blocks && promo.blocks[0].model.blocks[0] &&
      promo.blocks[0].model.blocks[0].model && promo.blocks[0].model.blocks[0].model.text;
    if (item.type === 'tipo-live') { return item.headline; }
    return headlines.overtyped || headlines.headline || text || item.name;
  }

  function getPromoHref(item) {
    var locators = item.locators || {};
    if (item.type === 'tipo-live') { return item.destinationUrl; }
    return locators.assetUri || item.uri || locators.canonicalUrl;
  }

  function normalisePromo(item) {
    var headline;
    var link;
    var media;
    var format;
    var isPhotoGallery;
    if (!item || typeof item !== 'object') { throw new Error('Item is not an object'); }
    if (item.type !== 'optimo' && item.type !== 'cps' && item.type !== 'link' && item.type !== 'tipo-live') { return null; }
    headline = getHeadline(item);
    if (typeof headline !== 'string' || headline.replace(/\s/g, '') === '') { throw new Error('Item has no headline'); }
    link = getLink(getPromoHref(item));
    if (link === null) { throw new Error('Item has no safe link'); }
    media = item.media || {};
    format = media.format;
    isPhotoGallery = item.cpsType === 'PGL';
    return {
      title: headline,
      href: link,
      mediaLabel: getMediaLabel(format, isPhotoGallery),
      duration: isPhotoGallery || format ? getDuration(media.duration) : null,
      timestamp: item.timestamp,
      isLive: item.type === 'tipo-live' ? item.isLive === true : !item.assetTypeCode && item.cpsType === 'LIV'
    };
  }

  function normalisePromos(records) {
    var items = [];
    var index;
    var item;
    for (index = 0; index < (isArray(records) ? records.length : 0); index += 1) {
      try {
        item = normalisePromo(records[index]);
      } catch (error) {
        item = null;
        logError('Lite onward journey skipped a malformed item at position ' + index, error);
      }
      if (item) { items.push(item); }
    }
    return items;
  }

  /* Rendering */

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined && text !== null) { element.appendChild(document.createTextNode(text)); }
    return element;
  }

  function createHidden(classes, text, lang) {
    var element = createElement('span', classes.visuallyHidden, text);
    if (lang) { element.setAttribute('lang', lang); }
    return element;
  }

  function appendLiveLabel(link, classes) {
    var live = createElement('span', classes.live);
    var pulse = createElement('span', classes.livePulse);
    var label = createElement('span', classes.liveText, TEXT.liveLabel + ' ');
    pulse.setAttribute('aria-hidden', 'true');
    live.appendChild(pulse);
    live.appendChild(label);
    link.appendChild(live);
    if (TEXT.liveLabelIsEnglish) {
      label.setAttribute('aria-hidden', 'true');
      link.appendChild(createHidden(classes, ' Live, ', 'en-GB'));
    } else {
      link.appendChild(createHidden(classes, ', '));
    }
  }

  function getTrackingUrl(template, values) {
    var url = template;
    if (!url) { return null; }
    url = replaceAll(url, PLACEHOLDERS.text, encodeURIComponent(JSON.stringify(String(values.text)).slice(1, -1)));
    url = replaceAll(url, PLACEHOLDERS.resourceId, encodeURIComponent(JSON.stringify(String(values.resourceId)).slice(1, -1)));
    url = replaceAll(url, PLACEHOLDERS.position, String(values.position));
    return replaceAll(url, PLACEHOLDERS.itemCount, String(values.itemCount));
  }

  function createLink(item, classes, tracking, position, count) {
    var link = createElement('a', classes.link);
    var click = tracking ? getTrackingUrl(tracking.click, {
      text: item.title,
      resourceId: item.resourceId || item.href,
      position: position,
      itemCount: count
    }) : null;
    link.setAttribute('href', item.href);
    if (click) { link.setAttribute(CLICK_ATTRIBUTE, click); }
    if (item.isLive) { appendLiveLabel(link, classes); }
    else if (item.mediaLabel) { link.appendChild(createHidden(classes, item.mediaLabel + ', ')); }
    link.appendChild(document.createTextNode(item.title));
    if (item.duration && !item.isLive) {
      link.appendChild(createHidden(classes, ', ' + TEXT.duration + ' ' + item.duration.accessible));
    }
    return link;
  }

  function appendTimestamp(parent, classes, value, options) {
    var formatted = formatTimestamp(value, options);
    var time;
    if (!formatted) { return; }
    time = createElement('time', classes.timestamp, formatted.text);
    time.setAttribute('datetime', formatted.iso);
    parent.appendChild(time);
  }

  function renderRankedItem(item, index, context) {
    var classes = context.classes;
    var element = createElement('li', classes.item);
    var content = createElement('div', classes.content);
    element.appendChild(createElement('span', classes.rank, getRankText(index + 1)));
    content.appendChild(createLink(item, classes, context.tracking, index + 1, context.count));
    if (context.showLastUpdated) {
      appendTimestamp(content, classes, item.timestamp, {
        prefix: TEXT.lastUpdated,
        onlyOlderThanSixtyDays: true,
        allowRelative: false
      });
    }
    element.appendChild(content);
    return element;
  }

  function renderRecommendationItem(item, index, context) {
    var element = createElement('li', context.classes.item);
    element.appendChild(createLink(item, context.classes, context.tracking, index + 1, context.count));
    return element;
  }

  function renderPromoItem(item, index, context) {
    var classes = context.classes;
    var element = createElement('li', classes.item);
    var heading = createElement('h3', classes.promoHeading);
    var mediaInfo;
    heading.appendChild(createLink(item, classes, context.tracking, index + 1, context.count));
    element.appendChild(heading);
    if (item.mediaLabel && !item.isLive) {
      mediaInfo = createElement('span', classes.mediaInfo, item.mediaLabel + (item.duration ? ' ' + item.duration.text : ''));
      mediaInfo.setAttribute('aria-hidden', 'true');
      element.appendChild(mediaInfo);
    }
    appendTimestamp(element, classes, item.timestamp, {
      prefix: '',
      onlyOlderThanSixtyDays: false,
      allowRelative: true
    });
    return element;
  }

  function observeViews(target) {
    var observer = viewObserver;
    var Observer = window.IntersectionObserver;
    if (!Observer) { return; }
    try {
      if (!observer) {
        observer = new Observer(function onIntersect(entries) {
          var index;
          for (index = 0; index < entries.length; index += 1) {
            if (isViewed(entries[index])) { scheduleView(entries[index].target, observer); }
          }
        }, { threshold: VIEW_THRESHOLD });
        viewObserver = observer;
      }
      observer.observe(target);
    } catch (error) {
      logError('Lite onward journey view tracking failed', error);
    }
  }

  function isViewed(entry) {
    if (typeof entry.isIntersecting === 'boolean') { return entry.isIntersecting; }
    return entry.intersectionRatio >= VIEW_THRESHOLD;
  }

  function scheduleView(target, observer) {
    window.setTimeout(function sendView() {
      var url = target.getAttribute(VIEW_ATTRIBUTE);
      if (url && !hasOwn(firedViews, url)) {
        firedViews[url] = true;
        if (typeof window.processClientDeviceAndSendStaticBeacon === 'function') {
          try { window.processClientDeviceAndSendStaticBeacon({ reverbUrl: url }); }
          catch (error) { logError('Lite onward journey view tracking failed', error); }
        }
      }
      observer.unobserve(target);
    }, VIEW_DELAY);
  }

  function findAll(root, attribute) {
    var matches = [];
    var all;
    var index;
    if (root.querySelectorAll) { return root.querySelectorAll('[' + attribute + ']'); }
    all = root.getElementsByTagName('*');
    for (index = 0; index < all.length; index += 1) {
      if (all[index].getAttribute(attribute) !== null) { matches.push(all[index]); }
    }
    return matches;
  }

  function findSection(container, key) {
    var sections = findAll(container, ATTRIBUTES.section);
    var index;
    for (index = 0; index < sections.length; index += 1) {
      if (sections[index].getAttribute(ATTRIBUTES.section) === key) { return sections[index]; }
    }
    return null;
  }

  function renderSection(container, config, key, items, renderItem, extra) {
    var section = findSection(container, key);
    var lists;
    var list;
    var tracking = config.tracking[key];
    var context;
    var index;
    var item;
    var viewUrl;
    if (!section || !items.length) { return; }
    lists = findAll(section, ATTRIBUTES.list);
    list = lists[0];
    if (!list) { return; }
    context = {
      classes: config.classes,
      tracking: tracking,
      count: items.length,
      showLastUpdated: extra && extra.showLastUpdated
    };
    while (list.firstChild) { list.removeChild(list.firstChild); }
    viewUrl = tracking && tracking.view ? getTrackingUrl(tracking.view, {
      text: '', resourceId: '', position: 0, itemCount: items.length
    }) : null;
    for (index = 0; index < items.length; index += 1) {
      item = renderItem(items[index], index, context);
      if (viewUrl) { item.setAttribute(VIEW_ATTRIBUTE, viewUrl); }
      list.appendChild(item);
    }
    section.removeAttribute('hidden');
    container.removeAttribute('hidden');
    if (viewUrl) {
      for (index = 0; index < list.children.length; index += 1) {
        observeViews(list.children[index]);
      }
    }
  }

  function render(container, config, data) {
    var promos;
    var features;
    switch (config.kind) {
      case 'mostRead':
        renderSection(container, config, 'mostRead',
          normaliseRanked(data, config.articleId, false).slice(0, config.limit),
          renderRankedItem, { showLastUpdated: true });
        break;
      case 'recommendations':
        renderSection(container, config, 'recommendations',
          normaliseRanked(data, config.articleId, true).slice(0, config.limit),
          renderRecommendationItem);
        break;
      case 'latestMedia':
        renderSection(container, config, 'latestMedia',
          normaliseLatestMedia(data, config.articleId), renderPromoItem);
        break;
      case 'topStoriesAndFeatures':
        promos = data && isArray(data.topStories) ? data.topStories : [];
        features = data && isArray(data.features) ? data.features : [];
        renderSection(container, config, 'topStories', normalisePromos(promos), renderPromoItem);
        renderSection(container, config, 'features', normalisePromos(features), renderPromoItem);
        break;
      default:
        break;
    }
  }

  function processContainer(container) {
    var config;
    try {
      config = JSON.parse(container.getAttribute(ATTRIBUTES.config));
    } catch (error) {
      logError('Lite onward journey configuration is invalid', error);
      return;
    }
    requestJourney(config.url, function onJourney(error, data) {
      if (error) {
        logError('Lite onward journey failed', error);
        return;
      }
      try {
        render(container, config, data);
      } catch (renderError) {
        logError('Lite onward journey could not be rendered', renderError);
      }
    });
  }

  function start() {
    var containers = findAll(document, ATTRIBUTES.container);
    var index;
    for (index = 0; index < containers.length; index += 1) {
      processContainer(containers[index]);
    }
  }

  if (document.readyState === 'complete') {
    start();
  } else if (window.addEventListener) {
    window.addEventListener('load', start, false);
  } else if (window.attachEvent) {
    window.attachEvent('onload', start);
  }
}(window, document));
`;

const getLiteOnwardJourneyScript = (config: LiteOnwardJourneyScriptConfig) =>
  script.replace('__CONFIG__', () =>
    serialiseForScript({
      ...config,
      placeholders: TRACKING_PLACEHOLDERS,
      attributes: {
        container: CONTAINER_ATTRIBUTE,
        config: CONFIG_ATTRIBUTE,
        section: SECTION_ATTRIBUTE,
        list: LIST_ATTRIBUTE,
      },
    }),
  );

export default getLiteOnwardJourneyScript;
