/**
 * Veritas — Content Moderation & Tagging Studio
 * Interactive Workspace State, Navigation, File Upload & Live Stats
 */

(() => {
  'use strict';

  const TAB_LABELS = {
    dashboard: 'Dashboard',
    moderation: 'Moderation',
    'content-tagging': 'Content Tagging',
    'quality-assurance': 'Quality Assurance',
  };

  const DAILY_GOAL = 300;
  const TAG_PAGE_SIZE = 25;

  const state = {
    activeTab: 'dashboard',
    timeframe: 'today',
    sessionModeratedDelta: 0,
    sessionTaggedDelta: 0,
    modFilter: 'all',
    selectedModId: 'MOD-4821',
    tagFilter: 'untagged',
    tagSearch: '',
    tagPage: 1,
    selectedTagId: 'TAG-9104',
    uploadedDataset: null, // { fileName, totalRows, headers }
    pendingUpload: null,   // { fileName, headers, items }

    statsByRange: {
      today: {
        moderated: 148,
        modDelta: '+12.4%',
        modFoot: 'vs. 132 previous shift',
        tagged: 94,
        tagDelta: '+8.1%',
        tagFoot: '3.8 avg tags per asset',
        qa: '98.4%',
        qaDelta: '+0.6%',
        qaFoot: 'Based on 32 audited samples',
        aht: '42s',
        ahtDelta: '-4s',
        ahtFoot: 'Target threshold ≤ 50s',
        chartSubtitle: 'Hourly review volume across your current shift',
        series: [
          { label: '09:00', mod: 18, tag: 11 },
          { label: '10:00', mod: 24, tag: 15 },
          { label: '11:00', mod: 21, tag: 14 },
          { label: '12:00', mod: 14, tag: 9 },
          { label: '13:00', mod: 26, tag: 17 },
          { label: '14:00', mod: 23, tag: 15 },
          { label: '15:00', mod: 22, tag: 13 },
        ],
        modMix: [
          { name: 'Approved (Policy Safe)', pct: 64, color: 'var(--status-success)' },
          { name: 'Removed (Violation)', pct: 21, color: 'var(--status-danger)' },
          { name: 'Escalated to Policy Lead', pct: 15, color: 'var(--status-warning)' },
        ],
        tagMix: [
          { name: 'Brand Suitability', pct: 41, color: 'var(--accent-primary)' },
          { name: 'Safety & Sensitive Topics', pct: 33, color: 'var(--accent-info)' },
          { name: 'Regional & Age Rating', pct: 26, color: 'hsl(216, 18%, 52%)' },
        ],
      },
      '7d': {
        moderated: 1042,
        modDelta: '+9.2%',
        modFoot: 'vs. 954 prior 7 days',
        tagged: 688,
        tagDelta: '+11.5%',
        tagFoot: '4.1 avg tags per asset',
        qa: '98.1%',
        qaDelta: '+0.4%',
        qaFoot: 'Based on 184 audited samples',
        aht: '44s',
        ahtDelta: '-2s',
        ahtFoot: 'Target threshold ≤ 50s',
        chartSubtitle: 'Daily moderation and content tagging volume over the last 7 days',
        series: [
          { label: 'Mon', mod: 152, tag: 96 },
          { label: 'Tue', mod: 164, tag: 108 },
          { label: 'Wed', mod: 145, tag: 92 },
          { label: 'Thu', mod: 158, tag: 104 },
          { label: 'Fri', mod: 171, tag: 112 },
          { label: 'Sat', mod: 104, tag: 82 },
          { label: 'Sun', mod: 148, tag: 94 },
        ],
        modMix: [
          { name: 'Approved (Policy Safe)', pct: 66, color: 'var(--status-success)' },
          { name: 'Removed (Violation)', pct: 20, color: 'var(--status-danger)' },
          { name: 'Escalated to Policy Lead', pct: 14, color: 'var(--status-warning)' },
        ],
        tagMix: [
          { name: 'Brand Suitability', pct: 39, color: 'var(--accent-primary)' },
          { name: 'Safety & Sensitive Topics', pct: 36, color: 'var(--accent-info)' },
          { name: 'Regional & Age Rating', pct: 25, color: 'hsl(216, 18%, 52%)' },
        ],
      },
      '30d': {
        moderated: 4218,
        modDelta: '+14.7%',
        modFoot: 'vs. 3,677 prior 30 days',
        tagged: 2890,
        tagDelta: '+16.3%',
        tagFoot: '4.0 avg tags per asset',
        qa: '97.9%',
        qaDelta: '+0.8%',
        qaFoot: 'Based on 740 audited samples',
        aht: '45s',
        ahtDelta: '-5s',
        ahtFoot: 'Target threshold ≤ 50s',
        chartSubtitle: 'Weekly throughput across the past 30 days',
        series: [
          { label: 'Wk 1', mod: 980, tag: 660 },
          { label: 'Wk 2', mod: 1065, tag: 724 },
          { label: 'Wk 3', mod: 1131, tag: 818 },
          { label: 'Wk 4', mod: 1042, tag: 688 },
        ],
        modMix: [
          { name: 'Approved (Policy Safe)', pct: 65, color: 'var(--status-success)' },
          { name: 'Removed (Violation)', pct: 22, color: 'var(--status-danger)' },
          { name: 'Escalated to Policy Lead', pct: 13, color: 'var(--status-warning)' },
        ],
        tagMix: [
          { name: 'Brand Suitability', pct: 43, color: 'var(--accent-primary)' },
          { name: 'Safety & Sensitive Topics', pct: 32, color: 'var(--accent-info)' },
          { name: 'Regional & Age Rating', pct: 25, color: 'hsl(216, 18%, 52%)' },
        ],
      },
    },

    recentActivity: [
      {
        id: 'MOD-4820',
        summary: 'Community thread on supplement dosage claims',
        workflow: 'Moderation',
        result: 'Removed',
        resultTone: 'danger',
        time: '4m ago',
      },
      {
        id: 'TAG-9103',
        summary: 'Short-form documentary: Urban Grid Resilience',
        workflow: 'Tagging',
        result: '4 tags applied',
        resultTone: 'info',
        time: '9m ago',
      },
      {
        id: 'MOD-4819',
        summary: 'Marketplace electronics listing — warranty wording',
        workflow: 'Moderation',
        result: 'Approved',
        resultTone: 'success',
        time: '15m ago',
      },
      {
        id: 'TAG-9102',
        summary: 'Podcast clip: Emerging Fintech Regulation',
        workflow: 'Tagging',
        result: '3 tags applied',
        resultTone: 'info',
        time: '23m ago',
      },
      {
        id: 'MOD-4818',
        summary: 'User reply flagged for coordinated spam link',
        workflow: 'Moderation',
        result: 'Escalated',
        resultTone: 'warning',
        time: '31m ago',
      },
    ],

    moderationQueue: [
      {
        id: 'MOD-4821',
        title: 'Sponsored giveaway post linking to external form',
        severity: 'high',
        policy: 'Deceptive Financial / Phishing',
        source: 'Community Feed',
        confidence: '92% model flag',
        sla: '06m left',
        excerpt:
          '“Limited 2-hour verification drop! Enter your account recovery code on our partner portal to claim early creator payout credits before midnight.”',
      },
      {
        id: 'MOD-4822',
        title: 'Product review containing heated personal remarks',
        severity: 'medium',
        policy: 'Harassment & Civility',
        source: 'Marketplace Reviews',
        confidence: '78% model flag',
        sla: '14m left',
        excerpt:
          '“This seller clearly has no idea how shipping works and shouldn’t be allowed near a business. Complete waste of time — avoid their storefront.”',
      },
      {
        id: 'MOD-4823',
        title: 'Medical home-remedy guide in lifestyle group',
        severity: 'high',
        policy: 'Health Misinformation',
        source: 'Public Groups',
        confidence: '86% model flag',
        sla: '11m left',
        excerpt:
          '“Skip prescription antibiotics altogether — mixing these three kitchen oils clears acute bacterial infections within 48 hours guaranteed.”',
      },
      {
        id: 'MOD-4824',
        title: 'Automated repost of regional weather advisory',
        severity: 'low',
        policy: 'Duplicate / Spam Signals',
        source: 'Local News Hub',
        confidence: '61% model flag',
        sla: '29m left',
        excerpt:
          '“Advisory update: Coastal winds expected to reach 55 km/h through Tuesday morning. Commuters advised to monitor transit alerts.”',
      },
    ],

    taggingQueue: [
      {
        id: 'TAG-9104',
        rawTitle: 'Explainer: How Carbon Capture Facilities Scale',
        title: 'Explainer: How Carbon Capture Facilities Scale',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'editorial_desk',
        createdTime: '2026-12-20 14:15:00',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'michelle.t@',
        auditTime: '2026-12-20 14:22:00',
        remarks: 'Labelled - Moderator',
        excerpt:
          'Studio-produced explainer walking through direct air capture plants, industrial storage costs, and 2030 policy incentives across Europe and North America.',
        sourceTags: [],
        suggestedTags: ['Climate Tech', 'Educational', 'Brand Safe', 'Energy Policy', 'All Ages'],
        selectedTags: ['Climate Tech', 'Educational', 'Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9105',
        rawTitle: 'Editorial: Navigating Youth Screen-Time Guidelines',
        title: 'Editorial: Navigating Youth Screen-Time Guidelines',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'wellbeing_team',
        createdTime: '2026-12-20 15:02:11',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'alwin.b@',
        auditTime: '2026-12-20 15:09:40',
        remarks: 'Labelled - Moderator',
        excerpt:
          'Long-form journalism reviewing pediatric studies on adolescent social media usage, parental controls, and school device policies.',
        sourceTags: [],
        suggestedTags: ['Parenting', 'Digital Wellbeing', 'Sensitive Topic', 'News & Editorial', 'Brand Safe'],
        selectedTags: ['Digital Wellbeing', 'News & Editorial'],
        isTagged: false,
      },
      {
        id: 'TAG-9106',
        rawTitle: 'Community Holiday Event Check-In',
        title: 'Community Holiday Event Check-In',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'community_user04',
        createdTime: '2026-12-20 18:40:09',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'katrine.b@',
        auditTime: '2026-12-20 18:45:00',
        remarks: 'Labelled - System',
        excerpt:
          '{hashtag:12GamesOfChristmas_4899916394579519666} Excited to join tonight’s community challenge with everyone!',
        sourceTags: ['share_link'],
        suggestedTags: ['share_link', '#12GamesOfChristmas', 'Community Event', 'Gaming', 'Brand Safe'],
        selectedTags: ['share_link', 'Community Event'],
        isTagged: false,
      },
    ],

    qaAudits: [
      {
        id: 'QA-319',
        workflow: 'Moderation',
        yourDecision: 'Approved (Safe)',
        qaVerdict: 'Escalated — Borderline Claim',
        status: 'Calibration',
        acknowledged: false,
        note: 'Borderline health efficacy claim should be escalated to Policy Tier 2 when accompanied by an affiliate checkout link.',
      },
      {
        id: 'QA-318',
        workflow: 'Content Tagging',
        yourDecision: 'Finance, Brand Safe, Educational',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Clean taxonomy coverage including regional suitability.',
      },
      {
        id: 'QA-317',
        workflow: 'Moderation',
        yourDecision: 'Removed (Phishing)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Correctly identified credential-harvesting redirect.',
      },
      {
        id: 'QA-316',
        workflow: 'Content Tagging',
        yourDecision: 'Gaming, Teen 13+, Live Stream',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Accurate age-rating tag applied.',
      },
    ],
  };

  /* ========================================================================
     Utilities
     ======================================================================== */

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatPostContent(rawText) {
    const escaped = escapeHtml(rawText || '(No text content)');
    return escaped
      .replace(/\{hashtag:([^_}\s]+)(?:_\d+)?\}/g, '<span class="content-hashtag">#$1</span>')
      .replace(
        /#&amp;(https?:\/\/[^#\s]+)#&amp;/g,
        '<a class="content-share-link" href="$1" target="_blank" rel="noopener noreferrer">Shared Link &#8599;</a>'
      )
      .replace(/\n/g, '<br />');
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 2800);
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning, Jordan';
    if (hour < 18) return 'Good afternoon, Jordan';
    return 'Good evening, Jordan';
  }

  function getFormattedDate() {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());
  }

  /* ========================================================================
     Navigation & Mobile Sidebar
     ======================================================================== */

  function switchTab(tabId) {
    if (!TAB_LABELS[tabId]) return;
    state.activeTab = tabId;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isTarget = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', String(isTarget));
    });

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${tabId}`);
    });

    const breadcrumb = document.getElementById('topbar-section-name');
    if (breadcrumb) breadcrumb.textContent = TAB_LABELS[tabId];

    const timeframeControl = document.getElementById('timeframe-control');
    if (timeframeControl) {
      timeframeControl.style.display = tabId === 'dashboard' ? 'inline-flex' : 'none';
    }

    closeMobileSidebar();
  }

  function openMobileSidebar() {
    document.getElementById('app-sidebar')?.classList.add('is-open');
    document.getElementById('sidebar-backdrop')?.classList.add('is-open');
    document.getElementById('menu-toggle-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    document.getElementById('app-sidebar')?.classList.remove('is-open');
    document.getElementById('sidebar-backdrop')?.classList.remove('is-open');
    document.getElementById('menu-toggle-btn')?.setAttribute('aria-expanded', 'false');
  }

  /* ========================================================================
     Dashboard Rendering
     ======================================================================== */

  function renderBadgesAndQuota() {
    const modCount = state.moderationQueue.length;
    const untaggedCount = state.taggingQueue.filter((i) => !i.isTagged).length;
    const qaOpen = state.qaAudits.filter((a) => !a.acknowledged).length;

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(text);
    };

    setEl('badge-moderation', modCount.toLocaleString());
    setEl('badge-tagging', untaggedCount.toLocaleString());
    setEl('badge-qa', qaOpen.toLocaleString());

    setEl('dashboard-mod-pending', modCount.toLocaleString());
    setEl('dashboard-tag-pending', untaggedCount.toLocaleString());
    setEl('dashboard-qa-pending', qaOpen.toLocaleString());

    const todayTotal =
      state.statsByRange.today.moderated +
      state.sessionModeratedDelta +
      state.statsByRange.today.tagged +
      state.sessionTaggedDelta;

    const pct = Math.min(100, Math.round((todayTotal / DAILY_GOAL) * 100));
    const remaining = Math.max(0, DAILY_GOAL - todayTotal);

    setEl('sidebar-quota-value', `${todayTotal} / ${DAILY_GOAL}`);
    const fill = document.getElementById('sidebar-quota-fill');
    if (fill) fill.style.width = `${pct}%`;

    const meta = document.getElementById('sidebar-quota-meta');
    if (meta) {
      meta.textContent =
        remaining > 0 ? `${remaining} items remaining today` : 'Daily target reached — great pace!';
    }
  }

  function renderDashboard() {
    const data = state.statsByRange[state.timeframe];
    const modVal = data.moderated + state.sessionModeratedDelta;
    const tagVal = data.tagged + state.sessionTaggedDelta;
    const todayCombined =
      state.statsByRange.today.moderated +
      state.sessionModeratedDelta +
      state.statsByRange.today.tagged +
      state.sessionTaggedDelta;

    const heading = document.getElementById('welcome-heading');
    if (heading) heading.textContent = getGreeting();

    const dateEl = document.getElementById('welcome-date');
    if (dateEl) dateEl.textContent = getFormattedDate();

    const summaryEl = document.getElementById('welcome-summary');
    if (summaryEl) {
      summaryEl.textContent = `You have completed ${todayCombined} items today across moderation (${
        state.statsByRange.today.moderated + state.sessionModeratedDelta
      }) and content tagging (${
        state.statsByRange.today.tagged + state.sessionTaggedDelta
      }) while maintaining a ${state.statsByRange.today.qa} QA agreement score.`;
    }

    document.getElementById('kpi-mod-value').textContent = modVal.toLocaleString();
    document.getElementById('kpi-mod-delta').textContent = data.modDelta;
    document.getElementById('kpi-mod-foot').textContent = data.modFoot;

    document.getElementById('kpi-tag-value').textContent = tagVal.toLocaleString();
    document.getElementById('kpi-tag-delta').textContent = data.tagDelta;
    document.getElementById('kpi-tag-foot').textContent = data.tagFoot;

    document.getElementById('kpi-qa-value').textContent = data.qa;
    document.getElementById('kpi-qa-delta').textContent = data.qaDelta;
    document.getElementById('kpi-qa-foot').textContent = data.qaFoot;

    document.getElementById('kpi-aht-value').textContent = data.aht;
    document.getElementById('kpi-aht-delta').textContent = data.ahtDelta;
    document.getElementById('kpi-aht-foot').textContent = data.ahtFoot;

    document.getElementById('chart-subtitle').textContent = data.chartSubtitle;

    renderOutputChart(data.series);
    renderBreakdown('moderation-breakdown', data.modMix);
    renderBreakdown('tagging-breakdown', data.tagMix);
    renderRecentActivity();
    renderBadgesAndQuota();
  }

  function renderOutputChart(series) {
    const barsEl = document.getElementById('output-chart-bars');
    const labelsEl = document.getElementById('output-chart-labels');
    if (!barsEl || !labelsEl) return;

    const adjustedSeries = series.map((pt, idx) => {
      if (idx === series.length - 1) {
        return {
          ...pt,
          mod: pt.mod + state.sessionModeratedDelta,
          tag: pt.tag + state.sessionTaggedDelta,
        };
      }
      return pt;
    });

    const maxVal = Math.max(1, ...adjustedSeries.flatMap((d) => [d.mod, d.tag]));

    barsEl.innerHTML = adjustedSeries
      .map((pt) => {
        const modHeight = Math.max(6, Math.round((pt.mod / maxVal) * 100));
        const tagHeight = Math.max(6, Math.round((pt.tag / maxVal) * 100));
        return `
          <div class="bar-group" tabindex="0" aria-label="${escapeHtml(pt.label)}: ${pt.mod} moderated, ${pt.tag} tagged">
            <div class="bar-tooltip mono">${escapeHtml(pt.label)} · Mod ${pt.mod} / Tag ${pt.tag}</div>
            <div class="bar-pair">
              <div class="bar bar-mod" style="height: ${modHeight}%"></div>
              <div class="bar bar-tag" style="height: ${tagHeight}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    labelsEl.innerHTML = adjustedSeries.map((pt) => `<span>${escapeHtml(pt.label)}</span>`).join('');
  }

  function renderBreakdown(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items
      .map(
        (item) => `
        <div class="breakdown-row">
          <div class="breakdown-head">
            <span class="breakdown-name">${escapeHtml(item.name)}</span>
            <span class="breakdown-val">${item.pct}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${item.pct}%; background-color: ${item.color};"></div>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderRecentActivity() {
    const tbody = document.getElementById('recent-activity-body');
    if (!tbody) return;
    tbody.innerHTML = state.recentActivity
      .slice(0, 6)
      .map(
        (row) => `
        <tr>
          <td class="mono">${escapeHtml(row.id)}</td>
          <td>${escapeHtml(row.summary)}</td>
          <td><span class="pill pill-neutral">${escapeHtml(row.workflow)}</span></td>
          <td><span class="pill pill-${escapeHtml(row.resultTone)}">${escapeHtml(row.result)}</span></td>
          <td class="mono" style="color: var(--ink-muted);">${escapeHtml(row.time)}</td>
        </tr>
      `
      )
      .join('');
  }

  /* ========================================================================
     Moderation Tab
     ======================================================================== */

  function getFilteredModeration() {
    if (state.modFilter === 'all') return state.moderationQueue;
    return state.moderationQueue.filter((item) => item.severity === state.modFilter);
  }

  function renderModeration() {
    const listEl = document.getElementById('mod-queue-list');
    const inspectorEl = document.getElementById('mod-inspector');
    if (!listEl || !inspectorEl) return;

    const items = getFilteredModeration();
    if (!items.some((i) => i.id === state.selectedModId)) {
      state.selectedModId = items[0]?.id || null;
    }

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="card empty-state">
          <h3>Queue clear</h3>
          <p>No pending moderation items match this filter.</p>
        </div>
      `;
      inspectorEl.innerHTML = `
        <div class="empty-state">
          <h3>All caught up</h3>
          <p>Switch filters or move to Content Tagging to continue your shift.</p>
        </div>
      `;
      return;
    }

    const sevTone = { high: 'danger', medium: 'warning', low: 'neutral' };

    listEl.innerHTML = items
      .map(
        (item) => `
        <button class="queue-item ${item.id === state.selectedModId ? 'is-selected' : ''}" data-mod-id="${escapeHtml(item.id)}" type="button">
          <div class="queue-item-top">
            <span class="queue-item-id">${escapeHtml(item.id)}</span>
            <span class="pill pill-${sevTone[item.severity]}">${escapeHtml(item.severity.toUpperCase())}</span>
          </div>
          <div class="queue-item-title">${escapeHtml(item.title)}</div>
          <div class="queue-item-meta">
            <span>${escapeHtml(item.policy)}</span>
            <span class="mono">${escapeHtml(item.sla)}</span>
          </div>
        </button>
      `
      )
      .join('');

    const active = items.find((i) => i.id === state.selectedModId);
    if (!active) return;

    inspectorEl.innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="queue-item-id">${escapeHtml(active.id)} &middot; ${escapeHtml(active.source)}</span>
          <h3 style="margin: 4px 0 0; font-size: 16px;">${escapeHtml(active.title)}</h3>
        </div>
        <span class="pill pill-${sevTone[active.severity]}">${escapeHtml(active.severity.toUpperCase())} SEVERITY</span>
      </div>
      <div class="inspector-body">
        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-box-label">Policy Signal</div>
            <div class="meta-box-val">${escapeHtml(active.policy)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-box-label">Classifier</div>
            <div class="meta-box-val mono">${escapeHtml(active.confidence)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-box-label">SLA Timer</div>
            <div class="meta-box-val mono">${escapeHtml(active.sla)}</div>
          </div>
        </div>
        <div>
          <div class="meta-box-label" style="margin-bottom: 6px;">Flagged Content Excerpt</div>
          <div class="content-excerpt">${escapeHtml(active.excerpt)}</div>
        </div>
      </div>
      <div class="inspector-actions">
        <span style="font-size: 12px; color: var(--ink-muted);">Select an adjudication to log and advance</span>
        <div class="action-group">
          <button class="btn btn-success btn-sm" data-mod-action="Approved" data-tone="success" type="button">Approve</button>
          <button class="btn btn-warning btn-sm" data-mod-action="Escalated" data-tone="warning" type="button">Escalate</button>
          <button class="btn btn-danger btn-sm" data-mod-action="Removed" data-tone="danger" type="button">Remove</button>
        </div>
      </div>
    `;
  }

  function handleModerationDecision(actionLabel, tone) {
    const idx = state.moderationQueue.findIndex((i) => i.id === state.selectedModId);
    if (idx === -1) return;
    const [resolved] = state.moderationQueue.splice(idx, 1);

    state.sessionModeratedDelta += 1;
    state.recentActivity.unshift({
      id: resolved.id,
      summary: resolved.title,
      workflow: 'Moderation',
      result: actionLabel,
      resultTone: tone,
      time: 'Just now',
    });

    showToast(`${resolved.id} marked as ${actionLabel}`);
    renderModeration();
    renderDashboard();
  }

  /* ========================================================================
     Content Tagging Tab (Searchable, Paginated, Upload-Ready)
     ======================================================================== */

  function getFilteredTagging() {
    const q = state.tagSearch.trim().toLowerCase();
    return state.taggingQueue.filter((item) => {
      if (state.tagFilter === 'untagged' && item.isTagged) return false;
      if (state.tagFilter === 'tagged' && !item.isTagged) return false;
      if (state.tagFilter === 'UGC' && item.creatorType !== 'UGC') return false;
      if (state.tagFilter === 'Content Writer' && item.creatorType !== 'Content Writer') return false;
      if (state.tagFilter === 'has-media' && item.mediaCount <= 0) return false;

      if (q) {
        const hay = `${item.id} ${item.title} ${item.excerpt} ${item.createdBy} ${item.remarks} ${item.selectedTags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderDatasetBanner() {
    const banner = document.getElementById('upload-dataset-banner');
    if (!banner) return;
    if (!state.uploadedDataset) {
      banner.hidden = true;
      return;
    }

    const total = state.taggingQueue.length;
    const tagged = state.taggingQueue.filter((i) => i.isTagged).length;
    const ugcCount = state.taggingQueue.filter((i) => i.creatorType === 'UGC').length;
    const mediaItems = state.taggingQueue.filter((i) => i.mediaCount > 0).length;

    banner.hidden = false;
    document.getElementById('dataset-file-name').textContent = state.uploadedDataset.fileName;
    document.getElementById('dataset-summary-text').textContent =
      `${total.toLocaleString()} items · ${ugcCount.toLocaleString()} UGC · ${mediaItems.toLocaleString()} with media`;
    document.getElementById('dataset-progress-label').textContent = `${tagged.toLocaleString()} / ${total.toLocaleString()} tagged`;
  }

  function renderTagging() {
    const listEl = document.getElementById('tag-queue-list');
    const inspectorEl = document.getElementById('tag-inspector');
    const paginationEl = document.getElementById('tag-pagination');
    if (!listEl || !inspectorEl) return;

    renderDatasetBanner();

    const filtered = getFilteredTagging();
    const totalPages = Math.max(1, Math.ceil(filtered.length / TAG_PAGE_SIZE));
    if (state.tagPage > totalPages) state.tagPage = totalPages;
    if (state.tagPage < 1) state.tagPage = 1;

    const startIdx = (state.tagPage - 1) * TAG_PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + TAG_PAGE_SIZE);

    if (!filtered.some((i) => i.id === state.selectedTagId)) {
      state.selectedTagId = pageItems[0]?.id || null;
    }

    if (paginationEl) {
      if (filtered.length > TAG_PAGE_SIZE) {
        paginationEl.hidden = false;
        const endNum = Math.min(filtered.length, startIdx + TAG_PAGE_SIZE);
        document.getElementById('tag-page-info').textContent =
          `${(startIdx + 1).toLocaleString()}–${endNum.toLocaleString()} of ${filtered.length.toLocaleString()}`;
        document.getElementById('tag-prev-page').disabled = state.tagPage <= 1;
        document.getElementById('tag-next-page').disabled = state.tagPage >= totalPages;
      } else {
        paginationEl.hidden = true;
      }
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="card empty-state">
          <h3>No matching items</h3>
          <p>Try switching filters, clearing search, or uploading a new spreadsheet batch.</p>
        </div>
      `;
      inspectorEl.innerHTML = `
        <div class="empty-state">
          <h3>Nothing selected</h3>
          <p>Upload an .xlsx or .csv dataset or select another filter to inspect items.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = pageItems
      .map((item) => {
        const badgeClass = item.isTagged
          ? 'pill-success'
          : item.creatorType === 'Content Writer'
            ? 'pill-info'
            : 'pill-neutral';
        const badgeText = item.isTagged ? 'Tagged' : item.creatorType;
        const mediaText = item.mediaCount > 0 ? ` · ${item.mediaCount} media` : '';
        return `
        <button class="queue-item ${item.id === state.selectedTagId ? 'is-selected' : ''}" data-tag-id="${escapeHtml(item.id)}" type="button">
          <div class="queue-item-top">
            <span class="queue-item-id">${escapeHtml(item.id)}</span>
            <span class="pill ${badgeClass}">${escapeHtml(badgeText)}</span>
          </div>
          <div class="queue-item-title">${escapeHtml(item.title)}</div>
          <div class="queue-item-meta">
            <span>${item.selectedTags.length} tags · L${item.contentLevel}${mediaText}</span>
            <span class="mono">${escapeHtml(item.createdBy)}</span>
          </div>
        </button>
      `;
      })
      .join('');

    const active = filtered.find((i) => i.id === state.selectedTagId) || pageItems[0];
    if (!active) return;

    const allTags = Array.from(new Set([...active.suggestedTags, ...active.selectedTags]));

    const mediaHtml =
      active.mediaUrls.length > 0
        ? `
        <div>
          <div class="meta-box-label" style="margin-bottom: 8px;">Attached Media (${active.mediaCount})</div>
          <div class="media-strip">
            ${active.mediaUrls
              .map(
                (url, i) => `
              <a class="media-thumb" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(url)}">
                <img src="${escapeHtml(url)}" alt="Attachment ${i + 1}" loading="lazy" onerror="this.style.display='none'" />
                <span class="media-thumb-caption">Media ${i + 1} &#8599;</span>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      `
        : '';

    const postLinkHtml = active.postUrl
      ? `<a class="post-link-btn" href="${escapeHtml(active.postUrl)}" target="_blank" rel="noopener noreferrer">Open Original Post &#8599;</a>`
      : '';

    inspectorEl.innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="queue-item-id">${escapeHtml(active.id)} &middot; ${escapeHtml(active.creatorType)}${active.createdTime ? ` &middot; ${escapeHtml(active.createdTime)}` : ''}</span>
          <h3 style="margin: 4px 0 0; font-size: 16px;">${escapeHtml(active.title)}</h3>
        </div>
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          ${postLinkHtml}
          <span class="pill ${active.isTagged ? 'pill-success' : 'pill-info'}">${active.isTagged ? 'Tagged' : `${active.selectedTags.length} Tags Active`}</span>
        </div>
      </div>
      <div class="inspector-body">
        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-box-label">Created By</div>
            <div class="meta-box-val mono">${escapeHtml(active.createdBy || '—')}</div>
          </div>
          <div class="meta-box">
            <div class="meta-box-label">Prior Remarks</div>
            <div class="meta-box-val">${escapeHtml(active.remarks || 'Unlabelled')}</div>
          </div>
          <div class="meta-box">
            <div class="meta-box-label">Auditor</div>
            <div class="meta-box-val mono">${escapeHtml(active.auditor || '—')}</div>
          </div>
        </div>

        <div>
          <div class="meta-box-label" style="margin-bottom: 6px;">Post Content</div>
          <div class="content-excerpt">${formatPostContent(active.excerpt)}</div>
        </div>

        ${mediaHtml}

        <div>
          <div class="meta-box-label" style="margin-bottom: 8px;">Content Level</div>
          <div class="level-selector" role="group" aria-label="Content Level">
            ${[0, 1, 2, 3, 4, 5]
              .map(
                (lvl) =>
                  `<button class="level-btn ${active.contentLevel === lvl ? 'is-active' : ''}" data-set-level="${lvl}" type="button">Level ${lvl}</button>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <div class="meta-box-label" style="margin-bottom: 8px;">Taxonomy Labels (Click to toggle)</div>
          <div class="tag-picker">
            ${allTags
              .map((tag) => {
                const selected = active.selectedTags.includes(tag);
                return `<button class="tag-chip ${selected ? 'is-selected' : ''}" data-toggle-tag="${escapeHtml(tag)}" type="button">${selected ? '✓ ' : '+ '}${escapeHtml(tag)}</button>`;
              })
              .join('')}
          </div>
        </div>

        <div>
          <label class="meta-box-label" for="custom-tag-input" style="display: block; margin-bottom: 6px;">Add Custom Taxonomy Tag</label>
          <div class="custom-tag-row">
            <input id="custom-tag-input" class="text-input" type="text" placeholder="e.g. Regional Compliance, Promo Share" maxlength="40" />
            <button id="add-custom-tag-btn" class="btn btn-secondary btn-sm" type="button">Add Tag</button>
          </div>
        </div>
      </div>
      <div class="inspector-actions">
        <span style="font-size: 12px; color: var(--ink-muted);">Minimum 1 taxonomy label required to save</span>
        <button id="submit-tags-btn" class="btn btn-primary btn-sm" type="button">${active.isTagged ? 'Update Tags' : 'Save Tags & Next'}</button>
      </div>
    `;
  }

  function toggleTagOnActiveItem(tagName) {
    const active = state.taggingQueue.find((i) => i.id === state.selectedTagId);
    if (!active) return;
    if (active.selectedTags.includes(tagName)) {
      active.selectedTags = active.selectedTags.filter((t) => t !== tagName);
    } else {
      active.selectedTags.push(tagName);
    }
    renderTagging();
  }

  function setLevelOnActiveItem(level) {
    const active = state.taggingQueue.find((i) => i.id === state.selectedTagId);
    if (!active) return;
    active.contentLevel = level;
    renderTagging();
  }

  function addCustomTag() {
    const input = document.getElementById('custom-tag-input');
    const active = state.taggingQueue.find((i) => i.id === state.selectedTagId);
    if (!input || !active) return;
    const val = input.value.trim();
    if (!val) return;
    if (!active.selectedTags.includes(val)) {
      active.selectedTags.push(val);
    }
    if (!active.suggestedTags.includes(val)) {
      active.suggestedTags.push(val);
    }
    renderTagging();
  }

  function submitActiveTaggingItem() {
    const item = state.taggingQueue.find((i) => i.id === state.selectedTagId);
    if (!item) return;
    if (item.selectedTags.length === 0) {
      showToast('Select at least one tag before saving.');
      return;
    }

    const wasAlreadyTagged = item.isTagged;
    item.isTagged = true;
    item.remarks = 'Tagged - Analyst';

    if (!wasAlreadyTagged) {
      state.sessionTaggedDelta += 1;
      state.recentActivity.unshift({
        id: item.id,
        summary: item.title,
        workflow: 'Tagging',
        result: `${item.selectedTags.length} tags · L${item.contentLevel}`,
        resultTone: 'info',
        time: 'Just now',
      });
    }

    showToast(`Saved ${item.selectedTags.length} tags for ${item.id}`);

    // Advance selection to next untagged item in filtered view
    const nextFiltered = getFilteredTagging();
    if (nextFiltered.length > 0 && !nextFiltered.some((i) => i.id === state.selectedTagId)) {
      state.selectedTagId = nextFiltered[0].id;
    }

    renderTagging();
    renderDashboard();
  }

  function exportTaggingCsv() {
    if (state.taggingQueue.length === 0) {
      showToast('No items available to export.');
      return;
    }

    const headers = [
      'id',
      'title',
      'content',
      'media_count',
      'media_url',
      'post_url',
      'tags',
      'configuration_id',
      'content_level',
      'created_by',
      'creator_type',
      'created_time',
      'content_level_auditor',
      'content_level_audit_time',
      'remarks',
      'tagging_status',
    ];

    const rows = state.taggingQueue.map((item) => ({
      id: item.id,
      title: item.rawTitle || '',
      content: item.excerpt,
      media_count: item.mediaCount,
      media_url: item.mediaUrls.length > 0 ? item.mediaUrls.join(', ') : 'NULL',
      post_url: item.postUrl || '',
      tags: item.selectedTags.join(', '),
      configuration_id: item.configurationId || '0',
      content_level: item.contentLevel,
      created_by: item.createdBy || '',
      creator_type: item.creatorType || '',
      created_time: item.createdTime || '',
      content_level_auditor: item.auditor || '',
      content_level_audit_time: item.auditTime || '',
      remarks: item.remarks || '',
      tagging_status: item.isTagged ? 'Tagged' : 'Pending',
    }));

    const csvText = window.VeritasImporter.toCsv(headers, rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const baseName = state.uploadedDataset
      ? state.uploadedDataset.fileName.replace(/\.(xlsx|csv)$/i, '')
      : 'veritas_tagging_export';
    a.href = url;
    a.download = `${baseName}_tagged.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length.toLocaleString()} items to CSV`);
  }

  /* ========================================================================
     Upload Modal Workflow
     ======================================================================== */

  function openUploadModal() {
    const modal = document.getElementById('upload-modal');
    if (!modal) return;
    resetUploadModalState();
    modal.hidden = false;
  }

  function closeUploadModal() {
    const modal = document.getElementById('upload-modal');
    if (!modal) return;
    modal.hidden = true;
    resetUploadModalState();
  }

  function resetUploadModalState() {
    state.pendingUpload = null;
    const fileInput = document.getElementById('dataset-file-input');
    if (fileInput) fileInput.value = '';
    const errEl = document.getElementById('upload-error');
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    const prevEl = document.getElementById('upload-preview');
    if (prevEl) prevEl.hidden = true;
    const confirmBtn = document.getElementById('confirm-upload-btn');
    if (confirmBtn) confirmBtn.disabled = true;
  }

  async function handleFileSelection(file) {
    if (!file) return;
    const errEl = document.getElementById('upload-error');
    const prevEl = document.getElementById('upload-preview');
    const confirmBtn = document.getElementById('confirm-upload-btn');

    errEl.hidden = true;
    prevEl.hidden = true;
    confirmBtn.disabled = true;

    try {
      const result = await window.VeritasImporter.parseUploadedFile(file);
      if (result.items.length === 0) {
        throw new Error('The uploaded file contains no data rows.');
      }

      state.pendingUpload = result;
      const ugcCount = result.items.filter((i) => i.creatorType === 'UGC').length;
      const writerCount = result.items.filter((i) => i.creatorType === 'Content Writer').length;
      const mediaCount = result.items.filter((i) => i.mediaCount > 0).length;

      document.getElementById('preview-file-name').textContent = result.fileName;
      document.getElementById('preview-row-badge').textContent = `${result.items.length.toLocaleString()} rows`;
      document.getElementById('preview-file-stats').textContent =
        `${ugcCount.toLocaleString()} UGC · ${writerCount.toLocaleString()} Content Writer · ${mediaCount.toLocaleString()} with media`;

      const colsEl = document.getElementById('preview-columns');
      colsEl.innerHTML = result.headers
        .slice(0, 16)
        .map((h) => `<span class="preview-col-pill">${escapeHtml(h)}</span>`)
        .join('');

      prevEl.hidden = false;
      confirmBtn.disabled = false;
    } catch (err) {
      state.pendingUpload = null;
      errEl.textContent = err?.message || 'Unable to parse uploaded file.';
      errEl.hidden = false;
    }
  }

  function confirmDatasetImport() {
    if (!state.pendingUpload) return;
    const modeInput = document.querySelector('input[name="import-mode"]:checked');
    const mode = modeInput ? modeInput.value : 'replace';
    const { fileName, headers, items } = state.pendingUpload;

    if (mode === 'replace') {
      state.taggingQueue = items;
    } else {
      const existingIds = new Set(state.taggingQueue.map((i) => i.id));
      const fresh = items.filter((i) => !existingIds.has(i.id));
      state.taggingQueue = [...fresh, ...state.taggingQueue];
    }

    state.uploadedDataset = {
      fileName,
      totalRows: state.taggingQueue.length,
      headers,
    };

    state.tagFilter = 'untagged';
    state.tagSearch = '';
    state.tagPage = 1;
    state.selectedTagId = state.taggingQueue[0]?.id || null;

    const searchInput = document.getElementById('tag-search-input');
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('#tag-filters .filter-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filter === 'untagged');
    });

    closeUploadModal();
    switchTab('content-tagging');
    renderTagging();
    renderDashboard();
    showToast(`Imported ${items.length.toLocaleString()} items from ${fileName}`);
  }

  /* ========================================================================
     Quality Assurance Tab
     ======================================================================== */

  function renderQA() {
    const tbody = document.getElementById('qa-audit-body');
    if (!tbody) return;

    const openCount = state.qaAudits.filter((a) => !a.acknowledged).length;
    const openEl = document.getElementById('qa-open-count');
    const openBadge = document.getElementById('qa-open-count-badge');
    if (openEl) openEl.textContent = String(openCount);
    if (openBadge) {
      openBadge.textContent = openCount === 0 ? 'All reviewed' : `${openCount} open`;
      openBadge.className = `kpi-delta ${openCount === 0 ? 'is-up' : 'is-neutral'}`;
    }

    tbody.innerHTML = state.qaAudits
      .map((audit) => {
        const pillClass = audit.status === 'Match' ? 'pill-success' : 'pill-warning';
        const actionHtml = !audit.acknowledged
          ? `<div style="margin-top: 8px;"><button class="btn btn-secondary btn-sm" data-ack-qa="${escapeHtml(audit.id)}" type="button">Acknowledge Note</button></div>`
          : '';
        return `
          <tr>
            <td class="mono">${escapeHtml(audit.id)}</td>
            <td><span class="pill pill-neutral">${escapeHtml(audit.workflow)}</span></td>
            <td>${escapeHtml(audit.yourDecision)}</td>
            <td>${escapeHtml(audit.qaVerdict)}</td>
            <td><span class="pill ${pillClass}">${escapeHtml(audit.status)}</span></td>
            <td>
              <div>${escapeHtml(audit.note)}</div>
              ${actionHtml}
            </td>
          </tr>
        `;
      })
      .join('');

    renderBadgesAndQuota();
  }

  function acknowledgeQA(auditId) {
    const item = state.qaAudits.find((a) => a.id === auditId);
    if (!item) return;
    item.acknowledged = true;
    showToast(`Calibration note ${auditId} acknowledged`);
    renderQA();
  }

  /* ========================================================================
     Event Binding & Initialization
     ======================================================================== */

  function bindEvents() {
    // Sidebar tab navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Mobile drawer
    document.getElementById('menu-toggle-btn')?.addEventListener('click', () => {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar?.classList.contains('is-open')) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileSidebar();
        closeUploadModal();
      }
    });

    // Dashboard timeframe selector
    document.querySelectorAll('#timeframe-control .segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.timeframe = btn.dataset.range;
        document.querySelectorAll('#timeframe-control .segmented-btn').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderDashboard();
      });
    });

    // Quick jumps & hero actions
    document.getElementById('quick-review-btn')?.addEventListener('click', () => {
      if (state.moderationQueue.length > 0) {
        switchTab('moderation');
      } else {
        switchTab('content-tagging');
      }
    });
    document.getElementById('hero-open-moderation')?.addEventListener('click', () => switchTab('moderation'));
    document.getElementById('hero-open-tagging')?.addEventListener('click', () => switchTab('content-tagging'));

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });

    // Upload modal triggers & interactions
    document.getElementById('topbar-upload-btn')?.addEventListener('click', openUploadModal);
    document.getElementById('open-upload-modal-btn')?.addEventListener('click', openUploadModal);
    document.getElementById('close-upload-modal-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('cancel-upload-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('confirm-upload-btn')?.addEventListener('click', confirmDatasetImport);
    document.getElementById('export-tagged-btn')?.addEventListener('click', exportTaggingCsv);

    document.getElementById('upload-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'upload-modal') closeUploadModal();
    });

    const dropzone = document.getElementById('upload-dropzone');
    const fileInput = document.getElementById('dataset-file-input');

    dropzone?.addEventListener('click', () => fileInput?.click());
    dropzone?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput?.click();
      }
    });
    dropzone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone?.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileSelection(file);
    });

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelection(file);
    });

    // Moderation filter chips
    document.querySelectorAll('#mod-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.modFilter = chip.dataset.filter;
        document.querySelectorAll('#mod-filters .filter-chip').forEach((c) => {
          c.classList.toggle('is-active', c === chip);
        });
        renderModeration();
      });
    });

    // Moderation queue selection & actions
    document.getElementById('mod-queue-list')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mod-id]');
      if (!btn) return;
      state.selectedModId = btn.dataset.modId;
      renderModeration();
    });

    document.getElementById('mod-inspector')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mod-action]');
      if (!btn) return;
      handleModerationDecision(btn.dataset.modAction, btn.dataset.tone);
    });

    // Tagging filter chips, search, and pagination
    document.querySelectorAll('#tag-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.tagFilter = chip.dataset.filter;
        state.tagPage = 1;
        document.querySelectorAll('#tag-filters .filter-chip').forEach((c) => {
          c.classList.toggle('is-active', c === chip);
        });
        renderTagging();
      });
    });

    document.getElementById('tag-search-input')?.addEventListener('input', (e) => {
      state.tagSearch = e.target.value;
      state.tagPage = 1;
      renderTagging();
    });

    document.getElementById('tag-prev-page')?.addEventListener('click', () => {
      if (state.tagPage > 1) {
        state.tagPage -= 1;
        renderTagging();
      }
    });

    document.getElementById('tag-next-page')?.addEventListener('click', () => {
      state.tagPage += 1;
      renderTagging();
    });

    // Tagging queue selection & inspector interactions
    document.getElementById('tag-queue-list')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tag-id]');
      if (!btn) return;
      state.selectedTagId = btn.dataset.tagId;
      renderTagging();
    });

    document.getElementById('tag-inspector')?.addEventListener('click', (e) => {
      const lvlBtn = e.target.closest('[data-set-level]');
      if (lvlBtn) {
        setLevelOnActiveItem(Number(lvlBtn.dataset.setLevel));
        return;
      }
      const tagBtn = e.target.closest('[data-toggle-tag]');
      if (tagBtn) {
        toggleTagOnActiveItem(tagBtn.dataset.toggleTag);
        return;
      }
      if (e.target.closest('#add-custom-tag-btn')) {
        addCustomTag();
        return;
      }
      if (e.target.closest('#submit-tags-btn')) {
        submitActiveTaggingItem();
      }
    });

    document.getElementById('tag-inspector')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'custom-tag-input') {
        e.preventDefault();
        addCustomTag();
      }
    });

    // QA audit acknowledge
    document.getElementById('qa-audit-body')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ack-qa]');
      if (!btn) return;
      acknowledgeQA(btn.dataset.ackQa);
    });
  }

  function init() {
    bindEvents();
    renderDashboard();
    renderModeration();
    renderTagging();
    renderQA();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
