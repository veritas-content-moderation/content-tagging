/**
 * Veritas — Content Moderation & Tagging Studio
 * Interactive Workspace State, Queue Selection, File Upload & Live Stats
 */

(() => {
  'use strict';

  const TAB_LABELS = {
    dashboard: 'Dashboard',
    moderation: 'Moderation',
    'content-tagging': 'Content Tagging',
    'quality-assurance': 'Quality Assurance',
  };

  const QUEUE_TYPES = [
    {
      id: 'dynamic-video',
      name: 'Dynamic Video Moderation',
      category: 'Dynamic Feed',
      description: 'Short-form videos, gameplay reels, and user-uploaded clips.',
      slaTarget: '10m SLA',
    },
    {
      id: 'dynamic-image',
      name: 'Dynamic Image Moderation',
      category: 'Dynamic Feed',
      description: 'Feed photos, screenshots, memes, and multi-image posts.',
      slaTarget: '12m SLA',
    },
    {
      id: 'dynamic-text',
      name: 'Dynamic Text Moderation',
      category: 'Dynamic Feed',
      description: 'Community posts, hashtag threads, replies, and share links.',
      slaTarget: '15m SLA',
    },
    {
      id: 'avatar',
      name: 'Avatar Moderation',
      category: 'Identity',
      description: 'User profile pictures, cropped portraits, and custom icons.',
      slaTarget: '15m SLA',
    },
    {
      id: 'nickname',
      name: 'Nickname Moderation',
      category: 'Identity',
      description: 'Display names, handles, profanity filters, and impersonation.',
      slaTarget: '10m SLA',
    },
    {
      id: 'profile',
      name: 'Profile Moderation',
      category: 'Identity',
      description: 'Account bios, profile banners, external links, and status text.',
      slaTarget: '20m SLA',
    },
    {
      id: 'game-review',
      name: 'Game Review Moderation',
      category: 'Store & Community',
      description: 'Player ratings, game reviews, promo spam, and feedback threads.',
      slaTarget: '20m SLA',
    },
  ];

  const QUEUE_MAP = Object.fromEntries(QUEUE_TYPES.map((q) => [q.id, q]));

  const DAILY_GOAL = 300;
  const TAG_PAGE_SIZE = 25;

  const state = {
    activeTab: 'dashboard',
    timeframe: 'today',
    sessionModeratedDelta: 0,
    sessionTaggedDelta: 0,

    // Per-tab selected queue (null = show Queue Selection Lobby first)
    selectedModQueue: null,
    selectedTagQueue: null,
    selectedQaQueue: null,

    modFilter: 'all',
    selectedModId: null,
    tagFilter: 'untagged',
    tagSearch: '',
    tagPage: 1,
    selectedTagId: null,

    uploadedDataset: null, // { fileName, totalRows, headers }
    pendingUpload: null,   // { fileName, headers, items, file }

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
        workflow: 'Dynamic Text',
        result: 'Removed',
        resultTone: 'danger',
        time: '4m ago',
      },
      {
        id: 'TAG-9103',
        summary: 'Short-form clip: Holiday Tournament Highlights',
        workflow: 'Dynamic Video',
        result: '4 tags applied',
        resultTone: 'info',
        time: '9m ago',
      },
      {
        id: 'MOD-4819',
        summary: 'User display handle review — official_admin_ph',
        workflow: 'Nickname',
        result: 'Removed',
        resultTone: 'danger',
        time: '15m ago',
      },
      {
        id: 'TAG-9102',
        summary: 'Player review: Color Game Tournament Season 4',
        workflow: 'Game Review',
        result: '3 tags applied',
        resultTone: 'info',
        time: '23m ago',
      },
      {
        id: 'MOD-4818',
        summary: 'Profile bio linking to unverified external payout form',
        workflow: 'Profile',
        result: 'Escalated',
        resultTone: 'warning',
        time: '31m ago',
      },
    ],

    moderationQueue: [
      // Dynamic Video Moderation
      {
        id: 'VID-2101',
        queueType: 'dynamic-video',
        title: 'Gameplay clip with unverified third-party top-up overlay',
        severity: 'high',
        policy: 'Unauthorized Commercial / Scam Overlay',
        source: 'Dynamic Video Feed',
        confidence: '91% model flag',
        sla: '05m left',
        excerpt:
          '00:28 vertical clip showing a screen recording with a pinned banner advertising “50% discounted wallet credits via external Telegram agent.”',
      },
      {
        id: 'VID-2102',
        queueType: 'dynamic-video',
        title: 'Live win reaction reel with loud background music',
        severity: 'low',
        policy: 'Copyright / Audio Check',
        source: 'Dynamic Video Feed',
        confidence: '62% model flag',
        sla: '18m left',
        excerpt:
          '00:19 celebration video from community tournament finals; background audio contains brief chart-track excerpt.',
      },

      // Dynamic Image Moderation
      {
        id: 'IMG-3201',
        queueType: 'dynamic-image',
        title: 'Screenshot post displaying phone number and QR code',
        severity: 'high',
        policy: 'PII / Off-Platform Solicitation',
        source: 'Dynamic Image Feed',
        confidence: '89% model flag',
        sla: '07m left',
        excerpt:
          '2-image carousel containing a cropped payment receipt and a personal QR code inviting users to DM for private group entry.',
      },
      {
        id: 'IMG-3202',
        queueType: 'dynamic-image',
        title: 'Holiday meme graphic posted to community feed',
        severity: 'medium',
        policy: 'Harassment / Mild Profanity',
        source: 'Dynamic Image Feed',
        confidence: '74% model flag',
        sla: '16m left',
        excerpt:
          'User-submitted meme image joking about losing streaks with mild slang text overlaid across the bottom caption.',
      },

      // Dynamic Text Moderation
      {
        id: 'MOD-4821',
        queueType: 'dynamic-text',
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
        id: 'MOD-4824',
        queueType: 'dynamic-text',
        title: 'Automated repost of regional weather advisory',
        severity: 'low',
        policy: 'Duplicate / Spam Signals',
        source: 'Community Feed',
        confidence: '61% model flag',
        sla: '29m left',
        excerpt:
          '“Advisory update: Coastal winds expected to reach 55 km/h through Tuesday morning. Commuters advised to monitor transit alerts.”',
      },

      // Avatar Moderation
      {
        id: 'AVT-5011',
        queueType: 'avatar',
        title: 'Avatar using official Veritas Support badge template',
        severity: 'high',
        policy: 'Staff Impersonation',
        source: 'User Avatar Upload',
        confidence: '94% model flag',
        sla: '08m left',
        excerpt:
          'Circular avatar image featuring the brand shield emblem and bold text reading “OFFICIAL ADMIN — DM FOR REFUND.”',
      },
      {
        id: 'AVT-5012',
        queueType: 'avatar',
        title: 'Stylized esports mascot portrait upload',
        severity: 'low',
        policy: 'Borderline Visual Classifier',
        source: 'User Avatar Upload',
        confidence: '58% model flag',
        sla: '24m left',
        excerpt:
          'Illustrated neon arcade character avatar flagged for bright contrast; no policy violations detected on visual preview.',
      },

      // Nickname Moderation
      {
        id: 'NCK-6101',
        queueType: 'nickname',
        title: 'Handle update: "Support_Admin_Payout99"',
        severity: 'high',
        policy: 'Impersonation / Account Safety',
        source: 'Display Name Change',
        confidence: '95% model flag',
        sla: '04m left',
        excerpt:
          'Requested display nickname: "Support_Admin_Payout99" (previous handle: "player_marco88"). Matches protected staff keyword list.',
      },
      {
        id: 'NCK-6102',
        queueType: 'nickname',
        title: 'Handle update: "LuckyBoss_2026"',
        severity: 'low',
        policy: 'Automated Keyword Watch',
        source: 'Display Name Change',
        confidence: '55% model flag',
        sla: '21m left',
        excerpt:
          'Requested display nickname: "LuckyBoss_2026". Clean alphanumeric handle with no offensive or deceptive substrings.',
      },

      // Profile Moderation
      {
        id: 'PRF-7301',
        queueType: 'profile',
        title: 'Profile bio advertising unverified cashout group',
        severity: 'high',
        policy: 'Off-Platform Financial Solicitation',
        source: 'Account Profile Bio',
        confidence: '88% model flag',
        sla: '09m left',
        excerpt:
          'Bio text: “Guaranteed jackpot tips & instant load transfer! Click my pinned shortlink or message @fast_agents_ph for VIP room access.”',
      },
      {
        id: 'PRF-7302',
        queueType: 'profile',
        title: 'Profile bio listing streaming schedule and clan tag',
        severity: 'low',
        policy: 'External Handle Mention',
        source: 'Account Profile Bio',
        confidence: '59% model flag',
        sla: '27m left',
        excerpt:
          'Bio text: “Casual streamer every Fri–Sun 8PM PHT. Team Manila Aces. Drop a hello in community chat!”',
      },

      // Game Review Moderation
      {
        id: 'GRV-8401',
        queueType: 'game-review',
        title: '1-star review containing targeted insults toward moderator',
        severity: 'medium',
        policy: 'Harassment & Civility',
        source: 'Game Review Hub',
        confidence: '82% model flag',
        sla: '14m left',
        excerpt:
          '“Worst update ever. Whoever coded the matchmaking should be fired immediately — absolute garbage developers.”',
      },
      {
        id: 'GRV-8402',
        queueType: 'game-review',
        title: '5-star review stuffed with external referral codes',
        severity: 'medium',
        policy: 'Spam / Referral Flooding',
        source: 'Game Review Hub',
        confidence: '84% model flag',
        sla: '17m left',
        excerpt:
          '“Great game! Use my referral code WIN999888 on external site bonus-claim.example to get extra coins now!!”',
      },
    ],

    taggingQueue: [
      {
        id: 'TAG-9101',
        queueType: 'dynamic-video',
        rawTitle: 'Highlight Reel: 12 Games of Christmas Finals',
        title: 'Highlight Reel: 12 Games of Christmas Finals',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'video_studio_ph',
        createdTime: '2026-12-20 14:15:00',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'michelle.t@',
        auditTime: '2026-12-20 14:22:00',
        remarks: 'Labelled - Moderator',
        excerpt:
          '{hashtag:12GamesOfChristmas_4899916394579519666} 60-second recap reel featuring top community winners and event highlights.',
        sourceTags: ['event_highlight'],
        suggestedTags: ['event_highlight', '#12GamesOfChristmas', 'Gaming', 'Community Event', 'Brand Safe'],
        selectedTags: ['event_highlight', 'Community Event'],
        isTagged: false,
      },
      {
        id: 'TAG-9104',
        queueType: 'dynamic-image',
        rawTitle: 'Paldo lahat — Weekend Community Screenshot',
        title: 'Paldo lahat — Weekend Community Screenshot',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'bingoplusywrw6c',
        createdTime: '2026-12-20 22:08:49',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '4035225266123994417',
        contentLevel: 3,
        auditor: 'johnk.p@',
        auditTime: '2026-12-20 22:12:46',
        remarks: 'Labelled - Moderator',
        excerpt: 'Sana pumaldo! Sharing tonight’s leaderboard screenshot with the community squad.',
        sourceTags: ['share_link'],
        suggestedTags: ['share_link', 'Gaming', 'Brand Safe', 'User Discussion', 'Community Event'],
        selectedTags: ['share_link', 'Gaming'],
        isTagged: false,
      },
      {
        id: 'TAG-9106',
        queueType: 'dynamic-text',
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
          '{hashtag:BetterCareEveryDay_6052837899186276625} Excited to join tonight’s community challenge with everyone!',
        sourceTags: [],
        suggestedTags: ['#BetterCareEveryDay', 'Community Event', 'Gaming', 'Brand Safe', 'Low Effort'],
        selectedTags: ['Community Event'],
        isTagged: false,
      },
      {
        id: 'TAG-9108',
        queueType: 'avatar',
        rawTitle: 'Avatar Submission — Festive Mascot Icon',
        title: 'Avatar Submission — Festive Mascot Icon',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'player_celine22',
        createdTime: '2026-12-20 16:12:04',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'alwin.b@',
        auditTime: '2026-12-20 16:14:20',
        remarks: 'Labelled - System',
        excerpt: 'Custom illustrated avatar uploaded for seasonal profile badge theme.',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Illustrated Avatar', 'Seasonal Theme', 'All Ages'],
        selectedTags: ['Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9110',
        queueType: 'nickname',
        rawTitle: 'Nickname Tagging — "Mayari_Champ_PH"',
        title: 'Nickname Tagging — "Mayari_Champ_PH"',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'bingoplus5f02hi',
        createdTime: '2026-12-20 19:20:17',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'alwin.b@',
        auditTime: '2026-12-20 19:20:47',
        remarks: 'Labelled - Moderator',
        excerpt: 'User display handle referencing the Mayari seasonal event leaderboard.',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Regional PH', 'Gaming', 'Event Reference'],
        selectedTags: ['Brand Safe', 'Regional PH'],
        isTagged: false,
      },
      {
        id: 'TAG-9112',
        queueType: 'profile',
        rawTitle: 'Profile Bio — Creator Community Host',
        title: 'Profile Bio — Creator Community Host',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'host_marissa',
        createdTime: '2026-12-20 11:05:33',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'jeann.h@',
        auditTime: '2026-12-20 11:10:02',
        remarks: 'Labelled - Moderator',
        excerpt: 'Verified creator profile bio highlighting weekly livestream trivia nights and community Q&A sessions.',
        sourceTags: [],
        suggestedTags: ['Verified Creator', 'Community Event', 'Brand Safe', 'Promotional'],
        selectedTags: ['Verified Creator', 'Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9114',
        queueType: 'game-review',
        rawTitle: 'Review: Pacman Color Game — Smooth mobile controls',
        title: 'Review: Pacman Color Game — Smooth mobile controls',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'gp5pr5x4',
        createdTime: '2026-12-20 18:54:33',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'katrine.b@',
        auditTime: '2026-12-20 18:55:23',
        remarks: 'Labelled - Moderator',
        excerpt: 'Fast loading on older Android phones and clear round animations. Would love a dark-mode lobby toggle.',
        sourceTags: ['Pacman_Color_Game_Share'],
        suggestedTags: ['Pacman_Color_Game_Share', 'Positive Feedback', 'Feature Request', 'Brand Safe', 'Gaming'],
        selectedTags: ['Pacman_Color_Game_Share', 'Positive Feedback'],
        isTagged: false,
      },
    ],

    qaAudits: [
      {
        id: 'QA-325',
        queueType: 'dynamic-video',
        workflow: 'Moderation',
        yourDecision: 'Approved (Safe)',
        qaVerdict: 'Escalated — Borderline Promo',
        status: 'Calibration',
        acknowledged: false,
        note: 'Video overlays containing third-party wallet handles must be escalated to Tier 2 even when spoken audio is benign.',
      },
      {
        id: 'QA-324',
        queueType: 'dynamic-video',
        workflow: 'Content Tagging',
        yourDecision: 'Gaming, Community Event, Brand Safe',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Accurate event taxonomy and suitability level.',
      },
      {
        id: 'QA-323',
        queueType: 'dynamic-image',
        workflow: 'Moderation',
        yourDecision: 'Removed (PII Exposure)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Properly flagged unredacted QR payment screenshot.',
      },
      {
        id: 'QA-322',
        queueType: 'dynamic-image',
        workflow: 'Content Tagging',
        yourDecision: 'share_link, Gaming',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Correct multi-media content level and share tag.',
      },
      {
        id: 'QA-319',
        queueType: 'dynamic-text',
        workflow: 'Moderation',
        yourDecision: 'Approved (Safe)',
        qaVerdict: 'Escalated — Borderline Claim',
        status: 'Calibration',
        acknowledged: false,
        note: 'Borderline payout claim should be escalated to Policy Tier 2 when accompanied by an affiliate checkout link.',
      },
      {
        id: 'QA-318',
        queueType: 'dynamic-text',
        workflow: 'Content Tagging',
        yourDecision: 'Community Event, Brand Safe',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Clean taxonomy coverage including hashtag mapping.',
      },
      {
        id: 'QA-317',
        queueType: 'avatar',
        workflow: 'Moderation',
        yourDecision: 'Removed (Staff Impersonation)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Correctly identified spoofed admin badge avatar.',
      },
      {
        id: 'QA-316',
        queueType: 'nickname',
        workflow: 'Moderation',
        yourDecision: 'Removed (Impersonation)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Handle contained reserved support prefix.',
      },
      {
        id: 'QA-315',
        queueType: 'profile',
        workflow: 'Moderation',
        yourDecision: 'Escalated (Off-Platform Link)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Properly routed bio solicitation to Fraud & Risk.',
      },
      {
        id: 'QA-314',
        queueType: 'game-review',
        workflow: 'Moderation',
        yourDecision: 'Approved (Constructive Critique)',
        qaVerdict: 'Calibration — Mild Profanity',
        status: 'Calibration',
        acknowledged: false,
        note: 'Game critiques are permitted, but reviews targeting individual staff members should be removed under Civility.',
      },
      {
        id: 'QA-313',
        queueType: 'game-review',
        workflow: 'Content Tagging',
        yourDecision: 'Positive Feedback, Feature Request',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Well-tagged product feedback for game team triage.',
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

  function getQueueMeta(queueId) {
    return QUEUE_MAP[queueId] || null;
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

  function populateQueueSelects() {
    const optionsHtml = QUEUE_TYPES.map(
      (q) => `<option value="${escapeHtml(q.id)}">${escapeHtml(q.name)}</option>`
    ).join('');

    ['mod-queue-switch', 'tag-queue-switch', 'qa-queue-switch'].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel) sel.innerHTML = optionsHtml;
    });
  }

  /* ========================================================================
     Navigation, Breadcrumb & Mobile Sidebar
     ======================================================================== */

  function updateBreadcrumb() {
    const sectionEl = document.getElementById('topbar-section-name');
    const sepEl = document.getElementById('topbar-queue-sep');
    const queueEl = document.getElementById('topbar-queue-name');
    if (!sectionEl || !sepEl || !queueEl) return;

    sectionEl.textContent = TAB_LABELS[state.activeTab] || 'Dashboard';

    let activeQueueId = null;
    if (state.activeTab === 'moderation') activeQueueId = state.selectedModQueue;
    if (state.activeTab === 'content-tagging') activeQueueId = state.selectedTagQueue;
    if (state.activeTab === 'quality-assurance') activeQueueId = state.selectedQaQueue;

    const meta = getQueueMeta(activeQueueId);
    if (meta) {
      sepEl.hidden = false;
      queueEl.hidden = false;
      queueEl.textContent = meta.name;
    } else {
      sepEl.hidden = true;
      queueEl.hidden = true;
      queueEl.textContent = '';
    }
  }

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

    const timeframeControl = document.getElementById('timeframe-control');
    if (timeframeControl) {
      timeframeControl.style.display = tabId === 'dashboard' ? 'inline-flex' : 'none';
    }

    updateBreadcrumb();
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
     Queue Selection Lobby Renderer (Shared Across Mod, Tagging & QA)
     ======================================================================== */

  function renderQueueLobby(gridId, tabKind) {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    grid.innerHTML = QUEUE_TYPES.map((q) => {
      let badgeText = '';
      let badgeClass = '';
      let footMeta = q.slaTarget;
      let ctaLabel = 'Enter Queue';

      if (tabKind === 'moderation') {
        const items = state.moderationQueue.filter((i) => i.queueType === q.id);
        const highCount = items.filter((i) => i.severity === 'high').length;
        badgeText = `${items.length.toLocaleString()} pending`;
        badgeClass = items.length === 0 ? 'is-empty' : highCount > 0 ? 'is-warning' : '';
        footMeta = highCount > 0 ? `${highCount} high · ${q.slaTarget}` : q.slaTarget;
      } else if (tabKind === 'content-tagging') {
        const allItems = state.taggingQueue.filter((i) => i.queueType === q.id);
        const untagged = allItems.filter((i) => !i.isTagged).length;
        const tagged = allItems.length - untagged;
        badgeText = `${untagged.toLocaleString()} untagged`;
        badgeClass = untagged === 0 ? 'is-empty' : '';
        footMeta = `${tagged.toLocaleString()} / ${allItems.length.toLocaleString()} tagged`;
      } else if (tabKind === 'quality-assurance') {
        const audits = state.qaAudits.filter((a) => a.queueType === q.id);
        const openNotes = audits.filter((a) => !a.acknowledged).length;
        const matches = audits.filter((a) => a.status === 'Match').length;
        const pct = audits.length > 0 ? Math.round((matches / audits.length) * 100) : 100;
        const auditWord = audits.length === 1 ? 'audit' : 'audits';
        const sampleWord = audits.length === 1 ? 'sample' : 'samples';
        badgeText = openNotes > 0 ? `${openNotes} open note${openNotes > 1 ? 's' : ''}` : `${audits.length} ${auditWord}`;
        badgeClass = openNotes > 0 ? 'is-warning' : audits.length === 0 ? 'is-empty' : '';
        footMeta = audits.length > 0 ? `${pct}% · ${audits.length} ${sampleWord}` : 'No audits yet';
        ctaLabel = 'Review Audits';
      }

      return `
        <button class="queue-type-card" data-select-queue="${escapeHtml(q.id)}" data-queue-tab="${escapeHtml(tabKind)}" type="button">
          <div class="queue-type-top">
            <span class="queue-type-category">${escapeHtml(q.category)}</span>
            <span class="queue-type-count ${badgeClass}">${escapeHtml(badgeText)}</span>
          </div>
          <h3 class="queue-type-title">${escapeHtml(q.name)}</h3>
          <p class="queue-type-desc">${escapeHtml(q.description)}</p>
          <div class="queue-type-foot">
            <span class="mono">${escapeHtml(footMeta)}</span>
            <span class="queue-type-cta">${escapeHtml(ctaLabel)} &rarr;</span>
          </div>
        </button>
      `;
    }).join('');
  }

  /* ========================================================================
     Moderation Tab (Queue Lobby + Queue-Scoped Workspace)
     ======================================================================== */

  function selectModerationQueue(queueId) {
    state.selectedModQueue = queueId;
    state.modFilter = 'all';
    state.selectedModId = null;

    document.querySelectorAll('#mod-filters .filter-chip').forEach((c) => {
      c.classList.toggle('is-active', c.dataset.filter === 'all');
    });

    renderModeration();
    updateBreadcrumb();
  }

  function getFilteredModeration() {
    if (!state.selectedModQueue) return [];
    return state.moderationQueue.filter((item) => {
      if (item.queueType !== state.selectedModQueue) return false;
      if (state.modFilter !== 'all' && item.severity !== state.modFilter) return false;
      return true;
    });
  }

  function renderModeration() {
    const selectorEl = document.getElementById('mod-queue-selector');
    const workspaceEl = document.getElementById('mod-workspace');
    if (!selectorEl || !workspaceEl) return;

    renderQueueLobby('mod-queue-grid', 'moderation');

    if (!state.selectedModQueue) {
      selectorEl.hidden = false;
      workspaceEl.hidden = true;
      return;
    }

    selectorEl.hidden = true;
    workspaceEl.hidden = false;

    const meta = getQueueMeta(state.selectedModQueue);
    document.getElementById('mod-active-queue-title').textContent = meta?.name || 'Moderation Queue';
    document.getElementById('mod-active-queue-desc').textContent = meta?.description || '';
    const switchEl = document.getElementById('mod-queue-switch');
    if (switchEl) switchEl.value = state.selectedModQueue;

    const listEl = document.getElementById('mod-queue-list');
    const inspectorEl = document.getElementById('mod-inspector');
    const counterEl = document.getElementById('mod-queue-counter');
    if (!listEl || !inspectorEl) return;

    const items = getFilteredModeration();
    const totalInQueue = state.moderationQueue.filter((i) => i.queueType === state.selectedModQueue).length;
    if (counterEl) counterEl.textContent = `${totalInQueue.toLocaleString()} pending`;

    if (!items.some((i) => i.id === state.selectedModId)) {
      state.selectedModId = items[0]?.id || null;
    }

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="card empty-state">
          <h3>Queue clear</h3>
          <p>No pending items in ${escapeHtml(meta?.name || 'this queue')} for this filter.</p>
        </div>
      `;
      inspectorEl.innerHTML = `
        <div class="empty-state">
          <h3>All caught up</h3>
          <p>Switch to another queue above or upload new items to continue moderating.</p>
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

    const mediaHtml =
      active.mediaUrls && active.mediaUrls.length > 0
        ? `
        <div>
          <div class="meta-box-label" style="margin-bottom: 8px;">Attached Media (${active.mediaUrls.length})</div>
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
          <div class="content-excerpt">${formatPostContent(active.excerpt)}</div>
        </div>
        ${mediaHtml}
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

    const queueName = getQueueMeta(resolved.queueType)?.name.replace(/ Moderation$/, '') || 'Moderation';
    state.sessionModeratedDelta += 1;
    state.recentActivity.unshift({
      id: resolved.id,
      summary: resolved.title,
      workflow: queueName,
      result: actionLabel,
      resultTone: tone,
      time: 'Just now',
    });

    showToast(`${resolved.id} marked as ${actionLabel}`);
    renderModeration();
    renderDashboard();
  }

  /* ========================================================================
     Content Tagging Tab (Queue Lobby + Searchable, Paginated Workspace)
     ======================================================================== */

  function selectTaggingQueue(queueId) {
    state.selectedTagQueue = queueId;
    state.tagFilter = 'untagged';
    state.tagSearch = '';
    state.tagPage = 1;
    state.selectedTagId = null;

    const searchInput = document.getElementById('tag-search-input');
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('#tag-filters .filter-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filter === 'untagged');
    });

    renderTagging();
    updateBreadcrumb();
  }

  function getQueueTaggingItems() {
    if (!state.selectedTagQueue) return [];
    return state.taggingQueue.filter((item) => item.queueType === state.selectedTagQueue);
  }

  function getFilteredTagging() {
    const q = state.tagSearch.trim().toLowerCase();
    return getQueueTaggingItems().filter((item) => {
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
    if (!state.uploadedDataset || !state.selectedTagQueue) {
      banner.hidden = true;
      return;
    }

    const queueItems = getQueueTaggingItems();
    const total = queueItems.length;
    const tagged = queueItems.filter((i) => i.isTagged).length;
    const ugcCount = queueItems.filter((i) => i.creatorType === 'UGC').length;
    const mediaItems = queueItems.filter((i) => i.mediaCount > 0).length;

    banner.hidden = false;
    document.getElementById('dataset-file-name').textContent = state.uploadedDataset.fileName;
    document.getElementById('dataset-summary-text').textContent =
      `${total.toLocaleString()} in queue · ${ugcCount.toLocaleString()} UGC · ${mediaItems.toLocaleString()} with media`;
    document.getElementById('dataset-progress-label').textContent = `${tagged.toLocaleString()} / ${total.toLocaleString()} tagged`;
  }

  function renderTagging() {
    const selectorEl = document.getElementById('tag-queue-selector');
    const workspaceEl = document.getElementById('tag-workspace');
    if (!selectorEl || !workspaceEl) return;

    renderQueueLobby('tag-queue-grid', 'content-tagging');

    if (!state.selectedTagQueue) {
      selectorEl.hidden = false;
      workspaceEl.hidden = true;
      return;
    }

    selectorEl.hidden = true;
    workspaceEl.hidden = false;

    const meta = getQueueMeta(state.selectedTagQueue);
    document.getElementById('tag-active-queue-title').textContent = meta?.name || 'Content Tagging';
    document.getElementById('tag-active-queue-desc').textContent = meta?.description || '';
    const switchEl = document.getElementById('tag-queue-switch');
    if (switchEl) switchEl.value = state.selectedTagQueue;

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
          <p>No items match this filter in ${escapeHtml(meta?.name || 'this queue')}.</p>
        </div>
      `;
      inspectorEl.innerHTML = `
        <div class="empty-state">
          <h3>Nothing selected</h3>
          <p>Switch filters, select another queue, or upload an .xlsx / .csv batch.</p>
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
        const tagLabel = item.selectedTags.length === 1 ? 'tag' : 'tags';
        return `
        <button class="queue-item ${item.id === state.selectedTagId ? 'is-selected' : ''}" data-tag-id="${escapeHtml(item.id)}" type="button">
          <div class="queue-item-top">
            <span class="queue-item-id">${escapeHtml(item.id)}</span>
            <span class="pill ${badgeClass}">${escapeHtml(badgeText)}</span>
          </div>
          <div class="queue-item-title">${escapeHtml(item.title)}</div>
          <div class="queue-item-meta">
            <span>${item.selectedTags.length} ${tagLabel} · L${item.contentLevel}${mediaText}</span>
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

    const activeTagWord = active.selectedTags.length === 1 ? 'Tag' : 'Tags';

    inspectorEl.innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="queue-item-id">${escapeHtml(active.id)} &middot; ${escapeHtml(active.creatorType)}${active.createdTime ? ` &middot; ${escapeHtml(active.createdTime)}` : ''}</span>
          <h3 style="margin: 4px 0 0; font-size: 16px;">${escapeHtml(active.title)}</h3>
        </div>
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          ${postLinkHtml}
          <span class="pill ${active.isTagged ? 'pill-success' : 'pill-info'}">${active.isTagged ? 'Tagged' : `${active.selectedTags.length} ${activeTagWord} Active`}</span>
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
      const queueName = getQueueMeta(item.queueType)?.name.replace(/ Moderation$/, '') || 'Tagging';
      state.sessionTaggedDelta += 1;
      state.recentActivity.unshift({
        id: item.id,
        summary: item.title,
        workflow: queueName,
        result: `${item.selectedTags.length} tags · L${item.contentLevel}`,
        resultTone: 'info',
        time: 'Just now',
      });
    }

    showToast(`Saved ${item.selectedTags.length} tags for ${item.id}`);

    const nextFiltered = getFilteredTagging();
    if (nextFiltered.length > 0 && !nextFiltered.some((i) => i.id === state.selectedTagId)) {
      state.selectedTagId = nextFiltered[0].id;
    }

    renderTagging();
    renderDashboard();
  }

  function exportTaggingCsv() {
    const itemsToExport = state.selectedTagQueue ? getQueueTaggingItems() : state.taggingQueue;
    if (itemsToExport.length === 0) {
      showToast('No items available in this queue to export.');
      return;
    }

    const headers = [
      'id',
      'queue_type',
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

    const rows = itemsToExport.map((item) => ({
      id: item.id,
      queue_type: getQueueMeta(item.queueType)?.name || item.queueType,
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
    const queueSlug = state.selectedTagQueue || 'all_queues';
    const baseName = state.uploadedDataset
      ? state.uploadedDataset.fileName.replace(/\.(xlsx|csv)$/i, '')
      : `veritas_${queueSlug}`;
    a.href = url;
    a.download = `${baseName}_tagged.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length.toLocaleString()} items to CSV`);
  }

  /* ========================================================================
     Upload Modal Workflow (Supports Target Workflow + Target Queue)
     ======================================================================== */

  function openUploadModal(presetWorkflow = null, presetQueue = null) {
    const modal = document.getElementById('upload-modal');
    if (!modal) return;
    resetUploadModalState();

    const wfEl = document.getElementById('upload-target-workflow');
    const qEl = document.getElementById('upload-target-queue');

    const defaultWf =
      presetWorkflow || (state.activeTab === 'moderation' ? 'moderation' : 'content-tagging');
    if (wfEl) wfEl.value = defaultWf;

    const activeQueueForTab =
      defaultWf === 'moderation' ? state.selectedModQueue : state.selectedTagQueue;
    if (qEl) qEl.value = presetQueue || activeQueueForTab || 'auto';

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
    const targetQueue = document.getElementById('upload-target-queue')?.value || 'auto';

    errEl.hidden = true;
    prevEl.hidden = true;
    confirmBtn.disabled = true;

    try {
      const result = await window.VeritasImporter.parseUploadedFile(file, { targetQueue });
      if (result.items.length === 0) {
        throw new Error('The uploaded file contains no data rows.');
      }

      state.pendingUpload = { ...result, file };
      renderUploadPreview();
      prevEl.hidden = false;
      confirmBtn.disabled = false;
    } catch (err) {
      state.pendingUpload = null;
      errEl.textContent = err?.message || 'Unable to parse uploaded file.';
      errEl.hidden = false;
    }
  }

  function renderUploadPreview() {
    if (!state.pendingUpload) return;
    const { fileName, headers, items } = state.pendingUpload;
    const targetQueue = document.getElementById('upload-target-queue')?.value || 'auto';

    const effectiveItems = items.map((item) => ({
      ...item,
      queueType:
        targetQueue !== 'auto'
          ? targetQueue
          : window.VeritasImporter.inferQueueType(
              item.raw?.queue_type || item.raw?.queue || item.raw?.moderation_queue || '',
              item.mediaUrls,
              item.mediaCount
            ),
    }));
    state.pendingUpload.items = effectiveItems;

    const queueCounts = {};
    effectiveItems.forEach((i) => {
      queueCounts[i.queueType] = (queueCounts[i.queueType] || 0) + 1;
    });
    const queueSummary = Object.entries(queueCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([qId, cnt]) => `${getQueueMeta(qId)?.name.replace(/ Moderation$/, '') || qId}: ${cnt.toLocaleString()}`)
      .join(' · ');

    document.getElementById('preview-file-name').textContent = fileName;
    document.getElementById('preview-row-badge').textContent = `${effectiveItems.length.toLocaleString()} rows`;
    document.getElementById('preview-file-stats').textContent = queueSummary;

    const colsEl = document.getElementById('preview-columns');
    colsEl.innerHTML = headers
      .slice(0, 16)
      .map((h) => `<span class="preview-col-pill">${escapeHtml(h)}</span>`)
      .join('');
  }

  function toModerationItem(tagItem) {
    const sev = tagItem.contentLevel >= 4 ? 'high' : tagItem.contentLevel >= 2 ? 'medium' : 'low';
    return {
      id: tagItem.id,
      queueType: tagItem.queueType,
      title: tagItem.title,
      severity: sev,
      policy: tagItem.remarks || 'Uploaded Queue Review',
      source: `${tagItem.creatorType} · ${tagItem.createdBy}`,
      confidence: `Level ${tagItem.contentLevel}`,
      sla: getQueueMeta(tagItem.queueType)?.slaTarget || '15m SLA',
      excerpt: tagItem.excerpt,
      mediaUrls: tagItem.mediaUrls || [],
    };
  }

  function confirmDatasetImport() {
    if (!state.pendingUpload) return;
    const modeInput = document.querySelector('input[name="import-mode"]:checked');
    const mode = modeInput ? modeInput.value : 'replace';
    const workflow = document.getElementById('upload-target-workflow')?.value || 'content-tagging';
    const targetQueue = document.getElementById('upload-target-queue')?.value || 'auto';
    const { fileName, headers, items } = state.pendingUpload;

    // Pick dominant queue to open after import
    const counts = {};
    items.forEach((i) => {
      counts[i.queueType] = (counts[i.queueType] || 0) + 1;
    });
    const primaryQueue =
      targetQueue !== 'auto'
        ? targetQueue
        : Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'dynamic-text';

    if (workflow === 'moderation') {
      const modItems = items.map(toModerationItem);
      if (mode === 'replace') {
        const affectedQueues = new Set(modItems.map((i) => i.queueType));
        state.moderationQueue = [
          ...modItems,
          ...state.moderationQueue.filter((i) => !affectedQueues.has(i.queueType)),
        ];
      } else {
        const existingIds = new Set(state.moderationQueue.map((i) => i.id));
        const fresh = modItems.filter((i) => !existingIds.has(i.id));
        state.moderationQueue = [...fresh, ...state.moderationQueue];
      }
      closeUploadModal();
      switchTab('moderation');
      selectModerationQueue(primaryQueue);
      renderDashboard();
      showToast(`Imported ${items.length.toLocaleString()} items into Moderation`);
    } else {
      if (mode === 'replace') {
        const affectedQueues = new Set(items.map((i) => i.queueType));
        state.taggingQueue = [
          ...items,
          ...state.taggingQueue.filter((i) => !affectedQueues.has(i.queueType)),
        ];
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

      closeUploadModal();
      switchTab('content-tagging');
      selectTaggingQueue(primaryQueue);
      renderDashboard();
      showToast(`Imported ${items.length.toLocaleString()} items from ${fileName}`);
    }
  }

  /* ========================================================================
     Quality Assurance Tab (Queue Lobby + Per-Queue Audit Workspace)
     ======================================================================== */

  function selectQaQueue(queueId) {
    state.selectedQaQueue = queueId;
    renderQA();
    updateBreadcrumb();
  }

  function renderQA() {
    const selectorEl = document.getElementById('qa-queue-selector');
    const workspaceEl = document.getElementById('qa-workspace');
    if (!selectorEl || !workspaceEl) return;

    renderQueueLobby('qa-queue-grid', 'quality-assurance');
    renderBadgesAndQuota();

    if (!state.selectedQaQueue) {
      selectorEl.hidden = false;
      workspaceEl.hidden = true;
      return;
    }

    selectorEl.hidden = true;
    workspaceEl.hidden = false;

    const meta = getQueueMeta(state.selectedQaQueue);
    document.getElementById('qa-active-queue-title').textContent = meta?.name || 'Quality Assurance';
    document.getElementById('qa-active-queue-desc').textContent = meta?.description || '';
    const switchEl = document.getElementById('qa-queue-switch');
    if (switchEl) switchEl.value = state.selectedQaQueue;

    const audits = state.qaAudits.filter((a) => a.queueType === state.selectedQaQueue);
    const total = audits.length;
    const matches = audits.filter((a) => a.status === 'Match').length;
    const openCount = audits.filter((a) => !a.acknowledged).length;
    const agreement = total > 0 ? `${Math.round((matches / total) * 1000) / 10}%` : '—';

    document.getElementById('qa-kpi-agreement').textContent = agreement;
    document.getElementById('qa-kpi-agreement-foot').textContent =
      total > 0 ? `${matches} of ${total} audited samples matched` : 'No samples audited yet';
    document.getElementById('qa-kpi-total').textContent = String(total);
    document.getElementById('qa-kpi-matches').textContent = String(matches);

    const openEl = document.getElementById('qa-open-count');
    const openBadge = document.getElementById('qa-open-count-badge');
    if (openEl) openEl.textContent = String(openCount);
    if (openBadge) {
      openBadge.textContent = openCount === 0 ? 'All reviewed' : `${openCount} open`;
      openBadge.className = `kpi-delta ${openCount === 0 ? 'is-up' : 'is-neutral'}`;
    }

    const subtitleEl = document.getElementById('qa-audit-log-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent = `Audited samples and calibration notes for ${meta?.name || 'this queue'}`;
    }

    const tbody = document.getElementById('qa-audit-body');
    if (!tbody) return;

    if (audits.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--ink-muted); padding: 28px;">
            No QA audits recorded for ${escapeHtml(meta?.name || 'this queue')} yet.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = audits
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

    // Queue lobby card clicks (delegated for all 3 tabs)
    document.addEventListener('click', (e) => {
      const card = e.target.closest('[data-select-queue]');
      if (!card) return;
      const queueId = card.dataset.selectQueue;
      const tabKind = card.dataset.queueTab;
      if (tabKind === 'moderation') selectModerationQueue(queueId);
      else if (tabKind === 'content-tagging') selectTaggingQueue(queueId);
      else if (tabKind === 'quality-assurance') selectQaQueue(queueId);
    });

    // Back-to-queues buttons
    document.getElementById('mod-back-to-queues')?.addEventListener('click', () => {
      state.selectedModQueue = null;
      renderModeration();
      updateBreadcrumb();
    });
    document.getElementById('tag-back-to-queues')?.addEventListener('click', () => {
      state.selectedTagQueue = null;
      renderTagging();
      updateBreadcrumb();
    });
    document.getElementById('qa-back-to-queues')?.addEventListener('click', () => {
      state.selectedQaQueue = null;
      renderQA();
      updateBreadcrumb();
    });

    // Inline queue switch dropdowns
    document.getElementById('mod-queue-switch')?.addEventListener('change', (e) => {
      selectModerationQueue(e.target.value);
    });
    document.getElementById('tag-queue-switch')?.addEventListener('change', (e) => {
      selectTaggingQueue(e.target.value);
    });
    document.getElementById('qa-queue-switch')?.addEventListener('change', (e) => {
      selectQaQueue(e.target.value);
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
      switchTab('moderation');
    });
    document.getElementById('hero-open-moderation')?.addEventListener('click', () => switchTab('moderation'));
    document.getElementById('hero-open-tagging')?.addEventListener('click', () => switchTab('content-tagging'));

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });

    // Upload modal triggers & interactions
    document.getElementById('topbar-upload-btn')?.addEventListener('click', () => openUploadModal());
    document.getElementById('open-upload-modal-btn')?.addEventListener('click', () =>
      openUploadModal('content-tagging', state.selectedTagQueue)
    );
    document.getElementById('tag-lobby-upload-btn')?.addEventListener('click', () =>
      openUploadModal('content-tagging', 'auto')
    );
    document.getElementById('mod-lobby-upload-btn')?.addEventListener('click', () =>
      openUploadModal('moderation', 'auto')
    );
    document.getElementById('close-upload-modal-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('cancel-upload-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('confirm-upload-btn')?.addEventListener('click', confirmDatasetImport);
    document.getElementById('export-tagged-btn')?.addEventListener('click', exportTaggingCsv);

    document.getElementById('upload-target-queue')?.addEventListener('change', () => {
      if (state.pendingUpload) renderUploadPreview();
    });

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
    populateQueueSelects();
    bindEvents();
    renderDashboard();
    renderModeration();
    renderTagging();
    renderQA();
    updateBreadcrumb();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
