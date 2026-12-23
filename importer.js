/**
 * Veritas — Zero-Dependency Client-Side XLSX & CSV Importer / Exporter
 * Parses .xlsx (ZIP + XML via built-in DecompressionStream & DOMParser) and .csv
 * Supports both Moderation exports (content_id, content_type, media_urls, audit_status, ...)
 * and Content Tagging exports (id, media_url, creator_type, tags, ...).
 * Preserves 64-bit numeric IDs as exact strings.
 */

(() => {
  'use strict';

  const SHEET_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

  /* ========================================================================
     Minimal ZIP Reader (Central Directory + Deflate-Raw via DecompressionStream)
     ======================================================================== */

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('This browser does not support DecompressionStream for .xlsx files. Please upload a .csv file or use a modern browser.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  }

  function findEndOfCentralDirectory(view) {
    const minOffset = Math.max(0, view.byteLength - 65557);
    for (let i = view.byteLength - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        return i;
      }
    }
    throw new Error('Invalid .xlsx file: ZIP end-of-central-directory signature not found.');
  }

  async function readZipEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const eocdOffset = findEndOfCentralDirectory(view);

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);

    const decoder = new TextDecoder('utf-8');
    const entries = new Map();
    let ptr = cdOffset;

    for (let i = 0; i < totalEntries; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;

      const compressionMethod = view.getUint16(ptr + 10, true);
      const compressedSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);

      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      entries.set(name, {
        compressionMethod,
        compressedSize,
        localHeaderOffset,
      });
    }

    async function getText(entryName) {
      const meta = entries.get(entryName);
      if (!meta) return null;

      const lh = meta.localHeaderOffset;
      if (view.getUint32(lh, true) !== 0x04034b50) {
        throw new Error(`Corrupt ZIP entry: ${entryName}`);
      }
      const lhNameLen = view.getUint16(lh + 26, true);
      const lhExtraLen = view.getUint16(lh + 28, true);
      const dataStart = lh + 30 + lhNameLen + lhExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + meta.compressedSize);

      let outBytes;
      if (meta.compressionMethod === 0) {
        outBytes = slice;
      } else if (meta.compressionMethod === 8) {
        outBytes = await inflateRaw(slice);
      } else {
        throw new Error(`Unsupported ZIP compression method (${meta.compressionMethod}) in ${entryName}`);
      }
      return decoder.decode(outBytes);
    }

    return { entries, getText };
  }

  /* ========================================================================
     XLSX XML Parser
     ======================================================================== */

  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  async function parseXlsx(arrayBuffer) {
    const zip = await readZipEntries(arrayBuffer);

    const sharedStrings = [];
    const ssXml = await zip.getText('xl/sharedStrings.xml');
    if (ssXml) {
      const doc = new DOMParser().parseFromString(ssXml, 'application/xml');
      const siNodes = doc.getElementsByTagNameNS(SHEET_NS, 'si');
      for (let i = 0; i < siNodes.length; i++) {
        const tNodes = siNodes[i].getElementsByTagNameNS(SHEET_NS, 't');
        let text = '';
        for (let j = 0; j < tNodes.length; j++) {
          text += tNodes[j].textContent || '';
        }
        sharedStrings.push(text);
      }
    }

    let sheetPath = 'xl/worksheets/sheet1.xml';
    if (!zip.entries.has(sheetPath)) {
      const found = Array.from(zip.entries.keys()).find((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));
      if (!found) {
        throw new Error('No worksheet found inside .xlsx archive.');
      }
      sheetPath = found;
    }

    const sheetXml = await zip.getText(sheetPath);
    if (!sheetXml) {
      throw new Error('Could not read worksheet XML from .xlsx file.');
    }

    const sheetDoc = new DOMParser().parseFromString(sheetXml, 'application/xml');
    const rowNodes = sheetDoc.getElementsByTagNameNS(SHEET_NS, 'row');
    if (rowNodes.length === 0) {
      return { headers: [], rows: [] };
    }

    const extractRow = (rowEl) => {
      const cells = [];
      const cNodes = rowEl.getElementsByTagNameNS(SHEET_NS, 'c');
      for (let i = 0; i < cNodes.length; i++) {
        const c = cNodes[i];
        const ref = c.getAttribute('r') || '';
        const colMatch = ref.match(/^[A-Z]+/i);
        const colIdx = colMatch ? colLettersToIndex(colMatch[0].toUpperCase()) : cells.length;
        const type = c.getAttribute('t');

        let val = '';
        if (type === 's') {
          const v = c.getElementsByTagNameNS(SHEET_NS, 'v')[0];
          if (v && v.textContent !== '') {
            val = sharedStrings[parseInt(v.textContent, 10)] ?? '';
          }
        } else if (type === 'inlineStr') {
          const tNodes = c.getElementsByTagNameNS(SHEET_NS, 't');
          for (let j = 0; j < tNodes.length; j++) {
            val += tNodes[j].textContent || '';
          }
        } else {
          const v = c.getElementsByTagNameNS(SHEET_NS, 'v')[0];
          if (v) val = v.textContent || '';
        }
        cells[colIdx] = val;
      }
      return cells;
    };

    const rawHeaders = extractRow(rowNodes[0]);
    const headers = rawHeaders.map((h, i) => (h ? String(h).trim() : `column_${i + 1}`));

    const rows = [];
    for (let r = 1; r < rowNodes.length; r++) {
      const vals = extractRow(rowNodes[r]);
      const obj = {};
      let hasAnyValue = false;
      for (let c = 0; c < headers.length; c++) {
        const v = vals[c] !== undefined && vals[c] !== null ? String(vals[c]) : '';
        if (v.trim() !== '') hasAnyValue = true;
        obj[headers[c]] = v;
      }
      if (hasAnyValue) rows.push(obj);
    }

    return { headers, rows };
  }

  /* ========================================================================
     RFC-4180 CSV Parser & Exporter
     ======================================================================== */

  function parseCsvText(text) {
    const clean = text.replace(/^\uFEFF/, '');
    const matrix = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (clean[i + 1] === '\n') i++;
        row.push(field);
        matrix.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        matrix.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      matrix.push(row);
    }

    if (matrix.length === 0) return { headers: [], rows: [] };

    const headers = matrix[0].map((h, i) => (h ? h.trim() : `column_${i + 1}`));
    const rows = [];

    for (let r = 1; r < matrix.length; r++) {
      const vals = matrix[r];
      const obj = {};
      let hasAnyValue = false;
      for (let c = 0; c < headers.length; c++) {
        const v = vals[c] !== undefined ? vals[c] : '';
        if (v.trim() !== '') hasAnyValue = true;
        obj[headers[c]] = v;
      }
      if (hasAnyValue) rows.push(obj);
    }

    return { headers, rows };
  }

  function escapeCsvCell(val) {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function toCsv(headers, rows) {
    const lines = [headers.map(escapeCsvCell).join(',')];
    for (const row of rows) {
      lines.push(headers.map((h) => escapeCsvCell(row[h])).join(','));
    }
    return lines.join('\r\n');
  }

  /* ========================================================================
     Record Normalization & Automatic content_type Queue Distribution
     ======================================================================== */

  function cleanNull(val) {
    if (val === undefined || val === null) return '';
    const s = String(val).trim();
    return s.toUpperCase() === 'NULL' ? '' : s;
  }

  function extractHashtags(content) {
    if (!content) return [];
    const found = [];
    const regex = /\{hashtag:([^_}\s]+)(?:_\d+)?\}/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
      if (match[1] && !found.includes(match[1])) {
        found.push(match[1]);
      }
    }
    return found;
  }

  function parseMediaUrls(raw) {
    const cleaned = cleanNull(raw);
    if (!cleaned) return [];
    return cleaned
      .split(/[\n,;]+/)
      .map((u) => u.trim())
      .filter((u) => /^https?:\/\//i.test(u));
  }

  function parseIntegerField(raw, fallback = 0) {
    const cleaned = cleanNull(raw);
    if (!cleaned) return fallback;
    const n = Number(cleaned);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  }

  function buildDisplayTitle(title, content, contentType, id) {
    const t = cleanNull(title);
    if (t) return t;
    const cleaned = cleanNull(content)
      .replace(/#&https?:\/\/[^#\s]+#&/g, '')
      .replace(/\{hashtag:([^_}\s]+)(?:_\d+)?\}/g, '#$1')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned) {
      return cleaned.length > 72 ? `${cleaned.slice(0, 72)}…` : cleaned;
    }
    if (contentType === 'avatar') return `Avatar Upload #${id}`;
    if (contentType === 'nickname') return `Nickname #${id}`;
    return `Item #${id}`;
  }

  const DEFAULT_TAXONOMY = [
    'Brand Safe',
    'Gaming',
    'Community Event',
    'Promotional',
    'Share Link',
    'User Discussion',
    'Sensitive Topic',
    'Low Effort',
    'Spam / Unrelated',
  ];

  const EXACT_CONTENT_TYPE_MAP = {
    dynamic_video: 'dynamic_video',
    'dynamic-video': 'dynamic_video',
    dynamic_image: 'dynamic_image',
    'dynamic-image': 'dynamic_image',
    dynamic_text: 'dynamic_text',
    'dynamic-text': 'dynamic_text',
    comment_image: 'comment_image',
    'comment-image': 'comment_image',
    comment_text: 'comment_text',
    'comment-text': 'comment_text',
    avatar: 'avatar',
    nickname: 'nickname',
    profile: 'profile',
    game_review: 'game_review',
    'game-review': 'game_review',
  };

  function inferQueueType(rawContentType, mediaUrls, mediaCount) {
    const raw = cleanNull(rawContentType);
    if (raw) {
      const normalized = raw.toLowerCase().replace(/\s+/g, '_');
      if (EXACT_CONTENT_TYPE_MAP[normalized]) {
        return EXACT_CONTENT_TYPE_MAP[normalized];
      }
      if (/comment.*image|image.*comment/i.test(raw)) return 'comment_image';
      if (/comment.*text|text.*comment/i.test(raw)) return 'comment_text';
      if (/video|reel|clip/i.test(raw)) return 'dynamic_video';
      if (/image|photo|pic/i.test(raw)) return 'dynamic_image';
      if (/avatar|pfp/i.test(raw)) return 'avatar';
      if (/nick|handle|username/i.test(raw)) return 'nickname';
      if (/profile|bio/i.test(raw)) return 'profile';
      if (/game.?review|review/i.test(raw)) return 'game_review';
      if (/text|post|feed/i.test(raw)) return 'dynamic_text';
      // Preserve unknown content_type cleanly as its own snake_case queue ID
      return normalized.replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '') || 'dynamic_text';
    }

    if (mediaUrls.some((u) => /\.(mp4|mov|webm|m3u8)(\?|$)/i.test(u))) {
      return 'dynamic_video';
    }
    if (mediaCount > 0 || mediaUrls.length > 0) {
      return 'dynamic_image';
    }
    return 'dynamic_text';
  }

  function normalizeRow(raw, index, targetQueue = 'auto') {
    const get = (...keys) => {
      for (const key of keys) {
        if (raw[key] !== undefined && raw[key] !== '') return raw[key];
        const lower = key.toLowerCase();
        const foundKey = Object.keys(raw).find((k) => k.toLowerCase() === lower);
        if (foundKey && raw[foundKey] !== '') return raw[foundKey];
      }
      return '';
    };

    const id = cleanNull(get('content_id', 'id')) || `ROW-${index + 1}`;
    const tenant = cleanNull(get('tenant'));
    const rawContentType = cleanNull(get('content_type', 'queue_type', 'queue', 'moderation_queue'));
    const rawTitle = cleanNull(get('title'));
    const content = cleanNull(get('content'));
    const mediaUrls = parseMediaUrls(get('media_urls', 'media_url'));
    const mediaCount = Math.max(mediaUrls.length, parseIntegerField(get('media_count'), 0));
    const postUrl = cleanNull(get('post_url'));
    const rawTags = cleanNull(get('tags'));
    const existingTags = rawTags
      ? rawTags
          .split(/[,;|]+/)
          .map((t) => t.trim())
          .filter((t) => t && t.toUpperCase() !== 'NULL')
      : [];

    const hashtags = extractHashtags(content);
    const contentLevelRaw = cleanNull(get('content_level'));
    const contentLevel = contentLevelRaw !== '' ? parseIntegerField(contentLevelRaw, 0) : null;
    const creatorType = cleanNull(get('creator_type')) || 'UGC';
    const createdBy = cleanNull(get('created_by')) || 'unknown';
    const createdTime = cleanNull(get('created_time'));
    const auditor = cleanNull(get('auditor', 'content_level_auditor'));
    const auditTime = cleanNull(get('audit_time', 'content_level_audit_time'));
    const auditStatus = cleanNull(get('audit_status')).toLowerCase();
    const auditorSelectedTag = cleanNull(get('auditor_selected_tag'));
    const auditRemark = cleanNull(get('audit_remark', 'remarks'));
    const latency = cleanNull(get('latency'));
    const handlingTime = cleanNull(get('handling_time'));
    const qaAuditFlag = cleanNull(get('qa_audit_flag'));
    const configId = cleanNull(get('configuration_id'));

    const queueType =
      targetQueue && targetQueue !== 'auto'
        ? targetQueue
        : inferQueueType(rawContentType, mediaUrls, mediaCount);

    const suggestedTags = Array.from(
      new Set([
        ...existingTags,
        ...(auditorSelectedTag && auditorSelectedTag.toLowerCase() !== 'no violation' ? [auditorSelectedTag] : []),
        ...hashtags.map((h) => `#${h}`),
        ...DEFAULT_TAXONOMY,
      ])
    );

    return {
      id,
      tenant,
      contentType: rawContentType || queueType,
      queueType,
      rawTitle,
      title: buildDisplayTitle(rawTitle, content, queueType, id),
      excerpt: content,
      format: creatorType,
      creatorType,
      createdBy,
      createdTime,
      mediaCount,
      mediaUrls,
      postUrl: /^https?:\/\//i.test(postUrl) ? postUrl : '',
      configurationId: configId,
      contentLevel: contentLevel !== null ? contentLevel : 0,
      hasContentLevel: contentLevel !== null,
      auditor,
      auditTime,
      auditStatus,
      auditorSelectedTag,
      remarks: auditRemark,
      latency,
      handlingTime,
      qaAuditFlag,
      sourceTags: existingTags,
      suggestedTags,
      selectedTags: [...existingTags],
      isTagged: false,
      raw,
    };
  }

  function detectDatasetSchema(headers) {
    const lower = new Set(headers.map((h) => h.toLowerCase()));
    if (lower.has('content_type') || lower.has('content_id') || lower.has('audit_status')) {
      return 'moderation';
    }
    return 'content-tagging';
  }

  async function parseUploadedFile(file, options = {}) {
    const name = file.name || 'upload';
    const lower = name.toLowerCase();
    const targetQueue = options.targetQueue || 'auto';

    let parsed;
    if (lower.endsWith('.xlsx')) {
      const buf = await file.arrayBuffer();
      parsed = await parseXlsx(buf);
    } else if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
      const text = await file.text();
      parsed = parseCsvText(text);
    } else {
      throw new Error('Unsupported file format. Please upload an .xlsx or .csv file.');
    }

    const items = parsed.rows.map((row, idx) => normalizeRow(row, idx, targetQueue));
    const detectedSchema = detectDatasetSchema(parsed.headers);
    return {
      fileName: name,
      headers: parsed.headers,
      detectedSchema,
      items,
    };
  }

  window.VeritasImporter = {
    parseUploadedFile,
    inferQueueType,
    detectDatasetSchema,
    toCsv,
  };
})();
