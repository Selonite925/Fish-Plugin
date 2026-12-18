import { BAIT_CATALOG, EASTER_EGG_RARITY } from './constants.js';
import { healthPointsToFishEggs } from './value-formula.js';
import { rollEventAftermath } from './cast-effects.js';
import {
  FISHING_STORY_EVENTS,
  FISHING_STORY_TTL_MS,
  FISHING_STORY_TRIGGER_CHANCE,
  getFishingStoryEvent,
  rollFishingStoryOutcome
} from './fishing-interactions.js';

const DEEP_SEA_FISH = {
  common: [
    { name: '灯笼乌贼', size: { min: 8, max: 24 }, weight: { min: 0.02, max: 0.18 } },
    { name: '玻璃鳀', size: { min: 6, max: 18 }, weight: { min: 0.01, max: 0.06 } },
    { name: '深潮银鱼', size: { min: 10, max: 28 }, weight: { min: 0.02, max: 0.2 } },
    { name: '荧光鳗苗', size: { min: 12, max: 32 }, weight: { min: 0.03, max: 0.3 } },
    { name: '黑潮鲱', size: { min: 18, max: 42 }, weight: { min: 0.08, max: 0.5 } },
    { name: '岩缝雀鲷', size: { min: 7, max: 22 }, weight: { min: 0.02, max: 0.16 } },
    { name: '幽光鲥', size: { min: 9, max: 26 }, weight: { min: 0.02, max: 0.15 } },
    { name: '沉砂鳗', size: { min: 14, max: 38 }, weight: { min: 0.04, max: 0.32 } },
    { name: '盲潮鮅', size: { min: 16, max: 44 }, weight: { min: 0.06, max: 0.42 } },
    { name: '磷尾鲹', size: { min: 20, max: 48 }, weight: { min: 0.1, max: 0.65 } },
    { name: '冷泉鳀', size: { min: 8, max: 20 }, weight: { min: 0.01, max: 0.08 } },
    { name: '深蓝鲻', size: { min: 22, max: 55 }, weight: { min: 0.12, max: 0.8 } }
  ],
  uncommon: [
    { name: '雾鳞鲈', size: { min: 24, max: 70 }, weight: { min: 0.4, max: 6 } },
    { name: '蓝洞鲹', size: { min: 28, max: 78 }, weight: { min: 0.5, max: 7 } },
    { name: '棱镜海鳗', size: { min: 35, max: 120 }, weight: { min: 0.6, max: 8 } },
    { name: '裂谷鲳', size: { min: 22, max: 65 }, weight: { min: 0.3, max: 4.5 } },
    { name: '月牙狗鱼', size: { min: 40, max: 105 }, weight: { min: 1, max: 14 } },
    { name: '熔岩鳚', size: { min: 18, max: 52 }, weight: { min: 0.2, max: 2.8 } },
    { name: '火山雀鲷', size: { min: 30, max: 86 }, weight: { min: 0.6, max: 8 } },
    { name: '环礁海狼', size: { min: 42, max: 110 }, weight: { min: 1.2, max: 16 } },
    { name: '幽门鳗', size: { min: 38, max: 140 }, weight: { min: 0.9, max: 12 } },
    { name: '沉船鲳', size: { min: 30, max: 94 }, weight: { min: 0.8, max: 10 } },
    { name: '冷泉鲈', size: { min: 45, max: 125 }, weight: { min: 1.5, max: 20 } },
    { name: '深蓝梭鱼', size: { min: 55, max: 145 }, weight: { min: 2, max: 24 } }
  ],
  rare: [
    { name: '深潜六线鱼', size: { min: 55, max: 130 }, weight: { min: 3, max: 25 } },
    { name: '冰脊鳕', size: { min: 65, max: 150 }, weight: { min: 4, max: 30 } },
    { name: '黑潮旗鲷', size: { min: 70, max: 180 }, weight: { min: 5, max: 38 } },
    { name: '斑纹鬼鲉', size: { min: 40, max: 100 }, weight: { min: 1.5, max: 14 } },
    { name: '蓝洞石斑', size: { min: 70, max: 165 }, weight: { min: 6, max: 45 } },
    { name: '夜航鲭', size: { min: 65, max: 145 }, weight: { min: 4, max: 26 } },
    { name: '裂光鮟鱇', size: { min: 80, max: 210 }, weight: { min: 8, max: 52 } },
    { name: '火山带鱼', size: { min: 95, max: 240 }, weight: { min: 10, max: 80 } },
    { name: '深潜旗鱼', size: { min: 110, max: 260 }, weight: { min: 14, max: 95 } },
    { name: '幽门石斑', size: { min: 85, max: 230 }, weight: { min: 9, max: 75 } },
    { name: '冰镜鲨', size: { min: 120, max: 320 }, weight: { min: 20, max: 150 } },
    { name: '断流鳐', size: { min: 100, max: 280 }, weight: { min: 16, max: 110 } }
  ],
  epic: [
    { name: '巨口海狼', size: { min: 120, max: 260 }, weight: { min: 30, max: 180 } },
    { name: '断层鲨', size: { min: 180, max: 420 }, weight: { min: 90, max: 560 } },
    { name: '深渊皇带鱼', size: { min: 250, max: 620 }, weight: { min: 35, max: 240 } },
    { name: '冰火双鳍鲨', size: { min: 220, max: 500 }, weight: { min: 100, max: 650 } },
    { name: '黑曜鲸鲨', size: { min: 360, max: 820 }, weight: { min: 500, max: 3500 } },
    { name: '沉眠巨魟', size: { min: 220, max: 560 }, weight: { min: 90, max: 720 } },
    { name: '海沟巨鳗', size: { min: 260, max: 650 }, weight: { min: 70, max: 360 } },
    { name: '潮汐巨口鲨', size: { min: 300, max: 780 }, weight: { min: 150, max: 900 } },
    { name: '熔脉鲸', size: { min: 480, max: 1100 }, weight: { min: 900, max: 6500 } },
    { name: '幽蓝剑鱼', size: { min: 240, max: 580 }, weight: { min: 80, max: 420 } },
    { name: '深渊锤头鲨', size: { min: 350, max: 900 }, weight: { min: 300, max: 1800 } },
    { name: '黑棘巨鲹', size: { min: 260, max: 700 }, weight: { min: 120, max: 680 } }
  ],
  legendary: [
    { name: '深海灯塔鲸', size: { min: 700, max: 1500 }, weight: { min: 4500, max: 22000 } },
    { name: '裂谷古龙', size: { min: 900, max: 2200 }, weight: { min: 6000, max: 30000 } },
    { name: '逆流利维坦', size: { min: 1800, max: 5200 }, weight: { min: 18000, max: 90000 } },
    { name: '星环巨乌贼', size: { min: 900, max: 1900 }, weight: { min: 2500, max: 12000 } },
    { name: '黑潮海皇', size: { min: 1200, max: 3600 }, weight: { min: 12000, max: 70000 } },
    { name: '海沟天柱鲸', size: { min: 1400, max: 4200 }, weight: { min: 16000, max: 80000 } },
    { name: '深蓝星龙', size: { min: 1200, max: 3200 }, weight: { min: 10000, max: 60000 } },
    { name: '永夜巨鲨', size: { min: 1600, max: 4800 }, weight: { min: 20000, max: 100000 } },
    { name: '潮汐母舰', size: { min: 2000, max: 6000 }, weight: { min: 30000, max: 140000 } },
    { name: '沉星古鲸', size: { min: 1800, max: 5000 }, weight: { min: 22000, max: 120000 } },
    { name: '归潮鲸', size: { min: 1100, max: 3400 }, weight: { min: 9000, max: 52000 } }
  ],
  [EASTER_EGG_RARITY]: [
    { name: '潜梦水母鱼', size: { min: 20, max: 66 }, weight: { min: 0.1, max: 2.6 } },
    { name: '无声鳐', size: { min: 90, max: 260 }, weight: { min: 12, max: 90 } },
    { name: '零点灯鱼', size: { min: 1, max: 9 }, weight: { min: 0.01, max: 0.09 } },
    { name: '夜班灯鱼', size: { min: 8, max: 32 }, weight: { min: 0.03, max: 0.24 } }
  ]
};

const DEEP_SEA_RARITY_WEIGHTS = Object.freeze({
  common: 0.46,
  uncommon: 0.28,
  rare: 0.16,
  epic: 0.075,
  legendary: 0.02,
  [EASTER_EGG_RARITY]: 0.005
});

const DEEP_SEA_TRASH = [
  '断裂的探测器外壳',
  '褪色的潜水信标',
  '缠满海藤的旧缆线',
  '裂开的观测舱窗',
  '失压的补给罐',
  '半枚沉船罗盘',
  '一只发光的空壳'
];

export const DEEP_SEA_EVENTS = Object.freeze([
  {
    id: 'hull_echo',
    title: '船底的三声回响',
    message: '鱼线忽然向下绷直，裂谷里传来一声沉闷回响，等你扬竿时只剩一串蓝色气泡。',
    effect: 'echo',
    followChoice: '循着震颤探去',
    holdChoice: '守住甲板听潮',
    followStage: '你把探灯压低，沿着船底那道震颤缓缓靠近。',
    holdStage: '你收紧缆绳，让船停在原处，静听回响慢慢沉下去。',
    healthDamage: { chance: 0.28, min: 2, max: 6 }
  },
  {
    id: 'vanishing_lightway',
    title: '熄灭的微光航道',
    message: '水下的微光排成一条路，像有什么东西在引你追过去；下一刻，整条路在钩边熄灭。',
    effect: 'chart',
    followChoice: '循着余光前行',
    holdChoice: '留在灯影边缘',
    followStage: '你拨正船头，追向那条刚刚消失的光路。',
    holdStage: '你没有立刻转舵，只让探照灯停在光路消失的位置。',
    healthDamage: { chance: 0.2, min: 2, max: 5 }
  },
  {
    id: 'cold_current_song',
    title: '冷流里的鲸歌',
    message: '一阵冷流把浮漂推向黑暗，耳边响起陌生的鲸歌，鱼口却在歌声结束前消失了。',
    effect: 'echo',
    followChoice: '向歌声回呼',
    holdChoice: '关掉耳机静听',
    followStage: '你按下通话键，把一段短促的船笛送进黑暗。',
    holdStage: '你关掉耳机里的杂音，任由那段鲸歌从船边经过。',
    healthDamage: { chance: 0.32, min: 3, max: 8 }
  },
  {
    id: 'warm_rift_scale',
    title: '熔岩壁上的鳞片',
    message: '钩尖擦过一块会发热的岩壁，熔光沿鱼线爬上来，留下半截陌生的鳞片。',
    effect: 'heat',
    followChoice: '沿岩壁绕行',
    holdChoice: '收线观察鳞片',
    followStage: '你贴着岩壁转舵，沿那道暗红色的熔光绕了半圈。',
    holdStage: '你把鱼线收回掌心，借着船灯仔细看那片温热的鳞光。',
    healthDamage: { chance: 0.35, min: 3, max: 9 }
  },
  {
    id: 'shadow_outside_lamp',
    title: '灯外的巨大影子',
    message: '探照灯照见一只巨大的影子，它绕船一周后安静沉入深处，只把潮声留在原地。',
    effect: 'chart',
    followChoice: '追着影子转向',
    holdChoice: '把灯留在原处',
    followStage: '你跟着船边最后一圈涟漪调转方向，探灯扫过更深的水层。',
    holdStage: '你稳住船身，没有追赶，只把那束灯光留在影子消失的地方。',
    healthDamage: { chance: 0.24, min: 2, max: 7 }
  },
  {
    id: 'warm_black_shard',
    title: '温热的黑色石片',
    message: '深处像有人轻敲船舷三下，你屏住呼吸提竿，钩上只挂着一枚温热的黑色石片。',
    effect: 'echo',
    followChoice: '轻敲石片回应',
    holdChoice: '把石片送回深处',
    followStage: '你用指节轻敲石片，第三声落下时，船底传来遥远的应答。',
    holdStage: '你用网兜托住石片，将它顺着来时的水流缓缓放回去。',
    healthDamage: { chance: 0.3, min: 2, max: 7 }
  },
  {
    id: 'inverted_bubble_column',
    title: '倒悬的气泡柱',
    message: '一列气泡从海面向下沉去，像一场倒着落下的雨；气泡尽头有一扇忽明忽暗的舱门。',
    effect: 'chart',
    followChoice: '沿气泡向下探照',
    holdChoice: '在舱门外等待',
    followStage: '你沿着倒流的气泡下放探灯，舱门上的旧编号逐渐清晰。',
    holdStage: '你停在舱门外，没有触碰把手，只看着气泡一颗颗升回深处。',
    healthDamage: { chance: 0.22, min: 2, max: 6 }
  },
  {
    id: 'red_wreck_lantern',
    title: '沉船上的红灯',
    message: '海沟斜坡上亮起一盏暗红小灯，灯光透过裂开的船壳，忽远忽近地闪了两次。',
    effect: 'heat',
    followChoice: '靠近船壳查看',
    holdChoice: '记下灯光节奏',
    followStage: '你沿着船壳缓慢靠近，红灯把附近的水纹映成一片锈色。',
    holdStage: '你没有靠近，只把灯光闪烁的节奏记在航图边缘。',
    healthDamage: { chance: 0.3, min: 3, max: 8 }
  },
  {
    id: 'unanswered_sonar',
    title: '无人回应的声呐',
    message: '声呐屏上出现一个和你船速完全相同的光点；你停船时，它也在同一刻停了下来。',
    effect: 'echo',
    followChoice: '向光点发出讯号',
    holdChoice: '熄屏等它离开',
    followStage: '你向声呐光点发出一次短讯，屏幕上的波纹随即向外散开。',
    holdStage: '你熄掉声呐屏，站在暗下来的仪表前等了一会儿。',
    healthDamage: { chance: 0.18, min: 2, max: 5 }
  },
  {
    id: 'black_snowfall',
    title: '裂谷里的黑雪',
    message: '细小的黑色颗粒从海沟上方缓缓飘落，在探灯里像一场没有声音的雪。',
    effect: 'chart',
    followChoice: '驶进黑雪深处',
    holdChoice: '在雪线边观望',
    followStage: '你把船驶过黑雪最浓的边界，仪表上浮现出一条陌生的深度刻度。',
    holdStage: '你让船停在雪线之外，等那些黑色颗粒慢慢落出灯光范围。',
    healthDamage: { chance: 0.22, min: 2, max: 6 }
  },
  {
    id: 'warm_empty_cabin',
    title: '温热的空舱',
    message: '海底舱体的舷窗透出一圈暖光，里面的座椅整齐摆着，桌上的杯子还在轻轻摇晃。',
    effect: 'heat',
    followChoice: '敲窗确认动静',
    holdChoice: '绕舱观察一圈',
    followStage: '你靠近舷窗敲了两下，舱内的暖光随即转向了船头。',
    holdStage: '你绕着舱体缓缓行过一圈，看到窗后的影子始终没有移动。',
    healthDamage: { chance: 0.32, min: 3, max: 9 }
  },
  {
    id: 'crossing_tides',
    title: '两道相反的潮',
    message: '两股水流在船头交错，一股把浮标推向海面，另一股却将它拖向看不见底的地方。',
    effect: 'echo',
    followChoice: '顺着深处的潮线',
    holdChoice: '让船随浅潮漂移',
    followStage: '你调整船头，跟住那道向下的潮线，缆绳在掌心里轻轻震动。',
    holdStage: '你放松缆绳，让船顺着较浅的水流漂出交汇处。',
    healthDamage: { chance: 0.28, min: 3, max: 7 }
  }
].map(event => Object.freeze(event)));

const DEFAULT_MAP_EVENT_ACTIONS = Object.freeze({
  followChoice: '顺着回声探去',
  holdChoice: '留在甲板听潮'
});

export function formatMapEventInteraction(event = {}, minutesLeft = 15, options = {}) {
  const remaining = Math.max(1, Math.ceil(Number(minutesLeft) || 1));
  const includeMessage = options.includeMessage === true;
  const lines = [
    `\n【裂谷回声 · ${String(event.title || '未散的潮声')}】`,
    includeMessage ? String(event.message || '') : '回声仍在船边盘旋，尚未散去。',
    '请选择如何回应：',
    `#钓鱼事件 1 ${event.followChoice || DEFAULT_MAP_EVENT_ACTIONS.followChoice}`,
    `#钓鱼事件 2 ${event.holdChoice || DEFAULT_MAP_EVENT_ACTIONS.holdChoice}`,
    `（约 ${remaining} 分钟后消散）`
  ];
  return lines.filter(Boolean).join('\n');
}

export function parseMapEventChoice(message = '', event = {}) {
  const rawChoice = String(message || '')
    .trim()
    .replace(/^#钓鱼事件(?:\s+|$)/u, '')
    .trim();
  if (!rawChoice) return '';
  if (/^1(?:\s+.*)?$/u.test(rawChoice)) return 'follow';
  if (/^2(?:\s+.*)?$/u.test(rawChoice)) return 'rest';
  const normalized = rawChoice.replace(/[\s　]+/gu, '').toLowerCase();
  const followAliases = ['follow', '追踪回声', '追踪', '跟随', '追随回声', event.followChoice || DEFAULT_MAP_EVENT_ACTIONS.followChoice];
  const holdAliases = ['rest', '收竿休整', '休整', '收竿', '撤退', '留在甲板', event.holdChoice || DEFAULT_MAP_EVENT_ACTIONS.holdChoice];
  if (followAliases.some(alias => String(alias || '').replace(/[\s　]+/gu, '').toLowerCase() === normalized)) return 'follow';
  if (holdAliases.some(alias => String(alias || '').replace(/[\s　]+/gu, '').toLowerCase() === normalized)) return 'rest';
  return '';
}

const DEEP_SEA_LOST_ITEMS = [
  { itemName: '潜水手套', message: '一只潜水手套被暗流卷走，消失在裂谷边缘。' },
  { itemName: '声呐浮标', message: '声呐浮标脱离绳扣，带着微光沉进了深处。' },
  { itemName: '备用电池', message: '备用电池滚过甲板，扑通一声掉进黑水。' },
  { itemName: '旧航海日志', message: '一本旧航海日志被海风掀走，落在看不见底的水面。' },
  { itemName: '深潜面罩', message: '深潜面罩滑出船边，转眼被冷流带远。' }
];

const DEEP_SEA_MESSAGES = {
  epic: [
    '海面突然向两侧裂开，断层鲨从幽蓝的深处翻身而起，背鳍像一道移动的峭壁。',
    '远处的探照灯被巨影遮住，黑曜色的鲸鲨绕着船底缓缓盘旋，整片海都在它的呼吸里起伏。',
    '鱼线拖出一串细密的火花，沉眠巨魟从海沟底部展开双翼，像一块苏醒的夜空。',
    '深海先传来一阵低沉的电流声，海沟巨鳗贴着船底盘起，鳞片间的蓝光像一条正在苏醒的航道。',
    '熔脉鲸撞开黑潮，滚烫的气泡沿着鱼线一路升起，船边的海水短暂亮成了赤色。',
    '深渊锤头鲨从探照灯外折返，宽阔的头部撞开一面暗流，整艘船都被推得向后滑去。'
  ],
  legendary: [
    '所有灯光同时熄灭，只有海底亮起一圈遥远的星环。巨大的触手从光环中央升起，星环巨乌贼把整片海面托向夜空。',
    '裂谷深处传来古老的龙吟，海水沿着鱼线逆流而上。裂谷古龙破浪而出，鳞片里藏着一整条发光的地层。',
    '一座像灯塔的鲸影从黑暗里缓缓上浮，它没有张口，却让每一盏船灯重新亮起。深海灯塔鲸把航路照回来了。',
    '海沟天柱鲸从垂直的黑暗里升起，背脊像一座移动的山脉，所有声呐刻度都被它的呼吸抬高。',
    '永夜巨鲨绕船一周，海面上的星光逐盏熄灭；它张口时，裂谷像被夜色咬出了一道更深的门。',
    '潮汐母舰拖着整片回流驶过船底，远处的海水像舰队列阵，连鱼线都被它的潮令拉直。',
    '一头鲸影从深处逆潮而上，船边的警报灯逐盏变绿。归潮鲸没有驱散水压，只把最后一段回航线留给了你。'
  ],
  [EASTER_EGG_RARITY]: [
    '水面忽然变得像一面梦镜，潜梦水母鱼从镜面另一侧游来，透明的触须拖着一串未醒的星光。',
    '所有声呐同时归零，一道无声的影子从船底掠过。无声鳐翻身时，连浪花都忘了响。',
    '深海的钟声停在零点，钩尖只亮起一粒微小的光。零点灯鱼把一瞬间的黑暗叼出了水面。',
    '凌晨的船舱亮起一盏不在仪表盘上的小灯，夜班灯鱼拖着迷你急救箱从黑暗里游了出来。'
  ]
};

// 深海高稀有鱼按鱼种绑定演出，避免随机抽到与实际鱼影不相干的默认文案。
const DEEP_SEA_FISH_MESSAGES = Object.freeze({
  epic: Object.freeze({
    '巨口海狼': { intro: '探照灯刚照进裂谷，一张巨大的狼口便从黑水里合拢，鱼线被拖出低沉的啸声。', reveal: '巨口海狼贴着船底游过，像一座长着獠牙的海沟，把四周的水压都咬紧了。' },
    '断层鲨': { intro: '海面被一条笔直的裂纹切开，鱼线另一端传来像地层移动一样的重击。', reveal: '断层鲨破水而出，背鳍像移动的峭壁，裂谷的蓝光沿它的鳞片一层层断开。' },
    '深渊皇带鱼': { intro: '银红色的细光在深处盘旋，鱼线像被一条看不见的长带绕住，缓慢向下沉。', reveal: '深渊皇带鱼从海沟竖直升起，长长的身躯把整片黑潮划成了两条相反的航道。' },
    '冰火双鳍鲨': { intro: '一侧海水结起薄冰，另一侧却冒出灼热气泡；两种水温同时压上了竿梢。', reveal: '冰火双鳍鲨冲出冷热交界，左右两片鳍翼各带着一条相反的潮汐。' },
    '黑曜鲸鲨': { intro: '远处的星点突然排成斑纹，巨影每靠近一寸，船底的回声就沉下去一层。', reveal: '黑曜鲸鲨绕船缓缓转身，黑曜色的皮肤吞掉灯光，只留下星点在它背上移动。' },
    '沉眠巨魟': { intro: '鱼线下方传来一声漫长的呼吸，探照灯照见一双翼影从沉积物里慢慢展开。', reveal: '沉眠巨魟终于醒来，双翼掀起一圈无声的浪，把海沟底的尘光托到了水面。' },
    '海沟巨鳗': { intro: '电流沿鱼线一节节爬上来，黑水里盘起一圈又一圈发蓝的鳞光。', reveal: '海沟巨鳗贴着船底抬头，身上的电光照出一条通往更深处的窄路。' },
    '潮汐巨口鲨': { intro: '潮声忽然变成整齐的鼓点，海水向船首聚拢，像有什么巨物正在张口。', reveal: '潮汐巨口鲨一口吞下前方的浪头，船边只剩被它咬碎的白色泡沫。' },
    '熔脉鲸': { intro: '黑潮下亮起一条赤色脉络，温度顺着鱼线升高，船灯被映成了暗红色。', reveal: '熔脉鲸带着滚烫的深海气泡浮出，背上的熔光像一座正在移动的火山。' },
    '幽蓝剑鱼': { intro: '一束幽蓝的细光从船侧闪过，鱼线瞬间被切出尖锐的金属声。', reveal: '幽蓝剑鱼以几乎看不见的速度折返，剑吻划开的水面留下一道长久不散的蓝线。' },
    '深渊锤头鲨': { intro: '探照灯外传来沉重的横向撞击，暗流像墙一样朝甲板推来。', reveal: '深渊锤头鲨从黑暗中转身，宽阔的头部把一面潮墙撞成了翻卷的碎光。' },
    '黑棘巨鲹': { intro: '鱼线周围浮起一圈细密黑刺，水面像被无数枚针同时轻轻敲响。', reveal: '黑棘巨鲹甩尾破水，背鳍上的黑棘排成一列，像一把从深处拔出的长刃。' }
  }),
  legendary: Object.freeze({
    '深海灯塔鲸': { intro: '所有船灯同时暗下，只有远处一点暖白灯光沿着鱼线缓缓靠近。', reveal: '深海灯塔鲸从黑暗里升起，背脊上的灯火一盏盏点亮，把裂谷照成了回航的路。' },
    '裂谷古龙': { intro: '海水开始逆着鱼线向上流，裂谷底部传来一声穿过岩层的古老龙吟。', reveal: '裂谷古龙破开黑潮，鳞片里藏着发光的地层，每一次摆尾都让海水倒流。' },
    '逆流利维坦': { intro: '船周的潮水突然全部反向，鱼线像被一只看不见的巨手拉向海沟最深处。', reveal: '逆流利维坦在倒流的海面下睁眼，巨大的身躯把上下方向重新交给了深海。' },
    '星环巨乌贼': { intro: '海底亮起一圈又一圈星环，触手从环心伸出，先缠住了水面上的月光。', reveal: '星环巨乌贼托着整片星环升起，触手划过之处，黑潮像夜空一样展开。' },
    '黑潮海皇': { intro: '远处响起沉重的潮钟，黑色海水向两侧分开，一道王冠般的影子正在靠近。', reveal: '黑潮海皇从分开的海面中升起，周围的潮声像臣服的号角，依次沉入水下。' },
    '海沟天柱鲸': { intro: '垂直的深海里落下一道看不见底的阴影，声呐刻度被它的呼吸一格格抬高。', reveal: '海沟天柱鲸从深处拔地而起，背脊像一座移动的山脉，船只只够停在它的影子里。' },
    '深蓝星龙': { intro: '星点从黑水里逆向升起，沿鱼线聚成一条深蓝龙影，海面像被夜空覆盖。', reveal: '深蓝星龙吐出冷色龙息，整条裂谷被照成星河，它的鳞片在每一颗星光里闪动。' },
    '永夜巨鲨': { intro: '海面上的星光逐盏熄灭，鱼线另一端只剩一股逼近的黑暗和缓慢张开的水纹。', reveal: '永夜巨鲨绕船一周，张口时像把裂谷咬出一道更深的夜门，所有回声都被它吞没。' },
    '潮汐母舰': { intro: '远方潮汐排成舰列，海水一层层向船底推进，鱼线被无数道潮令同时拉直。', reveal: '潮汐母舰拖着整片回流驶过，背上的潮纹像舰桥灯火，指挥黑海向同一个方向航行。' },
    '沉星古鲸': { intro: '一颗暗淡的星光坠入海面，水下传来悠长鲸歌，整艘船在歌声里慢慢下沉。', reveal: '沉星古鲸从星光坠落处浮起，背上驮着一片沉睡的夜空，鲸歌让所有浪花安静下来。' },
    '归潮鲸': { intro: '裂谷里的潮水忽然掉头，船舷边浮起一串绿色航灯，一道鲸影正沿着回流向你靠近。', reveal: '归潮鲸托起最后一段回航潮线，灯光没有消除水压，却让你看清还能坚持多久。', collection: '归潮鲸把一段返航潮汐留在图鉴里；由它炼成的救生竿，每日可挽回一条本会逃脱的鱼。' }
  }),
  [EASTER_EGG_RARITY]: Object.freeze({
    '潜梦水母鱼': { intro: '水面折成一面梦镜，透明的触须从镜后探出，拖着一串还没有醒来的星光。', reveal: '潜梦水母鱼游过船灯，光线在它体内变成一座倒悬的梦境。', collection: '海图上凭空多出一颗梦境新星，潜梦水母鱼把自己的航迹留在裂谷里。' },
    '无声鳐': { intro: '所有声呐同时归零，鱼线没有发出一点声音，却被一股巨大的力量向后拖去。', reveal: '无声鳐翻身掠过船底，连浪花都像被剪掉了一帧，深海第一次安静得看得见。', collection: '海图上的声呐刻度被抹去一格，无声鳐把一段无声航迹留在裂谷里。' },
    '零点灯鱼': { intro: '深海钟声停在零点，钩尖只亮起一粒微光，黑暗里有一双小眼睛靠近。', reveal: '零点灯鱼把一瞬间的黑暗叼出水面，微光沿鱼线返回，像给航海图补上了一个坐标。', collection: '海图上亮起一个零点坐标，零点灯鱼把一瞬间的黑暗留在了收藏里。' },
    '夜班灯鱼': { intro: '船舱警报响到一半突然静音，一尾小鱼拖着急救箱从探照灯外游近。', reveal: '夜班灯鱼把一枚微光贴在你的生命刻度上，像是在说：先坐下，追影的事等休息好了再说。', collection: '裂谷海图旁多了一条值班记录；装备夜班灯鱼后，处理失手事件时选择休整会额外恢复生命。' }
  })
});

// 深海生命值不足时，鱼不会进入鱼缸，而是沿着各自的潮痕逃回裂谷。
// 普通稀有度使用分档演出；传说和彩蛋鱼按鱼名保留独立逃脱文本。
const DEEP_SEA_ESCAPE_PERFORMANCES = Object.freeze({
  common: Object.freeze([
    { intro: '鱼线只轻轻一沉，深海冷压却已经逼近船舷。', reveal: '你勉强扬竿，细小鱼影在最后一刻松钩，带着一点荧光沉回黑暗。' },
    { intro: '探照灯扫过一片碎光，鱼口的动静忽然变得遥远。', reveal: '那条鱼贴着缆绳滑走，只留下几枚气泡，钩尖最终空空荡荡。' }
  ]),
  uncommon: Object.freeze([
    { intro: '鱼线传来一阵急促的颤动，船底的水压警报跟着亮起。', reveal: '鱼影挣开了钩口，绕过船尾的暗流后消失在一片蓝黑色水纹里。' },
    { intro: '一束冷光沿着鱼线向上爬，竿梢被压得几乎贴近甲板。', reveal: '你刚要收线，鱼影便借着回流脱身，只在黑潮里留下一道短暂的鳞光。' }
  ]),
  rare: Object.freeze([
    { intro: '水下传来沉重的撞击，鱼线像被整条海沟拽向更深处。', reveal: '生存警报抢先一步响彻船舱，鱼影趁着你收力的瞬间切断水纹，逃回裂谷。' },
    { intro: '探照灯照出一双逼近的眼睛，船身在暗流里向后滑去。', reveal: '你没有足够余力完成最后一轮牵引，那道鱼影翻身钻入岩缝，钩上只剩冷水。' }
  ]),
  epic: Object.freeze([
    { intro: '海沟像突然合拢，巨大的拉力把鱼线拖出一串刺耳的回响。', reveal: '你咬牙提竿仍没能稳住它，巨影撞开一面潮墙，带着震动沉入无光处。' },
    { intro: '鱼线绷成一道发亮的弧，船灯被巨物的影子完全遮住。', reveal: '生存线已经无法承受这次牵引，鱼影甩尾脱钩，整片海面只剩散开的荧光。' }
  ]),
  legendary: Object.freeze({
    generic: Object.freeze([
      { intro: '传说鱼影已经越过船舷，海沟深处却同时升起刺耳的生存警报。', reveal: '你无力完成收线，巨影带着整片潮汐松开鱼线，重新沉回传说诞生的黑暗。' }
    ]),
    byFish: Object.freeze({
      '深海灯塔鲸': { intro: '深海灯塔鲸已经点亮背脊上的航灯，船舱却先一步亮起生存警报。', reveal: '你无力守住这条引航光带，灯鲸拖着满背灯火断线下沉，裂谷重新暗了下来。' },
      '裂谷古龙': { intro: '裂谷古龙沿着逆流升起，龙吟震得岩层一层层回应。', reveal: '生存线撑不住这次逆流牵引，古龙咬断潮线，带着发光地层回到裂谷底部。' },
      '逆流利维坦': { intro: '逆流利维坦已经把海面倒转，船只被拖向看不见底的深处。', reveal: '你只能松开最后一段力道，利维坦携着倒流海水穿过鱼线，重新隐入反向潮汐。' },
      '星环巨乌贼': { intro: '星环巨乌贼托着一圈圈星环升起，触手缠住了整片月光。', reveal: '你的生存线先于鱼线崩紧，巨乌贼收回触手，连同星环一起沉回海底夜空。' },
      '黑潮海皇': { intro: '黑潮海皇从分开的海面中抬起王冠般的影子，潮钟声震得甲板发颤。', reveal: '你无法承受海皇的潮令，只能看着它收回王冠与黑潮，消失在更深的王座之后。' },
      '海沟天柱鲸': { intro: '海沟天柱鲸从垂直黑暗里拔地而起，背脊像一座移动的山脉。', reveal: '生存线无法撑住这座山脉的牵引，天柱鲸翻入深处，留下逐渐熄灭的声呐刻度。' },
      '深蓝星龙': { intro: '深蓝星龙吐出冷色龙息，整条裂谷被照成一片倒悬星河。', reveal: '你松手避开骤降的水压，星龙收起龙息，沿着星河退回无人能追的深处。' },
      '永夜巨鲨': { intro: '永夜巨鲨绕船一周，海面星光一盏盏熄灭，鱼线像被夜色咬住。', reveal: '生存警报压过了最后一声提竿，巨鲨张口吞回鱼线，带着永夜重新合上裂谷。' },
      '潮汐母舰': { intro: '潮汐母舰拖着整片回流驶过船底，远方潮水像舰队列阵。', reveal: '你无法承受母舰的潮令，鱼线被回流整齐收走，庞大舰影驶回无灯海域。' },
      '沉星古鲸': { intro: '一颗暗淡星光坠入海面，沉星古鲸在悠长鲸歌里托起整片夜空。', reveal: '生存线在鲸歌里逐渐失去力道，古鲸带着坠星沉回海沟，浪花也随之安静。' },
      '归潮鲸': { intro: '归潮鲸已经把绿色航灯推到船边，生存警报却抢先一步亮起。', reveal: '你无力守住这条回航潮线，归潮鲸托着鲸歌沉回裂谷，只留下尚未抵达的灯火。' }
    })
  }),
  [EASTER_EGG_RARITY]: Object.freeze({
    generic: Object.freeze([
      { intro: '彩蛋鱼影把深海变成一面梦境，船上的生存警报却将你拉回现实。', reveal: '你无法完成最后一次提竿，鱼影从现实的缝隙里滑走，只留下一点无法收藏的微光。' }
    ]),
    byFish: Object.freeze({
      '潜梦水母鱼': { intro: '潜梦水母鱼把水面折成一面梦镜，透明触须已经缠住你的鱼线。', reveal: '生存线先一步断开梦境，潜梦水母鱼带着未醒的星光穿回镜后，收藏里没有留下它。' },
      '无声鳐': { intro: '无声鳐掠过船底，所有声呐同时归零，连你的呼吸都像被海水按住。', reveal: '你无力完成无声的牵引，鳐鱼剪断最后一帧浪花，安静地消失在裂谷深处。' },
      '零点灯鱼': { intro: '深海钟声停在零点，零点灯鱼叼着一粒微光靠近钩尖。', reveal: '生存警报惊散了这枚坐标，灯鱼带着零点退回黑暗，海图上没有亮起新的收藏。' },
      '夜班灯鱼': { intro: '夜班灯鱼拖着急救箱游到钩边，最后一格生命警报却盖过了舱内小灯。', reveal: '你没能接过那只急救箱，夜班灯鱼带着微光回到值班深处，海图没有留下新的记录。' }
    })
  })
});

const MAPS = Object.freeze({
  pond: Object.freeze({
    id: 'pond',
    name: '初始鱼塘',
    shortName: '鱼塘',
    description: '熟悉的岸边水面，保留原有鱼池与演出。',
    unlock: () => true,
    fishTypes: null,
    rarityWeights: null,
    trashItems: null,
    randomEvents: null,
    lostItemEvents: null,
    specialMessages: null,
    castIntro: '岸边的水面轻轻晃着。',
    eventPrefix: '[鱼塘回声]'
  }),
  abyss: Object.freeze({
    id: 'abyss',
    name: '深海裂谷',
    shortName: '裂谷',
    description: '远离初始鱼塘的黑潮海域，鱼影、潮声和失手事件都已换成另一套。',
    unlock: userData => getVeteranProgress(userData).unlocked,
    fishTypes: DEEP_SEA_FISH,
    rarityWeights: DEEP_SEA_RARITY_WEIGHTS,
    trashItems: DEEP_SEA_TRASH,
    randomEvents: DEEP_SEA_EVENTS,
    lostItemEvents: DEEP_SEA_LOST_ITEMS,
    specialMessages: DEEP_SEA_MESSAGES,
    specialMessagesByFish: DEEP_SEA_FISH_MESSAGES,
    castIntro: '船底的探照灯切开黑潮，鱼线向裂谷深处垂落。',
    eventPrefix: '[深海事件]'
  })
});

const DEEP_SEA_MAP_ID = 'abyss';
export const MAP_EVENT_INTERACTION_TTL_MS = 15 * 60 * 1000;

// 深海的生存线：生命值不是可交易资源，只在每日刷新时回满。
export const BASE_PLAYER_HEALTH = 200;
export const TANK_HEALTH_PER_LEVEL = 20;
export const HARBOR_HEALTH_PER_LEVEL = 5;
export const DEEP_SEA_TRAVEL_COST = 1000;
export const DEEP_SEA_CAST_HEALTH_COST = 10;
export const DEEP_SEA_ROD_ATTRIBUTE_MULTIPLIER = 0.7;
export const DEEP_SEA_FISHBALL_RATE = 0.25;
export const DEEP_SEA_SPECIAL_ROD_FISHBALL_RATE = 0.4;
// 默认与每日钓鱼次数刷新保持一致；实际触发时间由 dailyResetHour 配置决定。
export const DEEP_SEA_NIGHT_RETURN_HOUR = 0;

const DEEP_SEA_DAMAGE_PROFILES = Object.freeze({
  common: Object.freeze({ chance: 0.08, min: 3, max: 7 }),
  uncommon: Object.freeze({ chance: 0.14, min: 4, max: 10 }),
  rare: Object.freeze({ chance: 0.23, min: 6, max: 15 }),
  epic: Object.freeze({ chance: 0.34, min: 10, max: 22 }),
  legendary: Object.freeze({ chance: 0.52, min: 18, max: 36 }),
  [EASTER_EGG_RARITY]: Object.freeze({ chance: 0.62, min: 24, max: 48 })
});

const DEEP_SEA_DAMAGE_SCENES = Object.freeze([
  '一股冷压突然撞上船舷，护具发出沉闷的回响。',
  '鱼影甩尾带起暗流，缆绳猛地勒住你的手臂。',
  '深海荧光在眼前炸开，耳边只剩尖锐的嗡鸣。',
  '钩线拖着你向下坠了一瞬，甲板上的警示灯连闪数次。'
]);

export function getPlayerMaxHealth(userData = {}, harborLevel = 0) {
  const tankLevel = Math.max(0, Math.floor(Number(userData?.tankLevel || 0)));
  const normalizedHarborLevel = Math.max(0, Math.floor(Number(harborLevel || 0)));
  return BASE_PLAYER_HEALTH + tankLevel * TANK_HEALTH_PER_LEVEL + normalizedHarborLevel * HARBOR_HEALTH_PER_LEVEL;
}

export function ensurePlayerHealth(userData = {}, options = {}) {
  if (!userData || typeof userData !== 'object') return { current: 0, max: 0, date: '' };
  const requestedMax = Number(options.maxHealth || getPlayerMaxHealth(userData, options.harborLevel || 0));
  const dayKey = String(options.dayKey || '').trim();
  const previousDate = String(userData.healthDate || '').trim();
  const storedMax = dayKey && previousDate !== dayKey ? 0 : Number(userData.healthMax);
  // Keep the shared cap stable within one fishing day; recalculate it on the next daily refill.
  const max = Math.max(
    BASE_PLAYER_HEALTH,
    Math.floor(Number.isFinite(requestedMax) ? requestedMax : BASE_PLAYER_HEALTH),
    Math.floor(Number.isFinite(storedMax) ? storedMax : BASE_PLAYER_HEALTH)
  );
  const current = Number(userData.health);
  userData.healthMax = max;
  if (dayKey && previousDate !== dayKey) {
    userData.health = max;
    userData.healthDate = dayKey;
  } else {
    userData.health = Number.isFinite(current) ? Math.max(0, Math.min(max, Math.floor(current))) : max;
    if (dayKey) userData.healthDate = dayKey;
  }
  return {
    current: userData.health,
    max,
    date: String(userData.healthDate || '')
  };
}

export function applyHealthDamage(userData, damage, options = {}) {
  const state = ensurePlayerHealth(userData, options);
  const amount = Math.max(0, Math.floor(Number(damage) || 0));
  const before = state.current;
  const after = Math.max(0, before - amount);
  userData.health = after;
  return {
    amount: before - after,
    before,
    after,
    max: state.max,
    depleted: after <= 0
  };
}

export function applyHealthRecovery(userData, recovery, options = {}) {
  const state = ensurePlayerHealth(userData, options);
  const amount = Math.max(0, Math.floor(Number(recovery) || 0));
  const before = state.current;
  const after = before <= 0 && options.allowRevive !== true
    ? 0
    : Math.min(state.max, before + amount);
  userData.health = after;
  return {
    amount: after - before,
    before,
    after,
    max: state.max,
    depleted: after <= 0
  };
}

// 深海极速结算和单竿结算共用同一条停航规则，避免生命值归零后多抛一竿。
export function shouldStopDeepSeaFishing(mapContext, healthState) {
  if (!mapContext?.isAlternate) return false;
  const current = Number(healthState?.current);
  return !Number.isFinite(current) || current <= 0;
}

export function getDeepSeaDamageProfile(rarity) {
  const profile = DEEP_SEA_DAMAGE_PROFILES[rarity] || DEEP_SEA_DAMAGE_PROFILES.common;
  return { ...profile };
}

export function getDeepSeaEscapePerformance(fish = {}, options = {}) {
  const rarity = String(fish?.rarity || 'common');
  const configured = DEEP_SEA_ESCAPE_PERFORMANCES[rarity] || DEEP_SEA_ESCAPE_PERFORMANCES.common;
  const random = typeof options.random === 'function' ? options.random : Math.random;
  const specific = configured.byFish?.[fish?.name];
  if (specific) {
    return {
      rarity,
      fishName: String(fish?.name || ''),
      specific: true,
      intro: specific.intro,
      reveal: specific.reveal
    };
  }
  const pool = Array.isArray(configured) ? configured : configured.generic;
  const randomIndex = pool?.length
    ? Math.min(pool.length - 1, Math.max(0, Math.floor(Number(random()) * pool.length)))
    : 0;
  const fallback = pool?.length ? pool[randomIndex] : DEEP_SEA_ESCAPE_PERFORMANCES.common[0];
  return {
    rarity,
    fishName: String(fish?.name || ''),
    specific: false,
    intro: fallback.intro,
    reveal: fallback.reveal
  };
}

function scaleTowardBase(value, base) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return base + (numeric - base) * DEEP_SEA_ROD_ATTRIBUTE_MULTIPLIER;
}

// 普通鱼竿在深海会被水压削弱；炼制竿和祈愿竿保留各自的完整属性。
export function getDeepSeaRodAttributes(rod = {}, mapContext = null) {
  if (!rod || !mapContext?.isAlternate || rod.sourceLegendary || rod.sourceLottery) return rod;
  return {
    ...rod,
    waitMultiplier: scaleTowardBase(rod.waitMultiplier, 1),
    catchRateBonus: scaleTowardBase(rod.catchRateBonus, 0),
    failProtection: scaleTowardBase(rod.failProtection, 0),
    baitPreserveChance: scaleTowardBase(rod.baitPreserveChance, 0),
    catchCoinBonus: scaleTowardBase(rod.catchCoinBonus, 0),
    signalBonusCoins: scaleTowardBase(rod.signalBonusCoins, 0),
    sizeMultiplier: scaleTowardBase(rod.sizeMultiplier, 1),
    weightMultiplier: scaleTowardBase(rod.weightMultiplier, 1),
    minSizeRatio: scaleTowardBase(rod.minSizeRatio, 0),
    minWeightRatio: scaleTowardBase(rod.minWeightRatio, 0),
    rarityBias: Object.fromEntries(
      Object.entries(rod.rarityBias || {}).map(([rarity, value]) => [rarity, scaleTowardBase(value, 0)])
    )
  };
}

export function rollDeepSeaFishDamage(fish, options = {}) {
  const profile = getDeepSeaDamageProfile(fish?.rarity);
  const random = typeof options.random === 'function' ? options.random : Math.random;
  const damageMultiplier = Math.max(0, Number(options.damageMultiplier ?? 1));
  if (random() >= profile.chance) {
    return { triggered: false, damage: 0, profile, scene: '' };
  }
  const rawDamage = profile.min + Math.floor(random() * (profile.max - profile.min + 1));
  const damage = Math.max(1, Math.floor(rawDamage * damageMultiplier));
  const scene = DEEP_SEA_DAMAGE_SCENES[Math.floor(random() * DEEP_SEA_DAMAGE_SCENES.length)];
  return { triggered: true, damage, profile, scene };
}

export function rollDeepSeaEventDamage(event, options = {}) {
  const profile = event?.healthDamage;
  if (!profile) return { triggered: false, damage: 0, scene: '' };
  const random = typeof options.random === 'function' ? options.random : Math.random;
  const damageMultiplier = Math.max(0, Number(options.damageMultiplier ?? 1));
  const chance = Math.max(0, Math.min(1, Number(profile.chance ?? 1)));
  if (random() >= chance) return { triggered: false, damage: 0, scene: '' };
  const min = Math.max(0, Math.floor(Number(profile.min || 0)));
  const max = Math.max(min, Math.floor(Number(profile.max ?? min)));
  const rawDamage = min + Math.floor(random() * (max - min + 1));
  const damage = Math.max(0, Math.floor(rawDamage * damageMultiplier));
  const scene = DEEP_SEA_DAMAGE_SCENES[Math.floor(random() * DEEP_SEA_DAMAGE_SCENES.length)];
  return { triggered: damage > 0, damage, scene };
}

export function getDeepSeaSpecialRodProfile(rod = {}) {
  if (!rod?.sourceLegendary) {
    return {
      enabled: false,
      healthCost: 0,
      healthCostReduction: 0,
      healthCostBonus: 0,
      healthRecovery: 0,
      lastBreathCatch: false,
      fishballRate: DEEP_SEA_FISHBALL_RATE,
      label: ''
    };
  }
  const pressure = Math.max(0, Number(rod.catchRateBonus || 0)) * 20 + Math.max(0, Number(rod.failProtection || 0)) * 4;
  const healthCost = Math.max(6, Math.min(14, 7 + Math.round(pressure)));
  const healthCostReduction = Math.max(0, Math.floor(Number(rod.deepSeaHealthCostReduction || 0)));
  const healthCostBonus = Math.max(0, Math.floor(Number(rod.deepSeaHealthCostBonus || 0)));
  const healthRecovery = Math.max(0, Math.floor(Number(rod.deepSeaHealthRecovery || 0)));
  const fishballRate = Math.max(
    DEEP_SEA_SPECIAL_ROD_FISHBALL_RATE,
    Math.min(0.65, DEEP_SEA_SPECIAL_ROD_FISHBALL_RATE + Number(rod.deepSeaFishballRateBonus || 0))
  );
  return {
    enabled: true,
    healthCost,
    healthCostReduction,
    healthCostBonus,
    healthRecovery,
    lastBreathCatch: Boolean(rod.deepSeaLastBreathCatch),
    fishballRate,
    label: rod.name || '炼制鱼竿'
  };
}

export function getDeepSeaCastHealthCost(rodProfile = {}, easterEggEffect = {}) {
  const reduction = Math.max(
    0,
    Math.floor(Number(rodProfile.healthCostReduction || 0)) + Math.floor(Number(easterEggEffect.deepSeaHealthCostReduction || 0))
  );
  const bonus = Math.max(
    0,
    Math.floor(Number(rodProfile.healthCostBonus || 0)) + Math.floor(Number(easterEggEffect.deepSeaHealthCostBonus || 0))
  );
  return Math.max(0, DEEP_SEA_CAST_HEALTH_COST + bonus - reduction);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function countUnlockedAchievements(userData) {
  return Object.values(userData?.achievements || {})
    .filter(item => item === true || item?.unlocked || item?.completed).length;
}

export function getVeteranProgress(userData = {}) {
  const total = Math.max(0, Number(userData.total || 0));
  const allTimeFish = Array.isArray(userData.allTimeFish) ? userData.allTimeFish.length : 0;
  const tankLevel = Math.max(0, Number(userData.tankLevel || 0));
  const releaseTier = Math.max(0, Number(userData.releaseEcho?.tier || 0));
  const achievements = countUnlockedAchievements(userData);
  const score = clamp(
    total / 24 + allTimeFish / 18 + tankLevel * 1.8 + releaseTier * 1.5 + achievements / 6,
    0,
    12
  );
  const unlocked = total >= 12 || allTimeFish >= 10 || tankLevel >= 1 || releaseTier >= 1 || achievements >= 3;
  return {
    score,
    unlocked,
    tier: score >= 7 ? 'old_salt' : score >= 3 ? 'seasoned' : unlocked ? 'familiar' : 'newcomer'
  };
}

export function getMapProfile(mapId = 'pond') {
  return MAPS[mapId] || MAPS.pond;
}

function normalizeMapEventPayload(event = {}) {
  const profile = event.healthDamage && typeof event.healthDamage === 'object'
    ? event.healthDamage
    : null;
  return {
    id: String(event.id || ''),
    title: String(event.title || ''),
    message: String(event.message || ''),
    effect: String(event.effect || ''),
    followChoice: String(event.followChoice || ''),
    holdChoice: String(event.holdChoice || ''),
    followStage: String(event.followStage || ''),
    holdStage: String(event.holdStage || ''),
    healthDamage: profile ? {
      chance: Math.max(0, Math.min(1, Number(profile.chance) || 0)),
      min: Math.max(0, Math.floor(Number(profile.min) || 0)),
      max: Math.max(0, Math.floor(Number(profile.max) || 0))
    } : null
  };
}

export function normalizeMapId(mapId = 'pond') {
  const value = String(mapId || '').trim().toLowerCase();
  if (value === 'abyss' || value === 'deep' || value === 'deep_sea' || value === 'deep sea' || value === '深海' || value === '深海裂谷' || value === '裂谷') return DEEP_SEA_MAP_ID;
  return 'pond';
}

export function ensureMapState(userData = {}) {
  if (!userData.mapState || typeof userData.mapState !== 'object' || Array.isArray(userData.mapState)) {
    userData.mapState = {};
  }
  userData.mapState.current = normalizeMapId(userData.mapState.current);
  if (!userData.mapState.visits || typeof userData.mapState.visits !== 'object') userData.mapState.visits = {};
  if (!userData.mapState.catches || typeof userData.mapState.catches !== 'object') userData.mapState.catches = {};
  if (!userData.mapState.discoveries || typeof userData.mapState.discoveries !== 'object') userData.mapState.discoveries = {};
  if (!userData.mapState.events || typeof userData.mapState.events !== 'object') userData.mapState.events = {};
  userData.mapState.lastGroupId = String(userData.mapState.lastGroupId || '').trim();
  userData.mapState.lastDisplayName = String(userData.mapState.lastDisplayName || '').trim();
  userData.mapState.lastReturnAt = Math.max(0, Number(userData.mapState.lastReturnAt || 0));
  if (!userData.mapState.abyss || typeof userData.mapState.abyss !== 'object') userData.mapState.abyss = {};
  const abyss = userData.mapState.abyss;
  abyss.echo = Math.max(0, Math.min(20, Math.floor(Number(abyss.echo || 0))));
  abyss.chart = Math.max(0, Math.min(20, Math.floor(Number(abyss.chart || 0))));
  abyss.heat = Math.max(0, Math.min(20, Math.floor(Number(abyss.heat || 0))));
  abyss.nextCastBonusUntil = Math.max(0, Number(abyss.nextCastBonusUntil || 0));
  const pendingEvent = userData.mapState.pendingEvent;
  if (
    pendingEvent &&
    typeof pendingEvent === 'object' &&
    pendingEvent.kind === 'story' &&
    getFishingStoryEvent(pendingEvent.storyId) &&
    Number(pendingEvent.expiresAt) > Number(pendingEvent.createdAt)
  ) {
    userData.mapState.pendingEvent = {
      kind: 'story',
      storyId: String(pendingEvent.storyId),
      mapId: normalizeMapId(pendingEvent.mapId),
      groupId: String(pendingEvent.groupId || '').trim(),
      dayKey: String(pendingEvent.dayKey || '').trim(),
      createdAt: Math.max(0, Number(pendingEvent.createdAt) || 0),
      expiresAt: Math.max(0, Number(pendingEvent.expiresAt) || 0)
    };
    return userData.mapState;
  }
  const pendingEffect = String(pendingEvent?.event?.effect || '');
  if (
    pendingEvent &&
    typeof pendingEvent === 'object' &&
    ['echo', 'chart', 'heat'].includes(pendingEffect) &&
    Number(pendingEvent.expiresAt) > Number(pendingEvent.createdAt)
  ) {
    userData.mapState.pendingEvent = {
      id: String(pendingEvent.id || ''),
      mapId: normalizeMapId(pendingEvent.mapId),
      groupId: String(pendingEvent.groupId || '').trim(),
      dayKey: String(pendingEvent.dayKey || '').trim(),
      createdAt: Math.max(0, Number(pendingEvent.createdAt) || 0),
      expiresAt: Math.max(0, Number(pendingEvent.expiresAt) || 0),
      event: normalizeMapEventPayload({ ...pendingEvent.event, effect: pendingEffect })
    };
  } else {
    userData.mapState.pendingEvent = null;
  }
  return userData.mapState;
}

export function queueMapEventInteraction(userData, event, options = {}) {
  if (!userData || !event || !['echo', 'chart', 'heat'].includes(String(event.effect || ''))) {
    return { queued: false, reason: 'invalid_event' };
  }
  const now = Math.max(0, Number(options.now) || Date.now());
  const mapState = ensureMapState(userData);
  if (Number(mapState.pendingEvent?.expiresAt || 0) > now) {
    return { queued: false, reason: 'pending_exists', pending: mapState.pendingEvent };
  }
  const pending = {
    id: `${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    mapId: normalizeMapId(options.mapId || DEEP_SEA_MAP_ID),
    groupId: String(options.groupId || '').trim(),
    dayKey: String(options.dayKey || '').trim(),
    createdAt: now,
    expiresAt: now + MAP_EVENT_INTERACTION_TTL_MS,
    event: normalizeMapEventPayload(event)
  };
  mapState.pendingEvent = pending;
  return { queued: true, pending };
}

export function clearMapEventInteraction(userData) {
  const mapState = ensureMapState(userData);
  const pending = mapState.pendingEvent;
  mapState.pendingEvent = null;
  return pending;
}

export function queueFishingStoryInteraction(userData, options = {}) {
  if (!userData || typeof userData !== 'object') return { queued: false, reason: 'invalid_user' };
  const random = typeof options.random === 'function' ? options.random : Math.random;
  const now = Math.max(0, Number(options.now) || Date.now());
  const mapState = ensureMapState(userData);
  if (Number(mapState.pendingEvent?.expiresAt || 0) > now) {
    return { queued: false, reason: 'pending_exists', pending: mapState.pendingEvent };
  }
  if (random() >= FISHING_STORY_TRIGGER_CHANCE) return { queued: false, reason: 'not_triggered' };

  const eventRoll = Math.max(0, Math.min(0.999999999, Number(random()) || 0));
  const event = FISHING_STORY_EVENTS[Math.floor(eventRoll * FISHING_STORY_EVENTS.length)];
  const pending = {
    kind: 'story',
    storyId: event.id,
    mapId: normalizeMapId(options.mapId),
    groupId: String(options.groupId || '').trim(),
    dayKey: String(options.dayKey || '').trim(),
    createdAt: now,
    expiresAt: now + FISHING_STORY_TTL_MS
  };
  mapState.pendingEvent = pending;
  return { queued: true, pending, event };
}

function applyFishingStoryEffect(userData, outcome, mapId, options = {}) {
  const effect = outcome?.effect || {};
  if (effect.type === 'ticket') {
    userData.tickets = (userData.tickets || 0) + effect.amount;
    return `获得额外钓鱼券 ×${effect.amount}。`;
  }
  if (effect.type === 'coins') {
    const before = Math.max(0, Math.floor(Number(userData.coins) || 0));
    const after = Math.max(0, before + Math.floor(Number(effect.amount) || 0));
    userData.coins = after;
    const difference = after - before;
    return difference > 0 ? `获得 ${difference} 鱼蛋。` : difference < 0 ? `损失 ${Math.abs(difference)} 鱼蛋。` : '鱼蛋余额没有变化。';
  }

  if (effect.type === 'bait') {
    const bait = BAIT_CATALOG[effect.id];
    if (!bait) return '鱼饵没有发生变化。';
    if (!userData.baitInventory || typeof userData.baitInventory !== 'object') userData.baitInventory = {};
    const amount = Math.floor(Number(effect.amount) || 0);
    if (amount > 0) {
      userData.baitInventory[bait.id] = Math.max(0, Number(userData.baitInventory[bait.id]) || 0) + amount;
      return `获得 ${bait.name} x${amount}。`;
    }
    const lost = Math.min(Math.max(0, Number(userData.baitInventory[bait.id]) || 0), Math.abs(amount));
    userData.baitInventory[bait.id] = Math.max(0, Number(userData.baitInventory[bait.id]) || 0) - lost;
    if (lost > 0) return `损失 ${bait.name} x${lost}。`;
    const fallback = Math.floor(Number(effect.fallbackCoins) || 0);
    const before = Math.max(0, Math.floor(Number(userData.coins) || 0));
    userData.coins = Math.max(0, before + fallback);
    const difference = userData.coins - before;
    return difference < 0 ? `没有备用鱼饵可丢，改为损失 ${Math.abs(difference)} 鱼蛋。` : '没有备用鱼饵可丢，这次没有损失库存。';
  }

  if (effect.type === 'health') {
    if (normalizeMapId(mapId) === DEEP_SEA_MAP_ID) {
      const rawAmount = Math.abs(Math.floor(Number(effect.amount) || 0));
      const damageMultiplier = Math.max(0, Math.min(1, Number(options.damageMultiplier ?? 1)));
      const amount = Number(effect.amount) < 0 ? Math.floor(rawAmount * damageMultiplier) : rawAmount;
      const health = Number(effect.amount) < 0
        ? applyHealthDamage(userData, amount, options)
        : applyHealthRecovery(userData, amount, options);
      return {
        text: Number(effect.amount) < 0 ? `生命值减少 ${health.amount} 点。` : `生命值恢复 ${health.amount} 点。`,
        health: ensurePlayerHealth(userData, options)
      };
    }
    const fallback = healthPointsToFishEggs(effect.amount, options.healthPointCoinValue);
    const before = Math.max(0, Math.floor(Number(userData.coins) || 0));
    userData.coins = Math.max(0, before + fallback);
    const difference = userData.coins - before;
    return difference > 0
      ? `这片水域没有深海生命线，替代奖励为 ${difference} 鱼蛋。`
      : difference < 0
        ? `这片水域没有深海生命线，替代损失为 ${Math.abs(difference)} 鱼蛋。`
        : '这片水域没有深海生命线，资源没有变化。';
  }

  return '没有获得额外物资。';
}

export function resolveMapEventInteraction(userData, choice, options = {}) {
  const mapState = ensureMapState(userData);
  const pending = mapState.pendingEvent;
  if (!pending) return { ok: false, reason: 'no_pending_event' };
  const now = Math.max(0, Number(options.now) || Date.now());
  if (pending.expiresAt <= now) {
    mapState.pendingEvent = null;
    return { ok: false, reason: 'expired', pending };
  }
  if (options.dayKey && pending.dayKey && pending.dayKey !== String(options.dayKey)) {
    mapState.pendingEvent = null;
    return { ok: false, reason: 'stale_day', pending };
  }
  if (pending.kind === 'story') {
    const event = getFishingStoryEvent(pending.storyId);
    const result = rollFishingStoryOutcome(event, choice, options.random);
    if (!result) return { ok: false, reason: 'invalid_choice', pending };
    mapState.pendingEvent = null;
    recordMapEvent(userData, pending.mapId);
    const applied = applyFishingStoryEffect(userData, result.outcome, pending.mapId, options);
    const route = result.outcome.effect.amount > 0 ? 'gain' : 'loss';
    return {
      ok: true,
      kind: 'story',
      pending,
      event,
      action: result.action,
      outcome: result.outcome,
      effectText: typeof applied === 'string' ? applied : applied.text,
      aftermath: rollEventAftermath(userData, route, options.random),
      health: typeof applied === 'string' ? null : applied.health
    };
  }
  if (!['follow', 'rest'].includes(choice)) return { ok: false, reason: 'invalid_choice', pending };

  mapState.pendingEvent = null;
  recordMapEvent(userData, pending.mapId);
  if (choice === 'rest') {
    const recoveryBonus = Math.max(0, Math.min(16, Number(options.restRecoveryBonus || 0)));
    const recovery = applyHealthRecovery(userData, 6 + recoveryBonus, options);
    const health = ensurePlayerHealth(userData, options);
    return { ok: true, choice, pending, recovery, health, aftermath: rollEventAftermath(userData, choice, options.random) };
  }

  const eventResult = applyMapEvent(userData, pending.event, now);
  mapState.abyss.tracked = true;
  const eventDamage = rollDeepSeaEventDamage(pending.event, {
    random: options.random,
    damageMultiplier: 1.5 * Math.max(0, Number(options.damageMultiplier ?? 1))
  });
  const damage = eventDamage.triggered
    ? applyHealthDamage(userData, eventDamage.damage, options)
    : null;
  const health = ensurePlayerHealth(userData, options);
  return { ok: true, choice, pending, eventResult, eventDamage, damage, health, aftermath: rollEventAftermath(userData, choice, options.random) };
}

export function getCurrentMapId(userData = {}) {
  return ensureMapState(userData).current;
}

export function canAccessMap(userData, mapId) {
  const profile = getMapProfile(normalizeMapId(mapId));
  return Boolean(profile.unlock?.(userData));
}

export function getMapInfluence(userData = {}, mapId = 'abyss') {
  const normalizedMapId = normalizeMapId(mapId);
  if (normalizedMapId !== DEEP_SEA_MAP_ID) {
    return { score: 0, label: '岸边熟悉感', catchRateBonus: 0, rarityBias: {}, eventChance: 0 };
  }
  const veteran = getVeteranProgress(userData);
  const affinity = clamp(veteran.score / 12, 0, 1);
  const echo = ensureMapState(userData).abyss;
  const echoBonus = echo.echo > 0 ? Math.min(0.002, echo.echo * 0.00025) : 0;
  return {
    score: veteran.score,
    label: affinity >= 0.65 ? '老鱼匠的航感' : affinity >= 0.25 ? '熟悉水性的手感' : '岸边留下的水声',
    catchRateBonus: 0.0015 * affinity + echoBonus,
    rarityBias: {
      rare: 0.0006 * affinity,
      epic: 0.00025 * affinity,
      legendary: 0.00008 * affinity
    },
    eventChance: 0.025 * affinity
  };
}

export function getMapContext(userData = {}, mapId = null) {
  const id = normalizeMapId(mapId || getCurrentMapId(userData));
  const profile = getMapProfile(id);
  const influence = getMapInfluence(userData, id);
  return {
    ...profile,
    id,
    influence,
    fishTypes: profile.fishTypes,
    rarityWeights: profile.rarityWeights,
    trashItems: profile.trashItems,
    randomEvents: profile.randomEvents,
    lostItemEvents: profile.lostItemEvents,
    specialMessages: profile.specialMessages,
    specialMessagesByFish: profile.specialMessagesByFish,
    isAlternate: id !== 'pond'
  };
}

export function getMapFishTemplateByName(mapId, name) {
  const profile = getMapProfile(normalizeMapId(mapId));
  for (const list of Object.values(profile.fishTypes || {})) {
    const found = (list || []).find(item => item.name === name);
    if (found) return found;
  }
  return null;
}

export function getMapFishTypes(mapId) {
  return getMapProfile(normalizeMapId(mapId)).fishTypes;
}

export function applyMapEvent(userData, event, now = Date.now()) {
  if (!event || !userData) return null;
  const mapState = ensureMapState(userData);
  const abyss = mapState.abyss;
  const effect = String(event.effect || '');
  if (effect === 'echo') abyss.echo = Math.min(20, abyss.echo + 1);
  if (effect === 'chart') abyss.chart = Math.min(20, abyss.chart + 1);
  if (effect === 'heat') abyss.heat = Math.min(20, abyss.heat + 1);
  if (abyss.nextCastBonusUntil <= now) delete abyss.tracked;
  abyss.nextCastBonusUntil = Math.max(abyss.nextCastBonusUntil, now + 24 * 60 * 60 * 1000);
  return {
    effect,
    label: effect === 'chart' ? '裂谷航图记住了一笔' : effect === 'heat' ? '热流在钩边留下一点余温' : '深海回声贴近了你的船',
    nextCastHint: '下一次抛竿会带着这段回声。'
  };
}

export function consumeMapEventBonus(userData, now = Date.now()) {
  const state = ensureMapState(userData).abyss;
  if (state.nextCastBonusUntil <= now) return 0;
  state.nextCastBonusUntil = 0;
  const bonus = state.tracked === true ? 0.08 : 0.003;
  delete state.tracked;
  return bonus;
}

export function recordMapVisit(userData, mapId) {
  const state = ensureMapState(userData);
  const id = normalizeMapId(mapId);
  state.visits[id] = Math.max(0, Number(state.visits[id] || 0)) + 1;
  return state.visits[id];
}

export function recordMapCatch(userData, fish, mapId) {
  const state = ensureMapState(userData);
  const id = normalizeMapId(mapId);
  state.catches[id] = Math.max(0, Number(state.catches[id] || 0)) + 1;
  if (fish?.name) {
    if (!Array.isArray(state.discoveries[id])) state.discoveries[id] = [];
    if (!state.discoveries[id].includes(fish.name)) state.discoveries[id].push(fish.name);
  }
  return state;
}

export function recordMapEvent(userData, mapId) {
  const state = ensureMapState(userData);
  const id = normalizeMapId(mapId);
  state.events[id] = Math.max(0, Number(state.events[id] || 0)) + 1;
  return state.events[id];
}

export const FISHING_MAPS = MAPS;
