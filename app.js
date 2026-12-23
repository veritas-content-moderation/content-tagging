/**
 * Veritas — Content Moderation & Tagging Studio
 * 1-at-a-Time Moderation & Tagging Workstations, Automatic content_type Distribution & Live Stats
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
      id: 'dynamic_video',
      name: 'Dynamic Video Moderation',
      category: 'Dynamic Feed',
      description: 'Short-form videos, gameplay reels, and HLS video clips.',
      slaTarget: '10m SLA',
    },
    {
      id: 'dynamic_image',
      name: 'Dynamic Image Moderation',
      category: 'Dynamic Feed',
      description: 'Feed photos, screenshots, memes, and multi-image posts.',
      slaTarget: '12m SLA',
    },
    {
      id: 'dynamic_text',
      name: 'Dynamic Text Moderation',
      category: 'Dynamic Feed',
      description: 'Community posts, hashtag threads, titles, and shared links.',
      slaTarget: '15m SLA',
    },
    {
      id: 'comment_image',
      name: 'Comment Image Moderation',
      category: 'Comments',
      description: 'Image attachments posted inside community comment threads.',
      slaTarget: '12m SLA',
    },
    {
      id: 'comment_text',
      name: 'Comment Text Moderation',
      category: 'Comments',
      description: 'Text replies, community discussions, and comment mentions.',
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
      description: 'Display names, handles, profanity checks, and impersonation.',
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
      id: 'game_review',
      name: 'Game Review Moderation',
      category: 'Store & Community',
      description: 'Player ratings, game reviews, promo spam, and feedback threads.',
      slaTarget: '20m SLA',
    },
  ];

  const VIOLATION_TAGS = [
    'betting advertising',
    'low-quality meaningless',
    'marketing advertising',
    'implicit and uncivilized language',
    'contact details',
    'Negative Reviews',
    'pornographic depiction',
    'perverted porn',
    'personal attacks',
    'uncivilized language',
    'bullying',
    'discrimination and insult',
    'sexual harassment',
  ];

  const REMARK_CODES = ['GR', 'PC', 'NGC', 'NGN'];

  const DAILY_GOAL = 300;

  const state = {
    activeTab: 'dashboard',
    timeframe: 'today',
    sessionModeratedDelta: 0,
    sessionTaggedDelta: 0,

    // Per-tab selected queue (null = Queue Selection Lobby)
    selectedModQueue: null,
    selectedTagQueue: null,
    selectedQaQueue: null,

    // Single-task draft inputs (reset on each new item)
    draftDecision: '', // 'approve' | 'reject' | 'escalate'
    draftViolationTag: '',
    draftRemarkCode: '',
    draftRemarkNote: '',
    modMediaIndex: 0,
    modTaskStartTime: null,
    modTaskStartStamp: '',
    tagTaskStartTime: null,

    // Completed moderation log for CSV export & session counters
    moderatedResults: [],

    uploadedModBatch: null, // { fileName, totalRows }
    uploadedTagBatch: null, // { fileName, totalRows }
    pendingUpload: null,    // { fileName, headers, detectedSchema, items, file }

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
          { name: 'Approved (No Violation)', pct: 74, color: 'var(--status-success)' },
          { name: 'Rejected (Violation)', pct: 18, color: 'var(--status-danger)' },
          { name: 'Escalated to Tier 2', pct: 8, color: 'var(--status-warning)' },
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
          { name: 'Approved (No Violation)', pct: 76, color: 'var(--status-success)' },
          { name: 'Rejected (Violation)', pct: 17, color: 'var(--status-danger)' },
          { name: 'Escalated to Tier 2', pct: 7, color: 'var(--status-warning)' },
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
          { name: 'Approved (No Violation)', pct: 75, color: 'var(--status-success)' },
          { name: 'Rejected (Violation)', pct: 18, color: 'var(--status-danger)' },
          { name: 'Escalated to Tier 2', pct: 7, color: 'var(--status-warning)' },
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
        id: '6341068275341384284',
        summary: 'Dynamic image post flagged for betting advertising',
        workflow: 'Dynamic Image',
        result: 'Rejected',
        resultTone: 'danger',
        time: '4m ago',
      },
      {
        id: '576460752307176511',
        summary: 'Apolaki Game Flex — 12 Games of Christmas',
        workflow: 'Dynamic Video',
        result: 'Approved',
        resultTone: 'success',
        time: '9m ago',
      },
      {
        id: '8935141660709830536',
        summary: 'Nickname review: CasinoRoyale08',
        workflow: 'Nickname',
        result: 'Approved',
        resultTone: 'success',
        time: '15m ago',
      },
      {
        id: '5188146770738505390',
        summary: 'Community comment image — Tuesday check-in',
        workflow: 'Comment Image',
        result: 'Approved',
        resultTone: 'success',
        time: '23m ago',
      },
      {
        id: '5476377146886276419',
        summary: 'Text post flagged as low-quality meaningless',
        workflow: 'Dynamic Text',
        result: 'Rejected',
        resultTone: 'danger',
        time: '31m ago',
      },
    ],

    moderationQueue: [
      {
        id: '576460752307176511',
        tenant: 'BP',
        contentType: 'dynamic_video',
        queueType: 'dynamic_video',
        title: 'Apolaki Game Flex',
        excerpt: "It's Day 9 of our 12 Games of Christmas\n#12GamesOfChristmas\n#Apolaki",
        createdBy: 'bingoplus31ui2h',
        createdTime: '2026-12-22 07:33:00',
        mediaCount: 1,
        mediaUrls: [],
        contentLevel: 2,
        remarks: 'GR',
      },
      {
        id: '4323455642279401692',
        tenant: 'BP',
        contentType: 'dynamic_image',
        queueType: 'dynamic_image',
        title: 'Win mo flex mo',
        excerpt: 'Tara laro mga ka-BP! {hashtag:WinMoFlexMo_864691128455555248} {hashtag:Apolaki_864691128455555248}',
        createdBy: 'bingoplusqx96anx',
        nickname: 'MaritesLucky',
        accountType: 'Official',
        userBadge: 'VIP 3',
        userAvatar: 'assets/demo_avatar.jpg',
        createdTime: '2026-12-22 14:25:03',
        mediaCount: 2,
        mediaUrls: ['assets/demo_game_post_1.jpg', 'assets/demo_game_post_2.jpg'],
        contentLevel: 2,
        remarks: '',
      },
      {
        id: '5476377146886276419',
        tenant: 'BP',
        contentType: 'dynamic_text',
        queueType: 'dynamic_text',
        title: 'Quick feed test post',
        excerpt: 'hhhhugfufghgffuff — checking if keyboard spam triggers low-quality filter.',
        createdBy: 'bingoplusu6vet2',
        accountType: 'UGC',
        createdTime: '2026-12-22 13:46:42',
        mediaCount: 0,
        mediaUrls: [],
        contentLevel: 0,
        remarks: '',
      },
      {
        id: '5188146770738505390',
        tenant: 'BP',
        contentType: 'comment_image',
        queueType: 'comment_image',
        title: '',
        excerpt: 'Ang saya ng tuesday ko tamang higa lang tamang pindot sa cp hooorayyy!',
        createdBy: 'lp3c2z04d',
        accountType: 'UGC',
        createdTime: '2026-12-22 22:55:59',
        mediaCount: 1,
        mediaUrls: ['assets/demo_game_post_2.jpg'],
        contentLevel: 1,
        remarks: '',
      },
      {
        id: '6917529027648770651',
        tenant: 'BP',
        contentType: 'comment_text',
        queueType: 'comment_text',
        title: '',
        excerpt: 'Sali sa mga events dito sa community ka-Buenas!',
        createdBy: 'lpdts6by',
        accountType: 'UGC',
        createdTime: '2026-12-22 09:26:08',
        mediaCount: 0,
        mediaUrls: [],
        contentLevel: 1,
        remarks: '',
      },
      {
        id: '2882303761523857900',
        tenant: 'BP',
        contentType: 'avatar',
        queueType: 'avatar',
        title: 'Avatar Upload #2882303761523857900',
        excerpt: '',
        createdBy: 'jtabb552',
        accountType: 'UGC',
        userAvatar: 'assets/demo_avatar.jpg',
        createdTime: '2026-12-22 15:47:01',
        mediaCount: 1,
        mediaUrls: ['assets/demo_avatar.jpg'],
        contentLevel: 1,
        remarks: '',
      },
      {
        id: '8935141660709830536',
        tenant: 'BP',
        contentType: 'nickname',
        queueType: 'nickname',
        title: 'CasinoRoyale08',
        excerpt: 'CasinoRoyale08',
        createdBy: 'bingoplusc1t2h3',
        createdTime: '2026-12-22 07:00:44',
        mediaCount: 0,
        mediaUrls: [],
        contentLevel: 1,
        remarks: '',
      },
      {
        id: 'PRF-7301',
        tenant: 'BP',
        contentType: 'profile',
        queueType: 'profile',
        title: 'Profile bio update',
        excerpt: 'Casual streamer every Fri–Sun 8PM PHT. Team Manila Aces. Drop a hello in community chat!',
        createdBy: 'player_marco88',
        createdTime: '2026-12-22 11:20:00',
        mediaCount: 0,
        mediaUrls: [],
        contentLevel: 1,
        remarks: '',
      },
      {
        id: 'GRV-8401',
        tenant: 'BP',
        contentType: 'game_review',
        queueType: 'game_review',
        title: 'Pacman Color Game — Smooth mobile controls',
        excerpt: 'Fast loading on older Android phones and clear round animations. Would love a dark-mode lobby toggle.',
        createdBy: 'gp5pr5x4',
        createdTime: '2026-12-22 18:54:33',
        mediaCount: 0,
        mediaUrls: [],
        contentLevel: 2,
        remarks: '',
      },
    ],

    taggingQueue: [
      {
        id: 'TAG-9101',
        tenant: 'BP',
        contentType: 'dynamic_video',
        queueType: 'dynamic_video',
        rawTitle: 'Highlight Reel: 12 Games of Christmas Finals',
        title: 'Highlight Reel: 12 Games of Christmas Finals',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'video_studio_ph',
        createdTime: '2026-12-22 14:15:00',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'michelle.t@',
        auditTime: '2026-12-22 14:22:00',
        remarks: 'GR',
        excerpt:
          '{hashtag:12GamesOfChristmas_4899916394579519666} 60-second recap reel featuring top community winners and event highlights.',
        sourceTags: ['event_highlight'],
        suggestedTags: ['event_highlight', '#12GamesOfChristmas', 'Gaming', 'Community Event', 'Brand Safe'],
        selectedTags: ['event_highlight', 'Community Event'],
        isTagged: false,
      },
      {
        id: 'TAG-9104',
        tenant: 'BP',
        contentType: 'dynamic_image',
        queueType: 'dynamic_image',
        rawTitle: 'Paldo lahat — Weekend Community Screenshot',
        title: 'Paldo lahat — Weekend Community Screenshot',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'bingoplusywrw6c',
        createdTime: '2026-12-22 22:08:49',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '4035225266123994417',
        contentLevel: 3,
        auditor: 'johnk.p@',
        auditTime: '2026-12-22 22:12:46',
        remarks: 'Labelled - Moderator',
        excerpt: 'Sana pumaldo! Sharing tonight’s leaderboard screenshot with the community squad.',
        sourceTags: ['share_link'],
        suggestedTags: ['share_link', 'Gaming', 'Brand Safe', 'User Discussion', 'Community Event'],
        selectedTags: ['share_link', 'Gaming'],
        isTagged: false,
      },
      {
        id: 'TAG-9106',
        tenant: 'BP',
        contentType: 'dynamic_text',
        queueType: 'dynamic_text',
        rawTitle: 'Community Holiday Event Check-In',
        title: 'Community Holiday Event Check-In',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'community_user04',
        createdTime: '2026-12-22 18:40:09',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'katrine.b@',
        auditTime: '2026-12-22 18:45:00',
        remarks: 'Labelled - System',
        excerpt:
          '{hashtag:BetterCareEveryDay_6052837899186276625} Excited to join tonight’s community challenge with everyone!',
        sourceTags: [],
        suggestedTags: ['#BetterCareEveryDay', 'Community Event', 'Gaming', 'Brand Safe', 'Low Effort'],
        selectedTags: ['Community Event'],
        isTagged: false,
      },
      {
        id: 'TAG-9107',
        tenant: 'BP',
        contentType: 'comment_image',
        queueType: 'comment_image',
        rawTitle: 'Comment Image — Event Flex Photo',
        title: 'Comment Image — Event Flex Photo',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'lp3c2z04d',
        createdTime: '2026-12-22 22:55:59',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'mark.b@',
        auditTime: '',
        remarks: '',
        excerpt: 'Tuesday evening community celebration reply photo.',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Community Event', 'User Discussion', 'Gaming'],
        selectedTags: ['Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9109',
        tenant: 'BP',
        contentType: 'comment_text',
        queueType: 'comment_text',
        rawTitle: 'Comment Reply — Community Welcome',
        title: 'Comment Reply — Community Welcome',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'lpdts6by',
        createdTime: '2026-12-22 09:26:08',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'flerida.r@',
        auditTime: '',
        remarks: '',
        excerpt: 'Sali sa mga events dito sa community ka-Buenas!',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Community Event', 'User Discussion'],
        selectedTags: ['Community Event'],
        isTagged: false,
      },
      {
        id: 'TAG-9108',
        tenant: 'BP',
        contentType: 'avatar',
        queueType: 'avatar',
        rawTitle: 'Avatar Submission — Festive Mascot Icon',
        title: 'Avatar Submission — Festive Mascot Icon',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'player_celine22',
        createdTime: '2026-12-22 16:12:04',
        mediaCount: 1,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'alwin.b@',
        auditTime: '2026-12-22 16:14:20',
        remarks: 'Labelled - System',
        excerpt: 'Custom illustrated avatar uploaded for seasonal profile badge theme.',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Illustrated Avatar', 'Seasonal Theme', 'All Ages'],
        selectedTags: ['Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9110',
        tenant: 'BP',
        contentType: 'nickname',
        queueType: 'nickname',
        rawTitle: 'Mayari_Champ_PH',
        title: 'Mayari_Champ_PH',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'bingoplus5f02hi',
        createdTime: '2026-12-22 19:20:17',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 1,
        auditor: 'alwin.b@',
        auditTime: '2026-12-22 19:20:47',
        remarks: 'Labelled - Moderator',
        excerpt: 'Mayari_Champ_PH',
        sourceTags: [],
        suggestedTags: ['Brand Safe', 'Regional PH', 'Gaming', 'Event Reference'],
        selectedTags: ['Brand Safe', 'Regional PH'],
        isTagged: false,
      },
      {
        id: 'TAG-9112',
        tenant: 'BP',
        contentType: 'profile',
        queueType: 'profile',
        rawTitle: 'Profile Bio — Creator Community Host',
        title: 'Profile Bio — Creator Community Host',
        format: 'Content Writer',
        creatorType: 'Content Writer',
        createdBy: 'host_marissa',
        createdTime: '2026-12-22 11:05:33',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'jeann.h@',
        auditTime: '2026-12-22 11:10:02',
        remarks: 'Labelled - Moderator',
        excerpt: 'Verified creator profile bio highlighting weekly livestream trivia nights and community Q&A sessions.',
        sourceTags: [],
        suggestedTags: ['Verified Creator', 'Community Event', 'Brand Safe', 'Promotional'],
        selectedTags: ['Verified Creator', 'Brand Safe'],
        isTagged: false,
      },
      {
        id: 'TAG-9114',
        tenant: 'BP',
        contentType: 'game_review',
        queueType: 'game_review',
        rawTitle: 'Review: Pacman Color Game — Smooth mobile controls',
        title: 'Review: Pacman Color Game — Smooth mobile controls',
        format: 'UGC',
        creatorType: 'UGC',
        createdBy: 'gp5pr5x4',
        createdTime: '2026-12-22 18:54:33',
        mediaCount: 0,
        mediaUrls: [],
        postUrl: '',
        configurationId: '0',
        contentLevel: 2,
        auditor: 'katrine.b@',
        auditTime: '2026-12-22 18:55:23',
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
        queueType: 'dynamic_video',
        workflow: 'Moderation',
        yourDecision: 'Approved (No Violation)',
        qaVerdict: 'Rejected — Betting Advertising',
        status: 'Calibration',
        acknowledged: false,
        note: 'Video overlays containing third-party wallet handles must be rejected under betting advertising.',
      },
      {
        id: 'QA-324',
        queueType: 'dynamic_video',
        workflow: 'Content Tagging',
        yourDecision: 'Gaming, Community Event, Brand Safe',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Accurate event taxonomy and suitability level.',
      },
      {
        id: 'QA-323',
        queueType: 'dynamic_image',
        workflow: 'Moderation',
        yourDecision: 'Rejected (contact details)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Properly flagged unredacted QR payment screenshot.',
      },
      {
        id: 'QA-321',
        queueType: 'comment_image',
        workflow: 'Moderation',
        yourDecision: 'Approved (No Violation)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Safe community check-in image.',
      },
      {
        id: 'QA-320',
        queueType: 'comment_text',
        workflow: 'Moderation',
        yourDecision: 'Rejected (marketing advertising)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Accurately removed unsolicited affiliate link reply.',
      },
      {
        id: 'QA-319',
        queueType: 'dynamic_text',
        workflow: 'Moderation',
        yourDecision: 'Approved (Safe)',
        qaVerdict: 'Rejected — low-quality meaningless',
        status: 'Calibration',
        acknowledged: false,
        note: 'Keyboard-smash posts with no coherent text should be marked low-quality meaningless.',
      },
      {
        id: 'QA-317',
        queueType: 'avatar',
        workflow: 'Moderation',
        yourDecision: 'Rejected (impersonation)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Correctly identified spoofed admin badge avatar.',
      },
      {
        id: 'QA-316',
        queueType: 'nickname',
        workflow: 'Moderation',
        yourDecision: 'Approved (No Violation)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Clean display handle verified.',
      },
      {
        id: 'QA-315',
        queueType: 'profile',
        workflow: 'Moderation',
        yourDecision: 'Escalated (Off-Platform Link)',
        qaVerdict: 'Exact Match',
        status: 'Match',
        acknowledged: true,
        note: 'Properly routed bio solicitation to Risk.',
      },
      {
        id: 'QA-314',
        queueType: 'game_review',
        workflow: 'Moderation',
        yourDecision: 'Approved (Constructive Critique)',
        qaVerdict: 'Calibration — Negative Reviews',
        status: 'Calibration',
        acknowledged: false,
        note: 'Reviews targeting individual staff members should be removed under personal attacks.',
      },
    ],
  };

  /* ========================================================================
     Dynamic Queue Registry & Utilities
     ======================================================================== */

  function ensureQueueType(queueId) {
    if (!queueId) return QUEUE_TYPES[0];
    let existing = QUEUE_TYPES.find((q) => q.id === queueId);
    if (!existing) {
      const pretty = queueId
        .split(/[_-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      existing = {
        id: queueId,
        name: `${pretty} Moderation`,
        category: 'Uploaded Queue',
        description: `Items automatically distributed for content_type "${queueId}".`,
        slaTarget: '15m SLA',
      };
      QUEUE_TYPES.push(existing);
      populateQueueSelects();
    }
    return existing;
  }

  function getQueueMeta(queueId) {
    if (!queueId) return null;
    return QUEUE_TYPES.find((q) => q.id === queueId) || ensureQueueType(queueId);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatPostContent(rawText) {
    const escaped = escapeHtml(rawText || '');
    return escaped
      .replace(/\{hashtag:([^_}\s]+)(?:_\d+)?\}/g, '<span class="content-hashtag">#$1</span>')
      .replace(
        /#&amp;(https?:\/\/[^#\s]+)#&amp;/g,
        '<a class="content-share-link" href="$1" target="_blank" rel="noopener noreferrer">Shared Link &#8599;</a>'
      )
      .replace(/\n/g, '<br />');
  }

  function formatElapsed(startMs) {
    if (!startMs) return '00:00';
    const sec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatSqlTimestamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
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
      if (sel) {
        const prev = sel.value;
        sel.innerHTML = optionsHtml;
        if (prev && QUEUE_TYPES.some((q) => q.id === prev)) sel.value = prev;
      }
    });

    const uploadQueueSel = document.getElementById('upload-target-queue');
    if (uploadQueueSel) {
      const prev = uploadQueueSel.value || 'auto';
      uploadQueueSel.innerHTML = `<option value="auto">Auto-distribute by content_type</option>${optionsHtml}`;
      uploadQueueSel.value = prev;
    }
  }

  /* ========================================================================
     Shared Content-Type Visual Renderer (Media, Video, Avatar, Nickname, Text)
     ======================================================================== */

  function renderContentCanvas(item) {
    const type = item.queueType || item.contentType;
    const blocks = [];

    if (type === 'nickname') {
      const nick = item.excerpt || item.title || '(Empty nickname)';
      blocks.push(`
        <div>
          <div class="meta-box-label" style="margin-bottom: 6px;">Submitted Nickname</div>
          <div class="nickname-spotlight">
            <div class="nickname-spotlight-value">${escapeHtml(nick)}</div>
          </div>
        </div>
      `);
      return blocks.join('');
    }

    if (type === 'avatar') {
      const url = item.mediaUrls?.[0] || '';
      if (url) {
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 8px;">Avatar Preview (Circle Crop &amp; Full Frame)</div>
            <div class="avatar-spotlight">
              <img class="avatar-preview-circle" src="${escapeHtml(url)}" alt="Avatar circular preview" onerror="this.style.opacity='0.3'" />
              <img class="avatar-preview-square" src="${escapeHtml(url)}" alt="Avatar square preview" onerror="this.style.opacity='0.3'" />
              <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0;">
                <span style="font-size: 13px; font-weight: 600;">User Avatar Asset</span>
                <a class="post-link-btn mono" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Open full image &#8599;</a>
              </div>
            </div>
          </div>
        `);
      } else {
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 6px;">Avatar Preview</div>
            <div class="content-excerpt">Upload your dataset with <code>media_urls</code> to inspect live avatar images here.</div>
          </div>
        `);
      }
      if (item.excerpt) {
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 6px;">Caption / Notes</div>
            <div class="content-excerpt">${formatPostContent(item.excerpt)}</div>
          </div>
        `);
      }
      return blocks.join('');
    }

    if (item.rawTitle || (item.title && type !== 'comment_text' && type !== 'comment_image')) {
      const displayHeading = item.rawTitle || item.title;
      if (displayHeading && displayHeading !== item.excerpt) {
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 4px;">Title</div>
            <div style="font-size: 16px; font-weight: 700; color: var(--ink-primary);">${escapeHtml(displayHeading)}</div>
          </div>
        `);
      }
    }

    if (item.excerpt) {
      blocks.push(`
        <div>
          <div class="meta-box-label" style="margin-bottom: 6px;">Content</div>
          <div class="content-excerpt">${formatPostContent(item.excerpt)}</div>
        </div>
      `);
    } else if (!item.mediaUrls || item.mediaUrls.length === 0) {
      blocks.push(`
        <div>
          <div class="meta-box-label" style="margin-bottom: 6px;">Content</div>
          <div class="content-excerpt" style="color: var(--ink-muted);">(No text body provided)</div>
        </div>
      `);
    }

    if (item.mediaUrls && item.mediaUrls.length > 0) {
      if (type === 'dynamic_video' || item.mediaUrls.some((u) => /\.(m3u8|mp4|mov|webm)(\?|$)/i.test(u))) {
        const videoUrl = item.mediaUrls[0];
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 8px;">Video Asset (${item.mediaCount || item.mediaUrls.length})</div>
            <div class="video-preview-box">
              <video controls preload="metadata" src="${escapeHtml(videoUrl)}"></video>
              <div class="video-preview-foot">
                <span class="mono" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 72%;">${escapeHtml(videoUrl)}</span>
                <a class="post-link-btn" href="${escapeHtml(videoUrl)}" target="_blank" rel="noopener noreferrer">Open Video Stream &#8599;</a>
              </div>
            </div>
          </div>
        `);
      } else {
        blocks.push(`
          <div>
            <div class="meta-box-label" style="margin-bottom: 8px;">Attached Media (${item.mediaCount || item.mediaUrls.length})</div>
            <div class="media-gallery-large">
              ${item.mediaUrls
                .map(
                  (url, i) => `
                <a class="media-card-large" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(url)}">
                  <img src="${escapeHtml(url)}" alt="Media attachment ${i + 1}" loading="lazy" onerror="this.style.opacity='0.25'" />
                  <div class="media-card-foot">
                    <span class="mono">Image ${i + 1}</span>
                    <span style="color: var(--accent-primary); font-weight: 600;">Open &#8599;</span>
                  </div>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        `);
      }
    }

    return blocks.join('');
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

    const pageEl = document.querySelector('.page-content');
    if (pageEl) {
      pageEl.classList.toggle('is-mod-wide', state.activeTab === 'moderation' && Boolean(state.selectedModQueue));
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
      let ctaLabel = 'Start Queue';

      if (tabKind === 'moderation') {
        const items = state.moderationQueue.filter((i) => i.queueType === q.id);
        const done = state.moderatedResults.filter((r) => r.queueType === q.id).length;
        badgeText = `${items.length.toLocaleString()} pending`;
        badgeClass = items.length === 0 ? 'is-empty' : '';
        footMeta = done > 0 ? `${done.toLocaleString()} done · ${q.id}` : `type: ${q.id}`;
        ctaLabel = 'Moderate';
      } else if (tabKind === 'content-tagging') {
        const allItems = state.taggingQueue.filter((i) => i.queueType === q.id);
        const untagged = allItems.filter((i) => !i.isTagged).length;
        const tagged = allItems.length - untagged;
        badgeText = `${untagged.toLocaleString()} untagged`;
        badgeClass = untagged === 0 ? 'is-empty' : '';
        footMeta = `${tagged.toLocaleString()} / ${allItems.length.toLocaleString()} tagged`;
        ctaLabel = 'Tag Queue';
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
     Moderation Tab — 1-at-a-Time Workstation
     ======================================================================== */

  function selectModerationQueue(queueId) {
    state.selectedModQueue = queueId;
    resetModDraft();
    state.modTaskStartTime = Date.now();
    state.modTaskStartStamp = formatSqlTimestamp();
    renderModeration();
    updateBreadcrumb();
  }

  function resetModDraft() {
    state.draftDecision = '';
    state.draftViolationTag = '';
    state.draftRemarkCode = '';
    state.draftRemarkNote = '';
    state.modMediaIndex = 0;
  }

  function getActiveModerationItem() {
    if (!state.selectedModQueue) return null;
    return state.moderationQueue.find((item) => item.queueType === state.selectedModQueue) || null;
  }

  function renderModLobbyBanner() {
    const banner = document.getElementById('mod-lobby-batch-banner');
    if (!banner) return;
    if (!state.uploadedModBatch) {
      banner.hidden = true;
      return;
    }
    banner.hidden = false;
    const activeQueues = new Set(state.moderationQueue.map((i) => i.queueType)).size;
    document.getElementById('mod-lobby-file-name').textContent = state.uploadedModBatch.fileName;
    document.getElementById('mod-lobby-summary').textContent =
      `${state.moderationQueue.length.toLocaleString()} pending across ${activeQueues} content_type queue${activeQueues === 1 ? '' : 's'}`;
    document.getElementById('mod-lobby-progress').textContent =
      `${state.moderatedResults.length.toLocaleString()} moderated`;
  }

  function renderModMediaColumn(active) {
    const urls = active.mediaUrls || [];
    const total = urls.length;
    const type = active.queueType || active.contentType;

    if (total === 0) {
      return `
        <section class="mod-col" aria-label="Media Preview">
          <div class="mod-panel-head">
            <div class="mod-panel-head-left">
              <span class="mod-panel-label">Media</span>
              <span class="mod-panel-count">0 items</span>
            </div>
            <div class="mod-carousel-controls">
              <button class="mod-icon-btn" type="button" disabled aria-label="Previous media">&lsaquo;</button>
              <button class="mod-icon-btn" type="button" disabled aria-label="Next media">&rsaquo;</button>
            </div>
          </div>
          <div class="mod-media-body">
            <div class="mod-media-stage">
              <div class="mod-media-empty">
                <div class="mod-media-empty-title">No media attached</div>
                <div>${type === 'nickname' ? 'Inspect the submitted nickname in the Text panel.' : 'This submission contains text only — inspect the Text panel.'}</div>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    const idx = Math.max(0, Math.min(state.modMediaIndex, total - 1));
    state.modMediaIndex = idx;
    const currentUrl = urls[idx];
    const isVideo = type === 'dynamic_video' || /\.(m3u8|mp4|mov|webm)(\?|$)/i.test(currentUrl);
    const isAvatar = type === 'avatar';

    let stageContent = '';
    let darkClass = 'has-dark-canvas';

    if (isVideo) {
      stageContent = `<video controls preload="metadata" src="${escapeHtml(currentUrl)}"></video>`;
    } else if (isAvatar) {
      darkClass = '';
      stageContent = `
        <div class="mod-avatar-stage-pair">
          <div class="mod-avatar-stage-item">
            <img class="avatar-preview-circle" src="${escapeHtml(currentUrl)}" alt="Avatar circle crop" onerror="this.style.opacity='0.3'" />
            <span>Circle Crop</span>
          </div>
          <div class="mod-avatar-stage-item">
            <img class="avatar-preview-square" src="${escapeHtml(currentUrl)}" alt="Avatar full image" onerror="this.style.opacity='0.3'" />
            <span>Full Frame</span>
          </div>
        </div>
      `;
    } else {
      stageContent = `<img src="${escapeHtml(currentUrl)}" alt="Media item ${idx + 1} of ${total}" onerror="this.style.opacity='0.3'" />`;
    }

    const thumbStripHtml =
      total > 1
        ? `
        <div class="mod-thumb-strip" role="listbox" aria-label="Media thumbnails">
          ${urls
            .map(
              (url, i) => `
            <button class="mod-thumb-btn ${i === idx ? 'is-active' : ''}" data-media-idx="${i}" type="button" aria-label="View media #${i + 1}">
              <img src="${escapeHtml(url)}" alt="Thumbnail ${i + 1}" loading="lazy" onerror="this.style.opacity='0.25'" />
              <span class="mod-thumb-num">#${i + 1}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `
        : '';

    return `
      <section class="mod-col" aria-label="Media Preview">
        <div class="mod-panel-head">
          <div class="mod-panel-head-left">
            <span class="mod-panel-label">Media</span>
            <span class="mod-panel-count">${idx + 1} / ${total} ${total === 1 ? 'item' : 'items'}</span>
          </div>
          <div class="mod-carousel-controls">
            <button class="mod-icon-btn" data-media-step="-1" type="button" ${idx <= 0 ? 'disabled' : ''} aria-label="Previous media">&lsaquo;</button>
            <button class="mod-icon-btn" data-media-step="1" type="button" ${idx >= total - 1 ? 'disabled' : ''} aria-label="Next media">&rsaquo;</button>
          </div>
        </div>
        <div class="mod-media-body">
          <div class="mod-media-stage ${darkClass}">
            <span class="mod-media-index-tag">#${idx + 1}</span>
            <a class="mod-media-open-link" href="${escapeHtml(currentUrl)}" target="_blank" rel="noopener noreferrer">Open &#8599;</a>
            ${stageContent}
          </div>
          ${thumbStripHtml}
        </div>
      </section>
    `;
  }

  function renderModeration() {
    const selectorEl = document.getElementById('mod-queue-selector');
    const workspaceEl = document.getElementById('mod-workspace');
    if (!selectorEl || !workspaceEl) return;

    renderModLobbyBanner();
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
    const switchEl = document.getElementById('mod-queue-switch');
    if (switchEl) switchEl.value = state.selectedModQueue;

    const remainingInQueue = state.moderationQueue.filter((i) => i.queueType === state.selectedModQueue).length;
    const completedInQueue = state.moderatedResults.filter((r) => r.queueType === state.selectedModQueue).length;

    document.getElementById('mod-queue-counter').textContent = `${remainingInQueue.toLocaleString()} remaining`;
    document.getElementById('mod-completed-counter').textContent = `${completedInQueue.toLocaleString()} completed`;

    const inspectorEl = document.getElementById('mod-inspector');
    if (!inspectorEl) return;

    const active = getActiveModerationItem();
    if (!active) {
      state.modTaskStartTime = null;
      state.modTaskStartStamp = '';
      document.getElementById('mod-task-timer').textContent = '00:00';
      inspectorEl.innerHTML = `
        <div class="inspector-card empty-state" style="padding: 56px 24px;">
          <h3>${escapeHtml(meta?.name || 'Queue')} is complete</h3>
          <p>All pending items in this queue have been moderated. Switch queues, export your CSV, or upload a new dataset.</p>
          <div style="margin-top: 16px; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
            <button class="btn btn-secondary btn-sm" id="mod-empty-back-btn" type="button">&larr; Back to All Queues</button>
            <button class="btn btn-primary btn-sm" id="mod-empty-export-btn" type="button">Export Moderated CSV</button>
          </div>
        </div>
      `;
      return;
    }

    if (!state.modTaskStartTime) {
      state.modTaskStartTime = Date.now();
      state.modTaskStartStamp = formatSqlTimestamp();
    }
    const elapsedText = formatElapsed(state.modTaskStartTime);
    document.getElementById('mod-task-timer').textContent = elapsedText;

    const type = active.queueType || active.contentType;
    const userInitials = (active.createdBy || 'U').slice(0, 2).toUpperCase();
    const avatarHtml = active.userAvatar
      ? `<img class="mod-user-avatar-sm" src="${escapeHtml(active.userAvatar)}" alt="User avatar" onerror="this.style.display='none'" />`
      : `<div class="mod-user-avatar-fallback">${escapeHtml(userInitials)}</div>`;

    const displayTitle = active.rawTitle || (type !== 'nickname' && type !== 'avatar' && type !== 'comment_text' && type !== 'comment_image' ? active.title : '');
    const displayContent = active.excerpt || '';

    const textFieldsHtml =
      type === 'nickname'
        ? `
        <div class="mod-text-field">
          <span class="mod-text-field-label">Nickname</span>
          <div class="mod-text-box is-nickname">${escapeHtml(displayContent || active.title || '(Empty)')}</div>
        </div>
      `
        : `
        <div class="mod-text-field">
          <span class="mod-text-field-label">Title</span>
          <div class="mod-text-box ${displayTitle ? '' : 'is-empty'}">${displayTitle ? escapeHtml(displayTitle) : 'No title'}</div>
        </div>
        <div class="mod-text-field">
          <span class="mod-text-field-label">Content</span>
          <div class="mod-text-box is-content ${displayContent ? '' : 'is-empty'}">${displayContent ? formatPostContent(displayContent) : 'No text content'}</div>
        </div>
      `;

    const violationPickerHtml =
      state.draftDecision === 'reject'
        ? `
        <div class="mod-violation-section">
          <div class="meta-box-label">Violation Tag (Required)</div>
          <div class="mod-violation-list">
            ${VIOLATION_TAGS.map((tag) => {
              const isSelected = state.draftViolationTag === tag;
              return `<button class="violation-chip ${isSelected ? 'is-selected' : ''}" data-select-violation="${escapeHtml(tag)}" type="button">${isSelected ? '✓ ' : ''}${escapeHtml(tag)}</button>`;
            }).join('')}
          </div>
        </div>
      `
        : '';

    inspectorEl.innerHTML = `
      <div class="mod-desk">
        <!-- Column 1: Content Info / User Info / Moderation Info -->
        <aside class="mod-col mod-info-rail" aria-label="Item Metadata">
          <div class="mod-info-card">
            <h3 class="mod-info-card-title">Content Info</h3>
            <div class="mod-kv-list">
              <div class="mod-kv-row">
                <span class="mod-kv-label">Content ID:</span>
                <span class="mod-kv-val mono">${escapeHtml(active.id)}</span>
              </div>
              <div class="mod-kv-row">
                <span class="mod-kv-label">Published Time:</span>
                <span class="mod-kv-val mono">${escapeHtml(active.createdTime || '—')}</span>
              </div>
              <div class="mod-kv-row">
                <span class="mod-kv-label">Content Type:</span>
                <span class="mod-kv-val">${escapeHtml(active.contentType || active.queueType)}</span>
              </div>
              ${
                active.tenant
                  ? `<div class="mod-kv-row"><span class="mod-kv-label">Tenant:</span><span class="mod-kv-val mono">${escapeHtml(active.tenant)}</span></div>`
                  : ''
              }
              <div class="mod-kv-row">
                <span class="mod-kv-label">Content Level:</span>
                <span class="mod-kv-val mono">Level ${active.contentLevel ?? 0}</span>
              </div>
            </div>
          </div>

          <div class="mod-info-card">
            <h3 class="mod-info-card-title">User Info</h3>
            <div class="mod-kv-list">
              <div class="mod-kv-row">
                <span class="mod-kv-label">Username:</span>
                <span class="mod-kv-val mono">${escapeHtml(active.createdBy || '—')}</span>
              </div>
              ${
                active.nickname
                  ? `<div class="mod-kv-row"><span class="mod-kv-label">Nickname:</span><span class="mod-kv-val">${escapeHtml(active.nickname)}</span></div>`
                  : ''
              }
              ${
                active.userBadge
                  ? `<div class="mod-kv-row"><span class="mod-kv-label">Badge Level:</span><span class="mod-kv-val"><span class="mod-badge-vip">${escapeHtml(active.userBadge)}</span></span></div>`
                  : ''
              }
              <div class="mod-kv-row">
                <span class="mod-kv-label">Account Type:</span>
                <span class="mod-kv-val"><span class="mod-badge-acct">${escapeHtml(active.accountType || active.creatorType || 'UGC')}</span></span>
              </div>
              <div class="mod-kv-row">
                <span class="mod-kv-label">Avatar:</span>
                <span class="mod-kv-val">${avatarHtml}</span>
              </div>
            </div>
          </div>

          <div class="mod-info-card">
            <h3 class="mod-info-card-title">Moderation Info</h3>
            <div class="mod-kv-list">
              <div class="mod-kv-row">
                <span class="mod-kv-label">Reviewer Name:</span>
                <span class="mod-kv-val mono">jordan.m@</span>
              </div>
              <div class="mod-kv-row">
                <span class="mod-kv-label">Review Start:</span>
                <span class="mod-kv-val mono">${escapeHtml(state.modTaskStartStamp || '—')}</span>
              </div>
              <div class="mod-kv-row">
                <span class="mod-kv-label">Handle Time:</span>
                <span id="mod-info-timer" class="mod-kv-val mono">${elapsedText}</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- Column 2: Media Viewer & Filmstrip -->
        ${renderModMediaColumn(active)}

        <!-- Column 3: Text Panel -->
        <section class="mod-col" aria-label="Text Content">
          <div class="mod-panel-head">
            <div class="mod-panel-head-left">
              <span class="mod-panel-label">Text</span>
            </div>
            ${
              active.postUrl
                ? `<a class="post-link-btn" href="${escapeHtml(active.postUrl)}" target="_blank" rel="noopener noreferrer">Original Post &#8599;</a>`
                : ''
            }
          </div>
          <div class="mod-text-body">
            ${textFieldsHtml}
          </div>
        </section>

        <!-- Column 4: Moderation Decision Rail -->
        <aside class="mod-col mod-decision-rail" aria-label="Moderation Decision">
          <div class="mod-decision-top">
            <h3 class="mod-decision-title">Moderation Decision</h3>
            <div class="mod-radio-group" role="radiogroup" aria-label="Moderation decision">
              <label class="mod-radio-card ${state.draftDecision === 'approve' ? 'is-selected-approve' : ''}">
                <span class="mod-radio-left">
                  <input type="radio" name="mod-decision" value="approve" ${state.draftDecision === 'approve' ? 'checked' : ''} />
                  <span>Approve</span>
                </span>
                <span class="kbd">A</span>
              </label>

              <label class="mod-radio-card ${state.draftDecision === 'reject' ? 'is-selected-reject' : ''}">
                <span class="mod-radio-left">
                  <input type="radio" name="mod-decision" value="reject" ${state.draftDecision === 'reject' ? 'checked' : ''} />
                  <span>Reject</span>
                </span>
                <span class="kbd">R</span>
              </label>

              <label class="mod-radio-card ${state.draftDecision === 'escalate' ? 'is-selected-escalate' : ''}">
                <span class="mod-radio-left">
                  <input type="radio" name="mod-decision" value="escalate" ${state.draftDecision === 'escalate' ? 'checked' : ''} />
                  <span>Escalate</span>
                </span>
                <span class="kbd">E</span>
              </label>
            </div>

            ${violationPickerHtml}
          </div>

          <div class="mod-decision-bottom">
            <div class="mod-decision-title" style="font-size: 12.5px;">Remark</div>
            <div class="remark-row">
              ${REMARK_CODES.map((code) => {
                const isSel = state.draftRemarkCode === code;
                return `<button class="remark-chip ${isSel ? 'is-selected' : ''}" data-select-remark="${code}" type="button">${code}</button>`;
              }).join('')}
            </div>
            <textarea id="mod-remark-input" class="mod-remark-textarea" placeholder="Optional moderator note...">${escapeHtml(state.draftRemarkNote)}</textarea>
            <div class="mod-submit-row">
              <button class="btn btn-submit-exit" data-mod-submit="exit" type="button">Submit &amp; Exit</button>
              <button class="btn btn-submit-next" data-mod-submit="next" type="button">Submit &amp; Next</button>
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function handleModerationSubmit(mode = 'next') {
    const active = getActiveModerationItem();
    if (!active) return;

    const noteInput = document.getElementById('mod-remark-input');
    if (noteInput) state.draftRemarkNote = noteInput.value.trim();

    const decision = state.draftDecision;
    if (!decision) {
      showToast('Select Approve, Reject, or Escalate before submitting.');
      return;
    }

    if (decision === 'reject' && !state.draftViolationTag) {
      showToast('Select a violation tag before rejecting.');
      return;
    }

    const idx = state.moderationQueue.findIndex((i) => i.id === active.id && i.queueType === active.queueType);
    if (idx === -1) return;
    const [resolved] = state.moderationQueue.splice(idx, 1);

    const handleSec = state.modTaskStartTime
      ? Math.max(1, Math.round((Date.now() - state.modTaskStartTime) / 1000))
      : 1;

    const selectedTag = decision === 'approve' ? 'no violation' : state.draftViolationTag || 'escalated review';
    const remarkParts = [state.draftRemarkCode, state.draftRemarkNote].filter(Boolean);
    const finalRemark = remarkParts.join(' — ');

    state.moderatedResults.push({
      ...resolved,
      auditStatus: decision,
      auditorSelectedTag: selectedTag,
      auditRemark: finalRemark,
      handlingTime: handleSec,
      auditTime: formatSqlTimestamp(),
      auditor: 'jordan.m@',
    });

    const queueName = getQueueMeta(resolved.queueType)?.name.replace(/ Moderation$/, '') || resolved.queueType;
    const toneMap = { approve: 'success', reject: 'danger', escalate: 'warning' };
    const labelMap = { approve: 'Approved', reject: 'Rejected', escalate: 'Escalated' };

    state.sessionModeratedDelta += 1;
    state.recentActivity.unshift({
      id: resolved.id,
      summary: resolved.title || resolved.excerpt || resolved.id,
      workflow: queueName,
      result: labelMap[decision],
      resultTone: toneMap[decision],
      time: 'Just now',
    });

    showToast(`${resolved.id} · ${labelMap[decision]} (${handleSec}s)`);

    resetModDraft();
    if (mode === 'exit') {
      state.selectedModQueue = null;
      state.modTaskStartTime = null;
      state.modTaskStartStamp = '';
    } else {
      state.modTaskStartTime = Date.now();
      state.modTaskStartStamp = formatSqlTimestamp();
    }

    renderModeration();
    renderDashboard();
    updateBreadcrumb();
  }

  function skipModerationItem() {
    const active = getActiveModerationItem();
    if (!active) return;
    const queueItemsCount = state.moderationQueue.filter((i) => i.queueType === state.selectedModQueue).length;
    if (queueItemsCount <= 1) {
      showToast('This is the only remaining item in this queue.');
      return;
    }
    const idx = state.moderationQueue.findIndex((i) => i.id === active.id && i.queueType === active.queueType);
    if (idx === -1) return;
    const [skipped] = state.moderationQueue.splice(idx, 1);
    state.moderationQueue.push(skipped);
    resetModDraft();
    state.modTaskStartTime = Date.now();
    state.modTaskStartStamp = formatSqlTimestamp();
    showToast(`Skipped ${skipped.id} — loaded next task`);
    renderModeration();
  }

  function exportModerationCsv() {
    const scoped = state.selectedModQueue
      ? state.moderatedResults.filter((r) => r.queueType === state.selectedModQueue)
      : state.moderatedResults;

    if (scoped.length === 0) {
      showToast('Moderate at least 1 item in this queue before exporting.');
      return;
    }

    const headers = [
      'content_id',
      'tenant',
      'content_type',
      'created_by',
      'created_time',
      'media_count',
      'media_urls',
      'title',
      'content',
      'auditor',
      'audit_status',
      'auditor_selected_tag',
      'audit_remark',
      'handling_time',
      'audit_time',
      'content_level',
    ];

    const rows = scoped.map((r) => ({
      content_id: r.id,
      tenant: r.tenant || '',
      content_type: r.contentType || r.queueType,
      created_by: r.createdBy || '',
      created_time: r.createdTime || '',
      media_count: r.mediaCount || 0,
      media_urls: (r.mediaUrls || []).join(', '),
      title: r.rawTitle || r.title || '',
      content: r.excerpt || '',
      auditor: r.auditor || 'jordan.m@',
      audit_status: r.auditStatus,
      auditor_selected_tag: r.auditorSelectedTag,
      audit_remark: r.auditRemark || '',
      handling_time: r.handlingTime,
      audit_time: r.auditTime,
      content_level: r.contentLevel ?? '',
    }));

    const csvText = window.VeritasImporter.toCsv(headers, rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = state.selectedModQueue || 'all_queues';
    a.href = url;
    a.download = `veritas_moderation_${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length.toLocaleString()} moderated decisions to CSV`);
  }

  /* ========================================================================
     Content Tagging Tab — 1-at-a-Time Workstation
     ======================================================================== */

  function selectTaggingQueue(queueId) {
    state.selectedTagQueue = queueId;
    state.tagTaskStartTime = Date.now();
    renderTagging();
    updateBreadcrumb();
  }

  function getQueueTaggingItems() {
    if (!state.selectedTagQueue) return [];
    return state.taggingQueue.filter((item) => item.queueType === state.selectedTagQueue);
  }

  function getActiveTaggingItem() {
    if (!state.selectedTagQueue) return null;
    return state.taggingQueue.find((item) => item.queueType === state.selectedTagQueue && !item.isTagged) || null;
  }

  function renderDatasetBanner() {
    const banner = document.getElementById('upload-dataset-banner');
    if (!banner) return;
    if (!state.uploadedTagBatch || !state.selectedTagQueue) {
      banner.hidden = true;
      return;
    }

    const queueItems = getQueueTaggingItems();
    const total = queueItems.length;
    const tagged = queueItems.filter((i) => i.isTagged).length;
    const mediaItems = queueItems.filter((i) => i.mediaCount > 0).length;

    banner.hidden = false;
    document.getElementById('dataset-file-name').textContent = state.uploadedTagBatch.fileName;
    document.getElementById('dataset-summary-text').textContent =
      `${total.toLocaleString()} in queue · ${mediaItems.toLocaleString()} with media`;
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

    renderDatasetBanner();

    const queueItems = getQueueTaggingItems();
    const taggedCount = queueItems.filter((i) => i.isTagged).length;
    const remainingCount = queueItems.length - taggedCount;

    document.getElementById('tag-remaining-counter').textContent = `${remainingCount.toLocaleString()} remaining`;
    document.getElementById('tag-completed-counter').textContent = `${taggedCount.toLocaleString()} tagged`;

    const inspectorEl = document.getElementById('tag-inspector');
    if (!inspectorEl) return;

    const active = getActiveTaggingItem();
    if (!active) {
      state.tagTaskStartTime = null;
      document.getElementById('tag-task-timer').textContent = '00:00';
      inspectorEl.innerHTML = `
        <div class="empty-state">
          <h3>All items tagged in ${escapeHtml(meta?.name || 'this queue')}</h3>
          <p>Switch to another queue, export your tagged CSV, or upload a new batch.</p>
          <div style="margin-top: 16px; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
            <button class="btn btn-secondary btn-sm" id="tag-empty-back-btn" type="button">&larr; Back to All Queues</button>
            <button class="btn btn-primary btn-sm" id="tag-empty-export-btn" type="button">Export Tagged CSV</button>
          </div>
        </div>
      `;
      return;
    }

    if (!state.tagTaskStartTime) state.tagTaskStartTime = Date.now();
    document.getElementById('tag-task-timer').textContent = formatElapsed(state.tagTaskStartTime);

    const allTags = Array.from(new Set([...active.suggestedTags, ...active.selectedTags]));
    const postLinkHtml = active.postUrl
      ? `<a class="post-link-btn" href="${escapeHtml(active.postUrl)}" target="_blank" rel="noopener noreferrer">Open Original Post &#8599;</a>`
      : '';
    const activeTagWord = active.selectedTags.length === 1 ? 'Tag' : 'Tags';

    inspectorEl.innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="queue-item-id">ID: ${escapeHtml(active.id)}${active.createdTime ? ` &middot; ${escapeHtml(active.createdTime)}` : ''}</span>
          <div style="margin-top: 4px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span class="pill pill-info">${escapeHtml(active.contentType || active.queueType)}</span>
            <span class="pill pill-neutral">${escapeHtml(active.creatorType)}</span>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          ${postLinkHtml}
          <span class="pill pill-info">${active.selectedTags.length} ${activeTagWord} Active</span>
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

        ${renderContentCanvas(active)}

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
        <span style="font-size: 12px; color: var(--ink-muted);">Minimum 1 taxonomy label required to save &amp; advance</span>
        <div class="action-group">
          <button id="skip-tag-btn" class="btn btn-secondary btn-sm" type="button">Skip</button>
          <button id="submit-tags-btn" class="btn btn-primary btn-sm" type="button">Save Tags &amp; Next</button>
        </div>
      </div>
    `;
  }

  function toggleTagOnActiveItem(tagName) {
    const active = getActiveTaggingItem();
    if (!active) return;
    if (active.selectedTags.includes(tagName)) {
      active.selectedTags = active.selectedTags.filter((t) => t !== tagName);
    } else {
      active.selectedTags.push(tagName);
    }
    renderTagging();
  }

  function setLevelOnActiveItem(level) {
    const active = getActiveTaggingItem();
    if (!active) return;
    active.contentLevel = level;
    renderTagging();
  }

  function addCustomTag() {
    const input = document.getElementById('custom-tag-input');
    const active = getActiveTaggingItem();
    if (!input || !active) return;
    const val = input.value.trim();
    if (!val) return;
    if (!active.selectedTags.includes(val)) active.selectedTags.push(val);
    if (!active.suggestedTags.includes(val)) active.suggestedTags.push(val);
    renderTagging();
  }

  function skipTaggingItem() {
    const active = getActiveTaggingItem();
    if (!active) return;
    const untaggedInQueue = state.taggingQueue.filter((i) => i.queueType === state.selectedTagQueue && !i.isTagged).length;
    if (untaggedInQueue <= 1) {
      showToast('This is the only remaining untagged item in this queue.');
      return;
    }
    const idx = state.taggingQueue.indexOf(active);
    if (idx === -1) return;
    const [skipped] = state.taggingQueue.splice(idx, 1);
    state.taggingQueue.push(skipped);
    state.tagTaskStartTime = Date.now();
    showToast(`Skipped ${skipped.id} — loaded next item`);
    renderTagging();
  }

  function submitActiveTaggingItem() {
    const item = getActiveTaggingItem();
    if (!item) return;
    if (item.selectedTags.length === 0) {
      showToast('Select at least one tag before saving.');
      return;
    }

    item.isTagged = true;
    item.remarks = 'Tagged - Analyst';

    const queueName = getQueueMeta(item.queueType)?.name.replace(/ Moderation$/, '') || 'Tagging';
    state.sessionTaggedDelta += 1;
    state.recentActivity.unshift({
      id: item.id,
      summary: item.title || item.excerpt || item.id,
      workflow: queueName,
      result: `${item.selectedTags.length} ${item.selectedTags.length === 1 ? 'tag' : 'tags'} · L${item.contentLevel}`,
      resultTone: 'info',
      time: 'Just now',
    });

    showToast(`Saved ${item.selectedTags.length} ${item.selectedTags.length === 1 ? 'tag' : 'tags'} for ${item.id}`);
    state.tagTaskStartTime = Date.now();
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
      'content_id',
      'content_type',
      'title',
      'content',
      'media_count',
      'media_urls',
      'post_url',
      'tags',
      'configuration_id',
      'content_level',
      'created_by',
      'creator_type',
      'created_time',
      'auditor',
      'audit_time',
      'remarks',
      'tagging_status',
    ];

    const rows = itemsToExport.map((item) => ({
      content_id: item.id,
      content_type: item.contentType || item.queueType,
      title: item.rawTitle || '',
      content: item.excerpt,
      media_count: item.mediaCount,
      media_urls: item.mediaUrls.length > 0 ? item.mediaUrls.join(', ') : '',
      post_url: item.postUrl || '',
      tags: item.selectedTags.join(', '),
      configuration_id: item.configurationId || '0',
      content_level: item.contentLevel,
      created_by: item.createdBy || '',
      creator_type: item.creatorType || '',
      created_time: item.createdTime || '',
      auditor: item.auditor || '',
      audit_time: item.auditTime || '',
      remarks: item.remarks || '',
      tagging_status: item.isTagged ? 'Tagged' : 'Pending',
    }));

    const csvText = window.VeritasImporter.toCsv(headers, rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const queueSlug = state.selectedTagQueue || 'all_queues';
    a.href = url;
    a.download = `veritas_tagging_${queueSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length.toLocaleString()} items to CSV`);
  }

  /* ========================================================================
     Upload Modal Workflow — Auto-Distributes by content_type
     ======================================================================== */

  function openUploadModal(presetWorkflow = null, presetQueue = null) {
    const modal = document.getElementById('upload-modal');
    if (!modal) return;
    resetUploadModalState();

    const wfEl = document.getElementById('upload-target-workflow');
    const qEl = document.getElementById('upload-target-queue');

    const defaultWf =
      presetWorkflow || (state.activeTab === 'content-tagging' ? 'content-tagging' : 'moderation');
    if (wfEl) wfEl.value = defaultWf;
    if (qEl) qEl.value = presetQueue || 'auto';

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

      // Auto-select matching workflow based on file columns when uploading from Dashboard
      const wfEl = document.getElementById('upload-target-workflow');
      if (wfEl && state.activeTab === 'dashboard') {
        wfEl.value = result.detectedSchema === 'moderation' ? 'moderation' : 'content-tagging';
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
    const { fileName, items } = state.pendingUpload;
    const targetQueue = document.getElementById('upload-target-queue')?.value || 'auto';

    const effectiveItems = items.map((item) => {
      const resolvedQueue =
        targetQueue !== 'auto'
          ? targetQueue
          : window.VeritasImporter.inferQueueType(
              item.raw?.content_type || item.raw?.queue_type || item.raw?.queue || '',
              item.mediaUrls,
              item.mediaCount
            );
      ensureQueueType(resolvedQueue);
      return {
        ...item,
        queueType: resolvedQueue,
        contentType: item.raw?.content_type || resolvedQueue,
      };
    });
    state.pendingUpload.items = effectiveItems;

    const queueCounts = {};
    effectiveItems.forEach((i) => {
      queueCounts[i.queueType] = (queueCounts[i.queueType] || 0) + 1;
    });
    const sortedDist = Object.entries(queueCounts).sort((a, b) => b[1] - a[1]);

    document.getElementById('preview-file-name').textContent = fileName;
    document.getElementById('preview-row-badge').textContent = `${effectiveItems.length.toLocaleString()} rows`;
    document.getElementById('preview-file-stats').textContent =
      `Will distribute across ${sortedDist.length} ${sortedDist.length === 1 ? 'queue' : 'queues'}`;

    const distEl = document.getElementById('preview-distribution');
    if (distEl) {
      distEl.innerHTML = sortedDist
        .map(([qId, cnt]) => {
          const label = getQueueMeta(qId)?.name.replace(/ Moderation$/, '') || qId;
          return `<span class="dist-chip"><span>${escapeHtml(label)}</span><span class="dist-chip-count">${cnt.toLocaleString()}</span></span>`;
        })
        .join('');
    }
  }

  function toModerationItem(item) {
    return {
      id: item.id,
      tenant: item.tenant || '',
      contentType: item.contentType || item.queueType,
      queueType: item.queueType,
      rawTitle: item.rawTitle || '',
      title: item.title,
      excerpt: item.excerpt,
      createdBy: item.createdBy || 'unknown',
      createdTime: item.createdTime || '',
      mediaCount: item.mediaCount || 0,
      mediaUrls: item.mediaUrls || [],
      contentLevel: item.contentLevel ?? 0,
      remarks: item.remarks || '',
    };
  }

  function confirmDatasetImport() {
    if (!state.pendingUpload) return;
    const modeInput = document.querySelector('input[name="import-mode"]:checked');
    const mode = modeInput ? modeInput.value : 'replace';
    const workflow = document.getElementById('upload-target-workflow')?.value || 'moderation';
    const targetQueue = document.getElementById('upload-target-queue')?.value || 'auto';
    const { fileName, items } = state.pendingUpload;

    items.forEach((i) => ensureQueueType(i.queueType));

    const affectedQueues = new Set(items.map((i) => i.queueType));

    if (workflow === 'moderation' || workflow === 'both') {
      const modItems = items.map(toModerationItem);
      if (mode === 'replace') {
        state.moderationQueue = [
          ...modItems,
          ...state.moderationQueue.filter((i) => !affectedQueues.has(i.queueType)),
        ];
      } else {
        const existingIds = new Set(state.moderationQueue.map((i) => `${i.queueType}:${i.id}`));
        const fresh = modItems.filter((i) => !existingIds.has(`${i.queueType}:${i.id}`));
        state.moderationQueue = [...fresh, ...state.moderationQueue];
      }
      state.uploadedModBatch = { fileName, totalRows: items.length };
    }

    if (workflow === 'content-tagging' || workflow === 'both') {
      const tagCopies = items.map((i) => ({ ...i, selectedTags: [...i.selectedTags], suggestedTags: [...i.suggestedTags] }));
      if (mode === 'replace') {
        state.taggingQueue = [
          ...tagCopies,
          ...state.taggingQueue.filter((i) => !affectedQueues.has(i.queueType)),
        ];
      } else {
        const existingIds = new Set(state.taggingQueue.map((i) => `${i.queueType}:${i.id}`));
        const fresh = tagCopies.filter((i) => !existingIds.has(`${i.queueType}:${i.id}`));
        state.taggingQueue = [...fresh, ...state.taggingQueue];
      }
      state.uploadedTagBatch = { fileName, totalRows: items.length };
    }

    closeUploadModal();

    const destTab = workflow === 'content-tagging' ? 'content-tagging' : 'moderation';
    switchTab(destTab);

    // If explicitly targeted a single queue, open it; otherwise show the Queue Lobby with distributed counts!
    if (targetQueue !== 'auto') {
      if (destTab === 'moderation') selectModerationQueue(targetQueue);
      else selectTaggingQueue(targetQueue);
    } else {
      if (destTab === 'moderation') {
        state.selectedModQueue = null;
        renderModeration();
      } else {
        state.selectedTagQueue = null;
        renderTagging();
      }
      updateBreadcrumb();
    }

    renderModeration();
    renderTagging();
    renderDashboard();
    showToast(
      `Distributed ${items.length.toLocaleString()} tasks across ${affectedQueues.size} ${affectedQueues.size === 1 ? 'queue' : 'queues'}`
    );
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
      total > 0 ? `${matches} of ${total} audited ${total === 1 ? 'sample' : 'samples'} matched` : 'No samples audited yet';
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
     Live Handle-Time Ticker & Keyboard Shortcuts
     ======================================================================== */

  function startTaskTimers() {
    setInterval(() => {
      if (state.activeTab === 'moderation' && state.selectedModQueue && state.modTaskStartTime) {
        const formatted = formatElapsed(state.modTaskStartTime);
        const topEl = document.getElementById('mod-task-timer');
        const infoEl = document.getElementById('mod-info-timer');
        if (topEl) topEl.textContent = formatted;
        if (infoEl) infoEl.textContent = formatted;
      }
      if (state.activeTab === 'content-tagging' && state.selectedTagQueue && state.tagTaskStartTime) {
        const el = document.getElementById('tag-task-timer');
        if (el) el.textContent = formatElapsed(state.tagTaskStartTime);
      }
    }, 1000);
  }

  /* ========================================================================
     Event Binding & Initialization
     ======================================================================== */

  function bindEvents() {
    // Sidebar tab navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Queue lobby card clicks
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

    document.getElementById('mod-top-skip-btn')?.addEventListener('click', skipModerationItem);

    // Mobile drawer
    document.getElementById('menu-toggle-btn')?.addEventListener('click', () => {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar?.classList.contains('is-open')) closeMobileSidebar();
      else openMobileSidebar();
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

    // Keyboard shortcuts (Escape + Moderation radio/carousel hotkeys)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileSidebar();
        closeUploadModal();
        return;
      }

      const tagName = document.activeElement?.tagName;
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') return;
      if (!document.getElementById('upload-modal')?.hidden) return;

      if (state.activeTab === 'moderation' && state.selectedModQueue && getActiveModerationItem()) {
        const active = getActiveModerationItem();
        const k = e.key.toLowerCase();
        if (k === 'a') {
          state.draftDecision = 'approve';
          state.draftViolationTag = '';
          renderModeration();
        } else if (k === 'r') {
          state.draftDecision = 'reject';
          renderModeration();
        } else if (k === 'e') {
          state.draftDecision = 'escalate';
          renderModeration();
        } else if (k === 's') {
          skipModerationItem();
        } else if (e.key === 'ArrowLeft' && (active.mediaUrls?.length || 0) > 1) {
          state.modMediaIndex = Math.max(0, state.modMediaIndex - 1);
          renderModeration();
        } else if (e.key === 'ArrowRight' && (active.mediaUrls?.length || 0) > 1) {
          state.modMediaIndex = Math.min(active.mediaUrls.length - 1, state.modMediaIndex + 1);
          renderModeration();
        }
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
    document.getElementById('quick-review-btn')?.addEventListener('click', () => switchTab('moderation'));
    document.getElementById('hero-open-moderation')?.addEventListener('click', () => switchTab('moderation'));
    document.getElementById('hero-open-tagging')?.addEventListener('click', () => switchTab('content-tagging'));

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });

    // Upload & Export triggers
    document.getElementById('topbar-upload-btn')?.addEventListener('click', () => openUploadModal());
    document.getElementById('mod-lobby-upload-btn')?.addEventListener('click', () => openUploadModal('moderation', 'auto'));
    document.getElementById('mod-workspace-upload-btn')?.addEventListener('click', () => openUploadModal('moderation', 'auto'));
    document.getElementById('tag-lobby-upload-btn')?.addEventListener('click', () => openUploadModal('content-tagging', 'auto'));
    document.getElementById('open-upload-modal-btn')?.addEventListener('click', () => openUploadModal('content-tagging', 'auto'));

    document.getElementById('export-mod-btn')?.addEventListener('click', exportModerationCsv);
    document.getElementById('export-tagged-btn')?.addEventListener('click', exportTaggingCsv);

    document.getElementById('close-upload-modal-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('cancel-upload-btn')?.addEventListener('click', closeUploadModal);
    document.getElementById('confirm-upload-btn')?.addEventListener('click', confirmDatasetImport);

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

    // Moderation 4-column workstation interactions
    const modInspector = document.getElementById('mod-inspector');
    modInspector?.addEventListener('change', (e) => {
      if (e.target.name === 'mod-decision') {
        const noteInput = document.getElementById('mod-remark-input');
        if (noteInput) state.draftRemarkNote = noteInput.value;
        state.draftDecision = e.target.value;
        if (state.draftDecision !== 'reject') state.draftViolationTag = '';
        renderModeration();
      }
    });

    modInspector?.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-media-step]');
      if (stepBtn) {
        const noteInput = document.getElementById('mod-remark-input');
        if (noteInput) state.draftRemarkNote = noteInput.value;
        const active = getActiveModerationItem();
        const total = active?.mediaUrls?.length || 0;
        if (total > 0) {
          state.modMediaIndex = Math.max(0, Math.min(total - 1, state.modMediaIndex + Number(stepBtn.dataset.mediaStep)));
          renderModeration();
        }
        return;
      }

      const thumbBtn = e.target.closest('[data-media-idx]');
      if (thumbBtn) {
        const noteInput = document.getElementById('mod-remark-input');
        if (noteInput) state.draftRemarkNote = noteInput.value;
        state.modMediaIndex = Number(thumbBtn.dataset.mediaIdx);
        renderModeration();
        return;
      }

      const vioBtn = e.target.closest('[data-select-violation]');
      if (vioBtn) {
        const noteInput = document.getElementById('mod-remark-input');
        if (noteInput) state.draftRemarkNote = noteInput.value;
        const val = vioBtn.dataset.selectViolation;
        state.draftViolationTag = state.draftViolationTag === val ? '' : val;
        renderModeration();
        return;
      }

      const remBtn = e.target.closest('[data-select-remark]');
      if (remBtn) {
        const noteInput = document.getElementById('mod-remark-input');
        if (noteInput) state.draftRemarkNote = noteInput.value;
        const code = remBtn.dataset.selectRemark;
        state.draftRemarkCode = state.draftRemarkCode === code ? '' : code;
        renderModeration();
        return;
      }

      const submitBtn = e.target.closest('[data-mod-submit]');
      if (submitBtn) {
        handleModerationSubmit(submitBtn.dataset.modSubmit);
        return;
      }

      if (e.target.closest('#mod-empty-back-btn')) {
        state.selectedModQueue = null;
        renderModeration();
        updateBreadcrumb();
        return;
      }

      if (e.target.closest('#mod-empty-export-btn')) {
        exportModerationCsv();
      }
    });

    // Tagging single-task workstation interactions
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
      if (e.target.closest('#skip-tag-btn')) {
        skipTaggingItem();
        return;
      }
      if (e.target.closest('#submit-tags-btn')) {
        submitActiveTaggingItem();
        return;
      }
      if (e.target.closest('#tag-empty-back-btn')) {
        state.selectedTagQueue = null;
        renderTagging();
        updateBreadcrumb();
        return;
      }
      if (e.target.closest('#tag-empty-export-btn')) {
        exportTaggingCsv();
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
    startTaskTimers();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
