import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

export const DATA_DIR = path.join(PLUGIN_ROOT, 'fishdata');
export const RESOURCE_DIR = path.join(PLUGIN_ROOT, 'resources');
export const BACKGROUND_DIR = path.join(RESOURCE_DIR, 'backgrounds');
export const GENERATED_DIR = path.join(RESOURCE_DIR, 'generated');
export const TEMPLATE_DIR = path.join(RESOURCE_DIR, 'panel');

export const FISH_DATA_FILE = `${DATA_DIR}/fishData.json`;
export const CONFIG_FILE = `${DATA_DIR}/fishConfig.json`;
export const BAIT_DATA_FILE = `${DATA_DIR}/baitData.json`;
export const LOST_ITEMS_FILE = `${DATA_DIR}/lostItems.json`;
export const WORLD_STATE_FILE = `${DATA_DIR}/worldState.json`;

export const BASE_CATCH_RATE = 0.20;
export const HIDDEN_PITY_CATCH_BONUS = 0.25;
export const ACHIEVEMENT_CATCH_RATE_SOFT_CAP = 0.03;
export const BAIT_PRESERVE_CHANCE_CAP = 0.75;

export const DEFAULT_TANK_CAPACITY = 5;
export const TANK_UPGRADE_SIZE = 5;
export const TANK_UPGRADE_EXTRA_CASTS = 2;
export const MAX_TANK_LEVEL = 10;
export const MAX_TANK_CAPACITY = DEFAULT_TANK_CAPACITY + MAX_TANK_LEVEL * TANK_UPGRADE_SIZE;

export const EASTER_EGG_RARITY = '？';

export const RARITY_PRIORITY = {
  [EASTER_EGG_RARITY]: 6,
  easterEgg: 6,
  legendary: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1
};

export const RARITY_LABELS = {
  common: 'common',
  uncommon: 'uncommon',
  rare: 'rare',
  epic: 'epic',
  legendary: 'legendary',
  [EASTER_EGG_RARITY]: EASTER_EGG_RARITY
};

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', EASTER_EGG_RARITY];

// 价格基准：
// legendary + 彩蛋鱼的上鱼概率为 1.25% + 0.75% = 2%，二者不可出售但统一视作 1500 价值。
// 因此稀有鱼基准期望为 1500 * 2% = 30 鱼蛋/次成功上鱼；可售鱼区间按 30 / 当前稀有度概率反推后取整。
export const FISH_VALUE_BASELINE = {
  referenceValue: 1500,
  referenceCatchWeight: 0.02,
  referenceExpectedValue: 30
};

export const RARITY_VALUE_LIMITS = {
  common: { min: 35, max: 80 },
  uncommon: { min: 75, max: 165 },
  rare: { min: 150, max: 330 },
  epic: { min: 280, max: 620 },
  legendary: { min: 1500, max: 1500 },
  [EASTER_EGG_RARITY]: { min: 1500, max: 1500 }
};

export const RARITY_SELL_LIMITS = {
  common: RARITY_VALUE_LIMITS.common,
  uncommon: RARITY_VALUE_LIMITS.uncommon,
  rare: RARITY_VALUE_LIMITS.rare,
  epic: RARITY_VALUE_LIMITS.epic,
  legendary: { min: 0, max: 0 },
  [EASTER_EGG_RARITY]: { min: 0, max: 0 }
};

export const EASTER_EGG_EFFECTS = {
  '愿望锦鲤': {
    catchRateBonus: 0.03,
    description: '上鱼率 +3 个百分点。'
  },
  '月光玻璃鱼': {
    permanentDailyCasts: 1,
    description: '装备后每日钓鱼次数 +1。'
  },
  '星尘飞鱼': {
    rarityBias: { common: -0.012, uncommon: -0.008, rare: 0.01, epic: 0.007, legendary: 0.003 },
    description: '降低 common、uncommon 权重，提高 rare、epic、legendary 权重。'
  },
  '时间沙漏鱼': {
    waitMultiplier: -0.08,
    emptyStreakCatchRateBonus: 0.02,
    emptyStreakCatchRateBonusCap: 0.04,
    description: '等待时间缩短 8%。连续空竿时每竿额外 +2 个百分点上鱼率，最多 +4 个百分点。'
  },
  '反方向的鱼': {
    failProtection: 0.055,
    description: '有 5.5% 概率将一次空竿改为上鱼。'
  },
  '不存在的鱼': {
    catchCoinBonusRate: 0.08,
    description: '每次成功上鱼额外获得该鱼售价 8% 的鱼蛋。'
  },
  '空指针鲤': {
    baitPreserveChance: 0.28,
    description: '使用非默认鱼饵时，有 28% 概率不消耗鱼饵。'
  },
  '铁yu...?': {
    baitEffectAmplifier: 0.05,
    description: '鱼饵提供的加成提高 5%。'
  },
  '闲鱼': {
    recycleOwnTrash: true,
    description: '钓到垃圾、捞到失物，或少量失手转为垃圾时，自动回收为鱼蛋。'
  },
  '端午𩽾𩾌': {
    aliases: ['端午', '端午鱼', '端午彩蛋', '端午彩蛋鱼', '端午鮟鱇', '端午鮟鱇鱼', '端午鮟鱇魚', '粽叶鱼', '五色线鱼'],
    baitPreserveChance: 0.16,
    failProtection: 0.04,
    description: '使用非默认鱼饵时有 16% 概率不消耗，空竿保护 +4 个百分点。'
  },
  '潜梦水母鱼': {
    sourceMap: '深海裂谷',
    deepSeaDamageReduction: 0.24,
    deepSeaHealthCostReduction: 3,
    description: '深海鱼影与事件伤害降低 24%，每竿深海生命消耗 -3。'
  },
  '无声鳐': {
    sourceMap: '深海裂谷',
    deepSeaDamageReduction: 0.14,
    deepSeaFishballRateBonus: 0.04,
    deepSeaHealthRecovery: 4,
    description: '深海鱼影与事件伤害降低 14%，深海额外鱼蛋比例 +4 个百分点，成功起鱼恢复 4 点生命。'
  },
  '零点灯鱼': {
    sourceMap: '深海裂谷',
    deepSeaFishballRateBonus: 0.09,
    deepSeaHealthCostBonus: 1,
    description: '深海额外鱼蛋比例 +9 个百分点，每竿深海生命消耗 +1。'
  },
  '夜班灯鱼': {
    sourceMap: '深海裂谷',
    deepSeaEventRestRecoveryBonus: 8,
    description: '深海失手后选择收竿休整时额外恢复 8 点生命；追踪回声的风险与收益不变'
  }
};

// 生命药剂只恢复当前日生命值，不改变生命上限。value 是祈愿经济模型中的鱼蛋等价价值，
// 百分比药剂会按玩家当日实际生命上限计算，因此鱼缸/渔港成长也会提高它的实际收益。
export const HEALTH_POTION_CATALOG = Object.freeze({
  health_potion_fixed_small: {
    id: 'health_potion_fixed_small',
    name: '小型固定血瓶',
    aliases: ['小血瓶', '小型血瓶', '固定小血瓶', '小型固定恢复'],
    restoreType: 'fixed',
    restoreAmount: 35,
    value: 85,
    description: '固定恢复 35 点生命值。'
  },
  health_potion_fixed_medium: {
    id: 'health_potion_fixed_medium',
    name: '中型固定血瓶',
    aliases: ['中血瓶', '中型血瓶', '固定中血瓶', '中型固定恢复'],
    restoreType: 'fixed',
    restoreAmount: 75,
    value: 182,
    description: '固定恢复 75 点生命值。'
  },
  health_potion_fixed_large: {
    id: 'health_potion_fixed_large',
    name: '大型固定血瓶',
    aliases: ['大血瓶', '大型血瓶', '固定大血瓶', '大型固定恢复'],
    restoreType: 'fixed',
    restoreAmount: 130,
    value: 315,
    description: '固定恢复 130 点生命值。'
  },
  health_potion_percent_small: {
    id: 'health_potion_percent_small',
    name: '小型百分比血瓶',
    aliases: ['小百分比血瓶', '百分比小血瓶', '小型百分比恢复'],
    restoreType: 'percent',
    restorePercent: 0.10,
    value: 106,
    description: '恢复生命上限的 10%。'
  },
  health_potion_percent_medium: {
    id: 'health_potion_percent_medium',
    name: '中型百分比血瓶',
    aliases: ['中百分比血瓶', '百分比中血瓶', '中型百分比恢复'],
    restoreType: 'percent',
    restorePercent: 0.25,
    value: 266,
    description: '恢复生命上限的 25%。'
  },
  health_potion_percent_large: {
    id: 'health_potion_percent_large',
    name: '大型百分比血瓶',
    aliases: ['大百分比血瓶', '百分比大血瓶', '大型百分比恢复'],
    restoreType: 'percent',
    restorePercent: 0.45,
    value: 479,
    description: '恢复生命上限的 45%。'
  }
});

export const HEALTH_POTION_ORDER = Object.freeze([
  'health_potion_fixed_small',
  'health_potion_fixed_medium',
  'health_potion_fixed_large',
  'health_potion_percent_small',
  'health_potion_percent_medium',
  'health_potion_percent_large'
]);

export const DEFAULT_ROD_ID = 'starter';
export const DEFAULT_BAIT_ID = 'plain';

// ===== 鱼竿配置说明 =====
// 1. id 要唯一，name 是玩家看到的名字。
// 2. price 是鱼市售价；传说炼成鱼竿保持 0，并通过 sourceLegendary 标记来源。
// 3. waitMultiplier 越小，等待越短；建议保持在 0.60 ~ 1.25 之间。
// 4. catchRateBonus 是上鱼率修正，普通鱼竿建议控制在 -0.03 ~ 0.08 之间。
// 5. failProtection 只在失败事件抽到“空钩”时生效；越高越容易把空钩补救成真实上鱼，普通竿建议 0.02 ~ 0.18，专精竿最高不超过 0.45。
// 6. rarityBias 用来偏移不同稀有度的出鱼倾向，最终会在逻辑里重新归一化。
// 7. 传说鱼竿可额外带 baitPreserveChance / catchCoinBonus / signalBonusCoins 等词条。
// 8. 如果以后要让某根 legendary 专属鱼竿增加玩家每日基础钓数：
//    - 推荐方式：只要玩家拥有这根鱼竿就永久生效，在对应鱼竿配置里加 ownedPermanentDailyCasts: 1。
//    - 如果你明确想做“装备后才有”的鱼竿词条，在对应鱼竿配置里加 permanentDailyCasts: 1。
//    注意：这两种都是基础上限加成，不是钓鱼券；钓鱼券只用于超过基础上限后的临时消耗。
const BUILTIN_ROD_CATALOG = {
  starter: {
    id: 'starter',
    name: '新手竹竿',
    price: 0,
    waitMultiplier: 1,
    catchRateBonus: 0,
    failProtection: 0,
    rarityBias: {},
    description: '竹节泛着淡青色，竿尾缠着粗麻线，像刚从河岸边削好。'
  },
  quick: {
    id: 'quick',
    name: '疾风短竿',
    price: 120,
    waitMultiplier: 0.58,
    catchRateBonus: 0.0094,
    failProtection: 0.08,
    rarityBias: {
      common: 0.028,
      uncommon: 0.018,
      rare: -0.012,
      epic: -0.012,
      legendary: -0.004
    },
    description: '短竿细窄，竿身有几道像风纹一样的浅刻，握柄轻得像一截羽骨。'
  },
  steady: {
    id: 'steady',
    name: '稳钓重竿',
    price: 320,
    waitMultiplier: 0.88,
    catchRateBonus: -0.0164,
    failProtection: 0.16,
    rarityBias: {},
    description: '竿身厚重乌亮，铜色配重环一圈圈压在尾节上。'
  },
  hunter: {
    id: 'hunter',
    name: '猎珍长竿',
    price: 500,
    waitMultiplier: 1.15,
    catchRateBonus: -0.0319,
    failProtection: 0.1,
    rarityBias: {
      common: -0.05,
      uncommon: -0.025,
      rare: 0.042,
      epic: 0.028,
      legendary: 0.01
    },
    description: '长竿线轮深黑，竿梢嵌着一点冷银，整体像一支拉长的猎矛。'
  },
  tide: {
    id: 'tide',
    name: '潮声海竿',
    price: 240,
    waitMultiplier: 0.92,
    catchRateBonus: -0.0183,
    failProtection: 0.1,
    sizeMultiplier: 1.025,
    weightMultiplier: 1.03,
    rarityBias: {
      common: -0.015,
      uncommon: 0.008,
      rare: 0.012,
      epic: 0.006
    },
    description: '竿梢覆着一层淡蓝潮纹，金属导环像被海雾磨过。'
  },
  willow: {
    id: 'willow',
    name: '柳影细竿',
    price: 180,
    waitMultiplier: 0.82,
    catchRateBonus: -0.0005,
    failProtection: 0.07,
    rarityBias: {
      common: 0.02,
      uncommon: 0.012,
      rare: -0.006
    },
    description: '竿身细得像柳枝，青灰色漆面在光下有柔软的弯弧。'
  },
  ember: {
    id: 'ember',
    name: '炽炉硬调竿',
    price: 420,
    waitMultiplier: 1.02,
    catchRateBonus: -0.0209,
    failProtection: 0.14,
    rarityBias: {
      common: -0.018,
      uncommon: -0.012,
      rare: 0.02,
      epic: 0.014,
      legendary: 0.002
    },
    description: '暗红竿节像淬过火的炭纹，握把边缘留着细碎炉灰色。'
  },
  mist: {
    id: 'mist',
    name: '雾汀夜竿',
    price: 580,
    waitMultiplier: 1.08,
    catchRateBonus: -0.0268,
    failProtection: 0.14,
    minWeightRatio: 0.24,
    rarityBias: {
      common: -0.035,
      uncommon: -0.02,
      rare: 0.032,
      epic: 0.02,
      legendary: 0.006
    },
    description: '雾白漆面半透明，竿节交界处像被薄雾轻轻罩住。'
  },
  broadscale: {
    id: 'broadscale',
    name: '阔鳞量竿',
    aliases: ['阔鳞量竿', '大鱼竿', '量竿'],
    price: 700,
    waitMultiplier: 1.12,
    catchRateBonus: -0.0283,
    failProtection: 0.16,
    sizeMultiplier: 1.06,
    weightMultiplier: 1.1,
    minWeightRatio: 0.24,
    rarityBias: {
      common: -0.028,
      uncommon: -0.012,
      rare: 0.022,
      epic: 0.018,
      legendary: 0.006
    },
    description: '宽扁竿身刻着大片鳞纹，量尺一样的银线沿背脊铺开。'
  },
  boulder: {
    id: 'boulder',
    name: '坠岩守竿',
    aliases: ['坠岩守竿', '巨物竿', '守巨物竿'],
    price: 800,
    waitMultiplier: 1.22,
    catchRateBonus: -0.0564,
    failProtection: 0.23,
    sizeMultiplier: 1.05,
    weightMultiplier: 1.12,
    minWeightRatio: 0.36,
    rarityBias: {
      common: -0.045,
      uncommon: -0.02,
      rare: 0.028,
      epic: 0.026,
      legendary: 0.009
    },
    description: '尾节像石坠一样厚，灰黑竿身上有粗糙的岩纹。'
  }
};

const LEGENDARY_ROD_BLUEPRINTS = [
  {
    id: 'legend_siren',
    sourceLegendary: '美人鱼',
    name: '潮歌纱竿',
    waitMultiplier: 0.86,
    catchRateBonus: 0.0628,
    failProtection: 0.1,
    baitPreserveChance: 0.2,
    rarityBias: { common: -0.01, uncommon: 0.01, rare: 0.02, epic: 0.008, legendary: 0.004 },
    description: '半透明纱线缠在竿节之间，淡蓝竿身像浸过一层潮光。'
  },
  {
    id: 'legend_palace',
    sourceLegendary: '龙宫使者',
    name: '宫潮礼竿',
    waitMultiplier: 0.95,
    catchRateBonus: 0.0394,
    failProtection: 0.16,
    signalBonusCoins: 20,
    rarityBias: { common: -0.015, uncommon: -0.005, rare: 0.02, epic: 0.012, legendary: 0.006 },
    description: '竿身镶着贝母白与青金纹，尾端垂着小小的宫铃坠。'
  },
  {
    id: 'legend_abyss',
    sourceLegendary: '深海霸主',
    name: '渊统重竿',
    waitMultiplier: 1.14,
    catchRateBonus: 0.011,
    failProtection: 0.2,
    catchCoinBonus: 10,
    rarityBias: { common: -0.04, uncommon: -0.02, rare: 0.03, epic: 0.018, legendary: 0.01 },
    description: '深黑竿身压着暗金脊线，尾节像一枚沉入海底的锚。'
  },
  {
    id: 'legend_ancient',
    sourceLegendary: '远古巨鲨',
    name: '齿岚战竿',
    waitMultiplier: 1.02,
    catchRateBonus: -0.0175,
    failProtection: 0.3,
    rarityBias: { common: -0.03, uncommon: -0.02, rare: 0.02, epic: 0.02, legendary: 0.012 },
    description: '锯齿状护片沿竿背排开，银灰刃纹像被海风磨亮。'
  },
  {
    id: 'legend_dragon',
    sourceLegendary: '神龙',
    name: '云霄龙竿',
    waitMultiplier: 0.9,
    catchRateBonus: 0.0062,
    failProtection: 0.14,
    signalBonusCoins: 30,
    rarityBias: { common: -0.05, uncommon: -0.03, rare: 0.03, epic: 0.025, legendary: 0.018 },
    description: '云白竿身盘着细金龙纹，竿梢一点青光像藏在云后。'
  },
  {
    id: 'legend_kun',
    sourceLegendary: '鲲',
    name: '北溟阔竿',
    waitMultiplier: 1.22,
    catchRateBonus: -0.0665,
    failProtection: 0.38,
    catchCoinBonus: 18,
    rarityBias: { common: -0.06, uncommon: -0.03, rare: 0.03, epic: 0.03, legendary: 0.02 },
    description: '宽阔竿身呈深海蓝，边缘铺着像鲸背一样的幽暗渐层。'
  },
  {
    id: 'legend_phoenix',
    sourceLegendary: '凤凰鱼',
    name: '焰羽回竿',
    waitMultiplier: 0.8,
    catchRateBonus: 0.0732,
    failProtection: 0.08,
    baitPreserveChance: 0.28,
    rarityBias: { common: 0.01, uncommon: 0.015, rare: 0.01, epic: 0.008, legendary: 0.004 },
    description: '赤羽纹从握柄一路燃到竿梢，漆面像覆着温热的火光。'
  },
  {
    id: 'legend_qilin',
    sourceLegendary: '麒麟鱼',
    name: '瑞角安竿',
    waitMultiplier: 0.92,
    catchRateBonus: 0.029,
    failProtection: 0.24,
    baitPreserveChance: 0.12,
    rarityBias: { common: -0.01, uncommon: 0.008, rare: 0.015, epic: 0.01, legendary: 0.004 },
    description: '白玉色竿节温润平滑，握柄上嵌着一枚小小的瑞角纹。'
  },
  {
    id: 'legend_kraken',
    sourceLegendary: '巨型乌贼',
    name: '触渊长竿',
    waitMultiplier: 1.12,
    catchRateBonus: 0.0129,
    failProtection: 0.19,
    catchCoinBonus: 12,
    rarityBias: { common: -0.025, uncommon: -0.015, rare: 0.02, epic: 0.02, legendary: 0.012 },
    description: '长竿通体墨紫，几道触腕状纹路沿着竿身缓缓缠绕。'
  },
  {
    id: 'legend_megalodon',
    sourceLegendary: '巨齿鲨',
    name: '断潮齿竿',
    waitMultiplier: 1.05,
    catchRateBonus: -0.0444,
    failProtection: 0.36,
    rarityBias: { common: -0.04, uncommon: -0.02, rare: 0.02, epic: 0.025, legendary: 0.015 },
    description: '竿背裂开鲨齿般的白纹，锋利银边从尾节一直收向竿梢。'
  },
  {
    id: 'legend_poseidon',
    sourceLegendary: '海皇波塞冬',
    name: '皇潮御竿',
    waitMultiplier: 0.98,
    catchRateBonus: 0.0104,
    failProtection: 0.18,
    signalBonusCoins: 36,
    rarityBias: { common: -0.03, uncommon: -0.02, rare: 0.02, epic: 0.02, legendary: 0.014 },
    description: '深蓝竿身覆着王冠状潮纹，金色导环像一串小小海冕。'
  },
  {
    id: 'legend_leviathan',
    sourceLegendary: '利维坦',
    name: '深律禁竿',
    waitMultiplier: 1.18,
    catchRateBonus: -0.0778,
    failProtection: 0.45,
    catchCoinBonus: 20,
    rarityBias: { common: -0.05, uncommon: -0.02, rare: 0.02, epic: 0.025, legendary: 0.018 },
    description: '黑曜色竿身刻着整齐禁纹，冷银线条像水下的边界。'
  },
  {
    id: 'legend_kaiju',
    sourceLegendary: '哥斯拉...？',
    name: '辐潮怪竿',
    waitMultiplier: 0.88,
    catchRateBonus: 0.0696,
    failProtection: 0.1,
    catchCoinBonus: 8,
    rarityBias: { common: 0.015, uncommon: 0.01, rare: 0.008, epic: 0.006, legendary: 0.004 },
    description: '竿身有不规则的荧绿斑痕，暗色漆面像被怪兽踩过的潮泥。'
  },
  {
    id: 'legend_sturgeon',
    sourceLegendary: '欧洲鳇',
    name: '鳇纹古竿',
    waitMultiplier: 1.04,
    catchRateBonus: 0.0126,
    failProtection: 0.22,
    rarityBias: { common: -0.02, uncommon: -0.01, rare: 0.02, epic: 0.016, legendary: 0.01 },
    description: '古铜竿节布满细密骨纹，表面带着旧河泥般的暗金色。'
  },
  {
    id: 'legend_mekong',
    sourceLegendary: '湄公河巨鲶',
    name: '湄涛沉竿',
    waitMultiplier: 1.08,
    catchRateBonus: -0.0062,
    failProtection: 0.32,
    baitPreserveChance: 0.1,
    rarityBias: { common: -0.02, uncommon: 0.005, rare: 0.015, epic: 0.015, legendary: 0.008 },
    description: '厚实竿身呈浑河棕，尾端包着一圈沉甸甸的旧铜。'
  },
  {
    id: 'legend_arapaima',
    sourceLegendary: '巨骨舌鱼',
    name: '骨潮挺竿',
    waitMultiplier: 0.84,
    catchRateBonus: 0.0511,
    failProtection: 0.12,
    catchCoinBonus: 6,
    rarityBias: { common: -0.01, uncommon: 0.008, rare: 0.015, epic: 0.012, legendary: 0.006 },
    description: '白骨色竿脊笔直挺起，蓝灰纹路像潮水灌进骨缝。'
  },
  {
    id: 'legend_oarfish',
    sourceLegendary: '皇带鱼',
    name: '绫海长竿',
    waitMultiplier: 1.16,
    catchRateBonus: 0.0317,
    failProtection: 0.14,
    signalBonusCoins: 16,
    rarityBias: { common: -0.025, uncommon: -0.01, rare: 0.018, epic: 0.016, legendary: 0.01 },
    description: '细长竿身拖着绫带般的银蓝纹，竿梢像一线飘远的海光。'
  },
  {
    id: 'legend_sunfish',
    sourceLegendary: '翻车鱼',
    name: '圆潮乐竿',
    waitMultiplier: 0.74,
    catchRateBonus: 0.0895,
    failProtection: 0.06,
    baitPreserveChance: 0.18,
    rarityBias: { common: 0.02, uncommon: 0.015, rare: 0.005, epic: 0.002, legendary: 0.001 },
    description: '圆润短胖的竿节泛着暖橙光，握柄上画着一圈圈潮泡。'
  },
  {
    id: 'legend_greenland',
    sourceLegendary: '格陵兰鲨',
    name: '寒渊夜竿',
    waitMultiplier: 1.2,
    catchRateBonus: -0.053,
    failProtection: 0.4,
    catchCoinBonus: 14,
    rarityBias: { common: -0.045, uncommon: -0.02, rare: 0.02, epic: 0.022, legendary: 0.014 },
    description: '冷黑竿身像夜色里的冰面，细小银点沿竿节稀疏闪着。'
  },
  {
    id: 'legend_greatwhite',
    sourceLegendary: '大白鲨',
    name: '裂海锋竿',
    waitMultiplier: 0.96,
    catchRateBonus: -0.0241,
    failProtection: 0.3,
    rarityBias: { common: -0.035, uncommon: -0.015, rare: 0.018, epic: 0.022, legendary: 0.015 },
    description: '锋利白纹斜切过深蓝竿身，尾端护片像一片开裂的浪刃。'
  },
  {
    id: 'legend_whaleshark',
    sourceLegendary: '鲸鲨',
    name: '鲸穹宽竿',
    waitMultiplier: 1.1,
    catchRateBonus: 0.0075,
    failProtection: 0.22,
    baitPreserveChance: 0.14,
    signalBonusCoins: 12,
    rarityBias: { common: -0.02, uncommon: -0.01, rare: 0.016, epic: 0.018, legendary: 0.012 },
    description: '宽背竿身有鲸腹一样的浅灰弧线，背面铺着深蓝穹顶色。'
  },
  {
    id: 'legend_mojibake',
    sourceLegendary: '锟斤拷烫烫鱼',
    name: '乱码调试竿',
    waitMultiplier: 0.99,
    catchRateBonus: -0.0039,
    failProtection: 0.28,
    baitPreserveChance: 0.16,
    rarityBias: { common: -0.025, uncommon: -0.01, rare: 0.02, epic: 0.018, legendary: 0.01 },
    description: '竿身闪着断断续续的方块纹，几枚错位字符卡在透明漆层里。'
  },
  {
    id: 'legend_lighthouse_whale',
    sourceLegendary: '深海灯塔鲸',
    name: '灯鲸引航竿',
    waitMultiplier: 1.04,
    catchRateBonus: 0.018,
    failProtection: 0.22,
    signalBonusCoins: 18,
    deepSeaHealthCostReduction: 2,
    deepSeaFishballRateBonus: 0.01,
    rarityBias: { common: -0.03, uncommon: -0.015, rare: 0.018, epic: 0.012, legendary: 0.008 },
    description: '乳白竿身里封着一线灯火，导环像鲸背上的航标，随着潮声一明一暗。'
  },
  {
    id: 'legend_rift_ancient_dragon',
    sourceLegendary: '裂谷古龙',
    name: '裂谷龙脊竿',
    waitMultiplier: 0.96,
    catchRateBonus: 0.024,
    failProtection: 0.2,
    deepSeaHealthRecovery: 4,
    rarityBias: { common: -0.04, uncommon: -0.02, rare: 0.02, epic: 0.015, legendary: 0.012 },
    description: '竿脊由一节节暗金骨纹连成，握住时像有古老的潮汐在掌心缓慢转身。'
  },
  {
    id: 'legend_reverse_leviathan',
    sourceLegendary: '逆流利维坦',
    name: '逆潮禁航竿',
    waitMultiplier: 1.18,
    catchRateBonus: -0.04,
    failProtection: 0.42,
    catchCoinBonus: 22,
    deepSeaHealthCostBonus: 4,
    deepSeaFishballRateBonus: 0.06,
    rarityBias: { common: -0.05, uncommon: -0.02, rare: 0.02, epic: 0.026, legendary: 0.019 },
    description: '黑银竿身刻着倒流的潮线，竿梢永远朝着与海水相反的方向。'
  },
  {
    id: 'legend_ring_squid',
    sourceLegendary: '星环巨乌贼',
    name: '星环引力竿',
    waitMultiplier: 1.06,
    catchRateBonus: 0.008,
    failProtection: 0.26,
    signalBonusCoins: 28,
    deepSeaHealthCostReduction: 1,
    deepSeaFishballRateBonus: 0.03,
    rarityBias: { common: -0.035, uncommon: -0.018, rare: 0.022, epic: 0.018, legendary: 0.014 },
    description: '竿身绕着一圈圈紫蓝光环，线轮转动时，附近的水声会向它轻轻靠拢。'
  },
  {
    id: 'legend_black_tide_emperor',
    sourceLegendary: '黑潮海皇',
    name: '黑潮镇海竿',
    waitMultiplier: 1.08,
    catchRateBonus: -0.006,
    failProtection: 0.3,
    catchCoinBonus: 24,
    deepSeaHealthCostBonus: 2,
    deepSeaFishballRateBonus: 0.03,
    rarityBias: { common: -0.04, uncommon: -0.02, rare: 0.022, epic: 0.02, legendary: 0.016 },
    description: '竿节压着一枚沉黑海冕，竿尾像锚一样稳，能把翻涌的潮头钉在原处。'
  },
  {
    id: 'legend_pillar_whale',
    sourceLegendary: '海沟天柱鲸',
    name: '天柱沉锚竿',
    waitMultiplier: 1.2,
    catchRateBonus: -0.05,
    failProtection: 0.44,
    catchCoinBonus: 28,
    deepSeaHealthCostBonus: 5,
    deepSeaFishballRateBonus: 0.08,
    rarityBias: { common: -0.05, uncommon: -0.02, rare: 0.02, epic: 0.028, legendary: 0.02 },
    description: '竿身厚重如一截海底山脊，握柄上的鲸纹会在巨物咬钩时逐节亮起。'
  },
  {
    id: 'legend_blue_star_dragon',
    sourceLegendary: '深蓝星龙',
    name: '星蓝龙息竿',
    waitMultiplier: 0.86,
    catchRateBonus: 0.055,
    failProtection: 0.12,
    baitPreserveChance: 0.22,
    deepSeaHealthRecovery: 3,
    deepSeaFishballRateBonus: 0.02,
    rarityBias: { common: 0.01, uncommon: 0.008, rare: 0.014, epic: 0.012, legendary: 0.008 },
    description: '深蓝竿身浮着细碎星点，竿梢吐出一缕冷光，像龙息在海面下缓慢游走。'
  },
  {
    id: 'legend_eternal_night_shark',
    sourceLegendary: '永夜巨鲨',
    name: '永夜猎潮竿',
    waitMultiplier: 1.1,
    catchRateBonus: -0.03,
    failProtection: 0.36,
    catchCoinBonus: 22,
    deepSeaHealthCostBonus: 3,
    deepSeaFishballRateBonus: 0.05,
    rarityBias: { common: -0.045, uncommon: -0.02, rare: 0.02, epic: 0.024, legendary: 0.018 },
    description: '竿身像没有尽头的夜色，银白护片排列成鲨齿，越是安静的海面越能听见它。'
  },
  {
    id: 'legend_tidal_carrier',
    sourceLegendary: '潮汐母舰',
    name: '母舰统潮竿',
    waitMultiplier: 1,
    catchRateBonus: 0.012,
    failProtection: 0.24,
    signalBonusCoins: 44,
    deepSeaHealthCostReduction: 2,
    deepSeaHealthRecovery: 2,
    deepSeaFishballRateBonus: 0.04,
    rarityBias: { common: -0.035, uncommon: -0.018, rare: 0.022, epic: 0.02, legendary: 0.016 },
    description: '竿身像一艘缩小的黑潮舰，线轮展开时会带起整齐的潮纹，仿佛有水手在甲板下应答。'
  },
  {
    id: 'legend_fallen_star_whale',
    sourceLegendary: '沉星古鲸',
    name: '沉星回声竿',
    waitMultiplier: 1.12,
    catchRateBonus: -0.018,
    failProtection: 0.34,
    baitPreserveChance: 0.18,
    signalBonusCoins: 22,
    deepSeaHealthCostReduction: 1,
    deepSeaHealthRecovery: 3,
    deepSeaFishballRateBonus: 0.03,
    rarityBias: { common: -0.04, uncommon: -0.018, rare: 0.02, epic: 0.024, legendary: 0.018 },
    description: '竿节里嵌着暗淡星砂，提竿时会先传来一声远鲸回响，再把力道交到手中。'
  },
  {
    id: 'legend_return_tide_whale',
    sourceLegendary: '归潮鲸',
    name: '归潮救生竿',
    waitMultiplier: 1.08,
    catchRateBonus: -0.014,
    failProtection: 0.28,
    deepSeaHealthCostBonus: 2,
    deepSeaLastBreathCatch: true,
    rarityBias: { common: -0.03, uncommon: -0.012, rare: 0.014, epic: 0.012, legendary: 0.008 },
    description: '每天一次，若本次深海总损耗原本会让鱼逃脱，可保住这条鱼；生命值仍会归零并结束当日深潜。每竿额外消耗 2 点生命。'
  }
];

export const LEGENDARY_ROD_RECIPES = Object.fromEntries(
  LEGENDARY_ROD_BLUEPRINTS.map(item => [
    item.id,
    {
      price: 0,
      aliases: [item.name, item.sourceLegendary],
      ...item
    }
  ])
);

export const LOTTERY_ROD_PLUGINS = {
  gold_humble: {
    id: 'lottery_gold_humble',
    sourceLottery: true,
    lotteryValue: 2500,
    recycleValue: 1250,
    name: '金满而谦虚之竿',
    aliases: ['金满而谦虚之竿', '金谦竿', '金谦', '金满竿'],
    price: 0,
    waitMultiplier: 1.04,
    catchRateBonus: -0.012,
    failProtection: 0.1,
    externalModifierMultiplier: 0.5,
    rarityBias: {
      common: 0.018,
      uncommon: 0.006,
      rare: -0.008,
      epic: -0.01,
      legendary: -0.003,
      [EASTER_EGG_RARITY]: -0.003
    },
    targetFishEffect: {
      type: 'gold_humble',
      targetChangeLimitPerDay: 1,
      revealChanceByRarity: {
        common: 0.5,
        uncommon: 0.5,
        rare: 0.5,
        epic: 0.44,
        legendary: 0.52,
        [EASTER_EGG_RARITY]: 0.52
      },
      distractorCountByRarity: {
        common: 4,
        uncommon: 3,
        rare: 2,
        epic: 2,
        legendary: 1,
        [EASTER_EGG_RARITY]: 1
      },
      rarityBiasByTargetRarity: {
        common: { common: 0.102, uncommon: -0.081, rare: -0.017, epic: -0.01, legendary: 0.0025, [EASTER_EGG_RARITY]: 0.0035 },
        uncommon: { common: -0.248, uncommon: 0.199, rare: 0.023, epic: 0.01, legendary: 0.0105, [EASTER_EGG_RARITY]: 0.0055 },
        rare: { common: -0.308, uncommon: -0.071, rare: 0.243, epic: 0.09, legendary: 0.0305, [EASTER_EGG_RARITY]: 0.0155 },
        epic: { common: -0.278, uncommon: -0.081, rare: 0.013, epic: 0.25, legendary: 0.0505, [EASTER_EGG_RARITY]: 0.0455 },
        legendary: { common: -0.248, uncommon: -0.081, rare: 0.003, epic: 0.16, legendary: 0.1305, [EASTER_EGG_RARITY]: 0.0355 },
        [EASTER_EGG_RARITY]: { common: -0.248, uncommon: -0.081, rare: 0.003, epic: 0.16, legendary: 0.0305, [EASTER_EGG_RARITY]: 0.1355 }
      },
      catchRateBonusByTargetRarity: {
        common: 0.1646,
        uncommon: 0.0636,
        rare: -0.0377,
        epic: -0.0858,
        legendary: -0.1082,
        [EASTER_EGG_RARITY]: -0.1084
      },
      rewardCoinsByRarity: {
        common: 720,
        uncommon: 820,
        rare: 820,
        epic: 1050,
        legendary: 1450,
        [EASTER_EGG_RARITY]: 1800
      },
      rarityTargetRewardCoinsByRarity: {
        common: 30,
        uncommon: 45,
        rare: 65,
        epic: 95,
        legendary: 220,
        [EASTER_EGG_RARITY]: 300
      }
    },
    suppressExtraCoinBonuses: true,
    description: '竿身鎏金却薄得像一线晨光，握把缠着素白细绳；借来的潮势会被金线悄悄压低。'
  },
  tide_observer: {
    id: 'lottery_tide_observer',
    sourceLottery: true,
    lotteryValue: 2800,
    recycleValue: 1400,
    name: '潮汐观测竿',
    aliases: ['潮汐观测竿', '观测竿', '潮汐竿', '记录竿'],
    price: 0,
    waitMultiplier: 1,
    catchRateBonus: 0.006,
    failProtection: 0.08,
    baitPreserveChance: 0.16,
    seasonalSurvey: {
      missingFishSelectionChance: 0.55,
      sizeMultiplier: 1.08,
      weightMultiplier: 1.1
    },
    description: '竿身刻着潮线和月相刻度，观测环会在赛季鱼影掠过时校正读数，专为补全限定图鉴与记录而造。'
  },
  tide_guide: {
    id: 'lottery_tide_guide',
    sourceLottery: true,
    lotteryValue: 3000,
    recycleValue: 1500,
    name: '潮汐领航竿',
    aliases: ['潮汐领航竿', '领航竿', '潮汐领航', '领航'],
    price: 0,
    waitMultiplier: 1.02,
    catchRateBonus: 0.004,
    failProtection: 0.1,
    rarityBias: {
      rare: 0.0015,
      epic: 0.0005
    },
    deepSeaEventDamageReduction: 0.4,
    description: '竿尾的罗盘会辨认裂谷回声；装备时追踪深海事件可减轻40%的事件伤害。'
  }
};

export const LOTTERY_GRAND_PRIZE_PLUGINS = {
  gold_humble_rod: {
    id: 'gold_humble_rod',
    name: '金满而谦虚之竿',
    aliases: ['金满而谦虚之竿', '金满竿', '金谦竿', '金谦'],
    description: '金线绕着竿节安静收束，像把一束很亮的愿望压低了声音。',
    reward: {
      type: 'rod',
      id: LOTTERY_ROD_PLUGINS.gold_humble.id,
      value: 2500,
      duplicateCompensationCoins: 1250
    }
  },
  bait_delivery_clerk: {
    id: 'bait_delivery_clerk',
    name: '鱼饵配送员',
    aliases: ['鱼饵配送员', '配送员', '鱼饵快递', '鱼饵配送', '配送'],
    description: '每天会在第一次抛竿前送来三包随机鱼饵，普通鱼饵和祈愿限定鱼饵都有机会。',
    reward: {
      type: 'special_item',
      id: 'bait_delivery_clerk',
      value: 2200,
      title: '鱼饵配送员',
      desc: '已登记每日鱼饵配送服务：每天可领取 3 包随机鱼饵。'
    },
    dailyDelivery: {
      packCount: 3,
      pool: 'all_baits'
    }
  },
  tide_observer_rod: {
    id: 'tide_observer_rod',
    name: '潮汐观测竿',
    aliases: ['潮汐观测竿', '观测竿', '潮汐竿', '记录竿'],
    description: '一把追踪当前赛季未收集鱼的限定鱼竿；不提高稀有度和鱼讯收益，只会在同稀有度内尝试锁定遗漏鱼影，并强化该次记录体型。',
    reward: {
      type: 'rod',
      id: LOTTERY_ROD_PLUGINS.tide_observer.id,
      value: 2800,
      duplicateCompensationCoins: 1400
    }
  },
  tide_guide_rod: {
    id: 'tide_guide_rod',
    name: '潮汐领航竿',
    aliases: ['潮汐领航竿', '领航竿', '潮汐领航', '领航'],
    description: '带有裂谷罗盘的祈愿限定鱼竿；装备时追踪深海事件可减轻40%的事件伤害。',
    reward: {
      type: 'rod',
      id: LOTTERY_ROD_PLUGINS.tide_guide.id,
      value: 3000,
      duplicateCompensationCoins: 1500
    }
  },
  deep_sea_lifeline: {
    id: 'deep_sea_lifeline',
    name: '血条保底',
    aliases: ['血条保底', '深海保底', '生命保底', '逃鱼保底', '深海生命线'],
    description: '深海上鱼时若生命值不足，逃走的鱼会在次日留下回声，可按鱼蛋价值的 1.5 倍收回。',
    reward: {
      type: 'special_item',
      id: 'deep_sea_lifeline',
      value: 3600,
      title: '血条保底',
      desc: '已开启深海逃鱼回声：次日可查看暂存鱼影，并选择花费 1.5 倍鱼蛋收回。'
    }
  }
};

export const LOTTERY_CONFIG = {
  cost: 100,
  maxDrawsPerCommand: 10,
  grandPrize: {
    rate: 0.01,
    pityDraws: 100,
    defaultPluginId: 'gold_humble_rod'
  },
  regularRewards: [
    { type: 'coins', min: 18, max: 26, weight: 0.0844, value: 22, title: '零散鱼蛋', desc: '袋底还有几枚亮晶晶的鱼蛋' },
    { type: 'coins', min: 42, max: 58, weight: 0.139, value: 50, title: '小袋鱼蛋', desc: '回收台下摸出一小袋鱼蛋' },
    { type: 'coins', min: 76, max: 98, weight: 0.12, value: 87, title: '沉甸鱼蛋', desc: '袋子不大，但响得很踏实' },
    { type: 'coins', amount: 180, weight: 0.043, value: 180, title: '闪金鱼蛋', desc: '一枚挺会发光的金色前菜' },
    { type: 'ticket', count: 1, weight: 0.122, value: 58, title: '额外钓鱼券', desc: '今日上限后可再多抛一竿' },
    { type: 'ticket', count: 2, weight: 0.06, value: 116, title: '双尾钓鱼券', desc: '两次额外抛竿，适合继续追口' },
    { type: 'lottery_free_draw', count: 1, weight: 0.01, value: 100, title: '再祈一愿', desc: '获得 1 次免费钓鱼祈愿' },
    { type: 'lottery_free_draw', count: 10, weight: 0.0006, value: 1000, title: '免费十连', desc: '获得 10 次免费钓鱼祈愿' },
    { type: 'bait', id: 'special_bait', count: 2, weight: 0.06, value: 30, title: '香谷鱼饵 2份', desc: '鱼饵库存 +2 份，稳定好用的垫池鱼饵' },
    { type: 'bait', id: 'deep_bait', count: 1, weight: 0.04, value: 27, title: '沉流鱼饵 1份', desc: '鱼饵库存 +1 份，给深水口留一点机会' },
    { type: 'bait', id: 'lottery_gilt_bait', packCount: 1, weight: 0.07, value: 58, title: '鎏金团饵 1包', desc: '愿品限定：1包1份，库存 +1 份' },
    { type: 'bait', id: 'lottery_humble_bait', packCount: 1, weight: 0.04, value: 92, title: '谦光素饵 1包', desc: '愿品限定：1包2份，库存 +2 份' },
    { type: 'bait', id: 'lottery_starry_bait', packCount: 1, weight: 0.06, value: 62, title: '星屑诱饵 1包', desc: '愿品限定：1包1份，库存 +1 份' },
    { type: 'bait', id: 'lottery_abyss_bait', packCount: 1, weight: 0.055, value: 74, title: '渊金鱼饵 1包', desc: '愿品限定：1包1份，库存 +1 份' },
    { type: 'bait', id: 'lottery_dark_tide_bait', packCount: 1, weight: 0.006, value: 86, title: '冥潮逆饵 1包', desc: '愿品限定：1包1份，库存 +1 份' },
    { type: 'bait', id: 'lottery_giant_bait', packCount: 1, weight: 0.06, value: 68, title: '王鳞重饵 1包', desc: '愿品限定：1包1份，库存 +1 份' },
    { type: 'bait', id: 'lottery_mirror_bait', packCount: 1, weight: 0.03, value: 80, title: '镜水留饵 1包', desc: '愿品限定：1包2份，库存 +2 份' },
    { type: 'bait', id: 'festival_zongzi_bait', packCount: 1, weight: 0.05, value: 120, title: '粽子 1包', desc: '端午限定：1包3份，库存 +3 份', seasonal: { eventId: 'duanwu_2026', startDate: '2026-06-18', endDateExclusive: '2026-07-03' } },
    { type: 'health_potion', id: 'health_potion_fixed_small', count: 1, weight: 0.028, value: 85, title: '小型固定血瓶', desc: '恢复 35 点生命值，血瓶库存 +1' },
    { type: 'health_potion', id: 'health_potion_fixed_medium', count: 1, weight: 0.016, value: 182, title: '中型固定血瓶', desc: '恢复 75 点生命值，血瓶库存 +1' },
    { type: 'health_potion', id: 'health_potion_fixed_large', count: 1, weight: 0.006, value: 315, title: '大型固定血瓶', desc: '恢复 130 点生命值，血瓶库存 +1' },
    { type: 'health_potion', id: 'health_potion_percent_small', count: 1, weight: 0.022, value: 106, title: '小型百分比血瓶', desc: '恢复生命上限的 10%，血瓶库存 +1' },
    { type: 'health_potion', id: 'health_potion_percent_medium', count: 1, weight: 0.012, value: 266, title: '中型百分比血瓶', desc: '恢复生命上限的 25%，血瓶库存 +1' },
    { type: 'health_potion', id: 'health_potion_percent_large', count: 1, weight: 0.004, value: 479, title: '大型百分比血瓶', desc: '恢复生命上限的 45%，血瓶库存 +1' }
  ]
};

export const DUANWU_EVENT_CONFIG = {
  id: 'duanwu_2026',
  baitId: 'festival_zongzi_bait',
  startDate: '2026-06-18',
  endDateExclusive: '2026-07-03',
  dailyGiftPackCount: 1,
  failEventChance: 0.1,
  rewardCoins: { min: 200, max: 700 },
  easterEggGift: {
    fishName: '端午𩽾𩾌',
    chance: 0.25
  }
};

export const ROD_CATALOG = {
  ...BUILTIN_ROD_CATALOG,
  ...LEGENDARY_ROD_RECIPES,
  ...Object.fromEntries(Object.values(LOTTERY_ROD_PLUGINS).map(item => [item.id, item]))
};

// ===== 鱼饵配置说明 =====
// 1. 默认鱼饵请保留 isDefault: true，且 packSize 设为 0。
// 2. 其他鱼饵的 packSize 表示购买一次给几份库存；强力鱼饵建议缩到 1~2。
// 3. catchRateBonus 现在允许高价单包鱼饵做到 +0.30；越强就越应该配更高价格或更低包数。
// 4. rarityBias 是对稀有度的倾向修正，最终会在逻辑里重新归一化。
// 5. aliases 里可以放你习惯的别名，便于 #换饵 和 #鱼市购买 使用。
// 6. description 只写外观、材质和气味，不直接描述效果或报数值。
export const BAIT_CATALOG = {
  plain: {
    id: 'plain',
    name: '清水团饵',
    price: 0,
    isDefault: true,
    packSize: 0,
    catchRateBonus: 0,
    rarityBias: {},
    description: '清水色饵团圆润透明，表面只挂着一层淡淡水光。'
  },
  special_bait: {
    id: 'special_bait',
    name: '香谷鱼饵',
    aliases: ['香谷鱼饵', '香谷饵', '特制鱼饵'],
    price: 45,
    packSize: 3,
    catchRateBonus: 0.1558,
    sizeMultiplier: 0.97,
    weightMultiplier: 0.95,
    rarityBias: {
      common: 0.055,
      uncommon: 0.03,
      rare: -0.025,
      epic: -0.01,
      legendary: -0.003
    },
    description: '浅米色饵团夹着碎谷壳，捏开时有一圈松散的细纹。'
  },
  deep_bait: {
    id: 'deep_bait',
    name: '沉流鱼饵',
    aliases: ['沉流鱼饵', '沉流饵', '深海鱼饵'],
    price: 54,
    packSize: 2,
    catchRateBonus: 0.1148,
    weightMultiplier: 1.03,
    minWeightRatio: 0.12,
    rarityBias: {
      common: -0.075,
      uncommon: -0.035,
      rare: 0.045,
      epic: 0.028,
      legendary: 0.012
    },
    description: '深青色饵团沉沉发暗，边缘像被水流磨成钝圆。'
  },
  silver_bait: {
    id: 'silver_bait',
    name: '银鳞鱼饵',
    aliases: ['银鳞鱼饵', '银鳞饵', '轻灵鱼饵'],
    price: 36,
    packSize: 3,
    catchRateBonus: 0.1632,
    sizeMultiplier: 0.9,
    weightMultiplier: 0.82,
    rarityBias: {
      common: 0.07,
      uncommon: 0.03,
      rare: -0.03,
      epic: -0.015,
      legendary: -0.005
    },
    description: '细碎银片贴在饵面上，晃动时像一小把鱼鳞落光。'
  },
  moss_bait: {
    id: 'moss_bait',
    name: '青苔鱼饵',
    aliases: ['青苔鱼饵', '青苔饵', '草味鱼饵'],
    price: 36,
    packSize: 3,
    catchRateBonus: 0.1232,
    sizeMultiplier: 0.96,
    weightMultiplier: 0.94,
    rarityBias: {
      common: 0.015,
      uncommon: 0.045,
      rare: 0.008,
      epic: -0.015,
      legendary: -0.004
    },
    description: '青绿色饵面带着绒绒苔痕，边角还沾着一点湿润石粉。'
  },
  pepper_bait: {
    id: 'pepper_bait',
    name: '椒盐鱼饵',
    aliases: ['椒盐鱼饵', '椒盐饵', '刺激鱼饵'],
    price: 54,
    packSize: 2,
    catchRateBonus: 0.1508,
    sizeMultiplier: 1.02,
    weightMultiplier: 1.12,
    minWeightRatio: 0.35,
    rarityBias: {
      common: -0.03,
      uncommon: -0.015,
      rare: 0.02,
      epic: 0.008,
      legendary: 0.002
    },
    description: '乳白饵团上撒着黑红细粒，看起来像裹了一层粗盐。'
  },
  amber_bait: {
    id: 'amber_bait',
    name: '琥珀鱼饵',
    aliases: ['琥珀鱼饵', '琥珀饵', '暖潮鱼饵'],
    price: 51,
    packSize: 2,
    catchRateBonus: 0.179,
    rarityBias: {
      common: 0.002,
      uncommon: 0.004,
      rare: 0.006,
      epic: 0.004
    },
    description: '琥珀色饵团透着暖光，中间像封着一颗小小气泡。'
  },
  squid_bait: {
    id: 'squid_bait',
    name: '乌贼鱼饵',
    aliases: ['乌贼鱼饵', '乌贼饵', '咸鲜鱼饵'],
    price: 75,
    packSize: 2,
    catchRateBonus: 0.1521,
    sizeMultiplier: 0.99,
    weightMultiplier: 1.12,
    minWeightRatio: 0.4,
    rarityBias: {
      common: -0.04,
      uncommon: -0.02,
      rare: 0.024,
      epic: 0.024,
      legendary: 0.01
    },
    description: '墨黑饵团带着乌紫光泽，表面有几道卷曲的细纹。'
  },
  thunder_bait: {
    id: 'thunder_bait',
    name: '雷息鱼饵',
    aliases: ['雷息鱼饵', '雷息饵', '暴口鱼饵'],
    price: 69,
    packSize: 2,
    catchRateBonus: 0.1393,
    sizeMultiplier: 1.12,
    weightMultiplier: 1.08,
    rarityBias: {
      common: -0.035,
      uncommon: -0.02,
      rare: 0.016,
      epic: 0.024,
      legendary: 0.014
    },
    description: '深灰饵团里藏着蓝白裂纹，像一团被雷光照亮的云。'
  },
  moon_bait: {
    id: 'moon_bait',
    name: '月盐鱼饵',
    aliases: ['月盐鱼饵', '月盐饵', '夜钓鱼饵'],
    price: 54,
    packSize: 3,
    catchRateBonus: 0.1275,
    rarityBias: {
      common: -0.005,
      uncommon: 0.018,
      rare: 0.016,
      epic: 0.006,
      legendary: 0.001
    },
    description: '淡白饵面泛着月盐般的晶粒，边缘有一圈柔和银晕。'
  },
  dragon_bait: {
    id: 'dragon_bait',
    name: '龙涎鱼饵',
    aliases: ['龙涎鱼饵', '龙涎饵', '天香鱼饵'],
    price: 66,
    packSize: 1,
    catchRateBonus: 0.139,
    sizeMultiplier: 1.12,
    weightMultiplier: 1.16,
    minWeightRatio: 0.55,
    rarityBias: {
      common: -0.09,
      uncommon: -0.045,
      rare: 0.04,
      epic: 0.038,
      legendary: 0.022
    },
    description: '蜜金色饵团拉出细长光丝，表面像凝着一滴古香。'
  },
  growth_bait: {
    id: 'growth_bait',
    name: '丰水膨化饵',
    aliases: ['丰水膨化饵', '丰水鱼饵', '膨化鱼饵', '大体型鱼饵'],
    price: 48,
    packSize: 2,
    catchRateBonus: 0.1437,
    sizeMultiplier: 1.18,
    weightMultiplier: 1.16,
    minSizeRatio: 0.12,
    minWeightRatio: 0.28,
    rarityBias: {
      common: -0.005,
      uncommon: 0.003,
      rare: 0.005,
      epic: 0.003
    },
    description: '蓬松饵团鼓成不规则小球，浅黄色孔洞密密麻麻。'
  },
  giant_bait: {
    id: 'giant_bait',
    name: '巨物沉底饵',
    aliases: ['巨物沉底饵', '巨物饵', '沉底巨物饵'],
    price: 54,
    packSize: 1,
    catchRateBonus: 0.1709,
    sizeMultiplier: 1.03,
    weightMultiplier: 1.22,
    minWeightRatio: 0.62,
    rarityBias: {
      common: -0.065,
      uncommon: -0.03,
      rare: 0.03,
      epic: 0.025,
      legendary: 0.008
    },
    description: '黑褐色重饵压成扁圆石块，底面嵌着几颗粗砂。'
  },
  lottery_gilt_bait: {
    id: 'lottery_gilt_bait',
    name: '鎏金团饵',
    aliases: ['鎏金团饵', '鎏金饵', '祈愿鎏金饵'],
    price: 0,
    packSize: 1,
    lotteryOnly: true,
    catchRateBonus: 0.055,
    sizeMultiplier: 1.04,
    weightMultiplier: 1.14,
    minWeightRatio: 0.35,
    rarityBias: {
      common: -0.085,
      uncommon: -0.04,
      rare: 0.045,
      epic: 0.035,
      legendary: 0.018
    },
    description: '金粉在饵团表面浮成细碎涟漪，捏开时像有一点暖光漏出来。'
  },
  lottery_humble_bait: {
    id: 'lottery_humble_bait',
    name: '谦光素饵',
    aliases: ['谦光素饵', '谦光饵', '祈愿谦光饵'],
    price: 0,
    packSize: 2,
    lotteryOnly: true,
    catchRateBonus: 0.235,
    baitPreserveChance: 0.08,
    sizeMultiplier: 0.9,
    weightMultiplier: 0.86,
    rarityBias: {
      common: 0.09,
      uncommon: 0.04,
      rare: -0.045,
      epic: -0.022,
      legendary: -0.006
    },
    description: '白得近乎透明，边缘只有一圈很淡的金线，放在掌心像一枚薄玉。'
  },
  lottery_starry_bait: {
    id: 'lottery_starry_bait',
    name: '星屑诱饵',
    aliases: ['星屑诱饵', '星屑饵', '祈愿星屑饵'],
    price: 0,
    packSize: 1,
    lotteryOnly: true,
    catchRateBonus: 0.095,
    sizeMultiplier: 0.98,
    weightMultiplier: 1.04,
    rarityBias: {
      common: -0.105,
      uncommon: -0.045,
      rare: 0.085,
      epic: 0.052,
      legendary: -0.006
    },
    description: '深蓝饵粉里嵌着细小亮点，像被轻轻压碎的一小片夜空。'
  },
  lottery_abyss_bait: {
    id: 'lottery_abyss_bait',
    name: '渊金鱼饵',
    aliases: ['渊金鱼饵', '渊金饵', '祈愿渊金饵'],
    price: 0,
    packSize: 1,
    lotteryOnly: true,
    catchRateBonus: -0.035,
    sizeMultiplier: 1.1,
    weightMultiplier: 1.2,
    minWeightRatio: 0.55,
    rarityBias: {
      common: -0.16,
      uncommon: -0.08,
      rare: 0.055,
      epic: 0.065,
      legendary: 0.04,
      [EASTER_EGG_RARITY]: 0.018
    },
    description: '黑金色饵团沉甸甸的，表面偶尔浮起像深水气泡的光。'
  },
  lottery_dark_tide_bait: {
    id: 'lottery_dark_tide_bait',
    name: '冥潮逆饵',
    aliases: ['冥潮逆饵', '冥潮饵', '祈愿冥潮饵', '深稀有鱼饵'],
    price: 0,
    packSize: 1,
    lotteryOnly: true,
    catchRateBonus: -0.115,
    sizeMultiplier: 0.86,
    weightMultiplier: 0.78,
    rarityBias: {
      common: -0.31,
      uncommon: -0.18,
      rare: -0.075,
      epic: 0.04,
      legendary: 0.085,
      [EASTER_EGG_RARITY]: 0.052
    },
    description: '墨蓝饵团像一小块沉下去的夜色，边缘浮着细碎冷银砂。'
  },
  lottery_giant_bait: {
    id: 'lottery_giant_bait',
    name: '王鳞重饵',
    aliases: ['王鳞重饵', '王鳞饵', '祈愿王鳞饵'],
    price: 0,
    packSize: 1,
    lotteryOnly: true,
    catchRateBonus: 0.08,
    sizeMultiplier: 1.22,
    weightMultiplier: 1.32,
    minSizeRatio: 0.38,
    minWeightRatio: 0.68,
    rarityBias: {
      common: -0.06,
      uncommon: -0.025,
      rare: 0.03,
      epic: 0.022,
      legendary: 0.006
    },
    description: '饵面压着大块鳞纹，拿在手里像一枚小小的金属坠子。'
  },
  lottery_mirror_bait: {
    id: 'lottery_mirror_bait',
    name: '镜水留饵',
    aliases: ['镜水留饵', '镜水饵', '祈愿镜水饵'],
    price: 0,
    packSize: 2,
    lotteryOnly: true,
    catchRateBonus: 0.035,
    baitPreserveChance: 0.42,
    sizeMultiplier: 0.94,
    weightMultiplier: 0.92,
    rarityBias: {
      common: 0.035,
      uncommon: 0.02,
      rare: -0.018,
      epic: -0.01,
      legendary: -0.003
    },
    description: '湿润得像一片水面，转动时能映出一圈模糊的倒影。'
  },
  festival_zongzi_bait: {
    id: 'festival_zongzi_bait',
    name: '粽子',
    aliases: ['粽子', '端午粽子', '粽子鱼饵', '端午鱼饵', '节令粽子'],
    price: 120,
    packSize: 3,
    seasonal: {
      eventId: 'duanwu_2026',
      startDate: '2026-06-18',
      endDateExclusive: '2026-07-03'
    },
    activityEvent: {
      id: 'duanwu_quyuan',
      failEventChance: 0.1,
      rewardCoins: { min: 200, max: 700 }
    },
    randomEffects: [
      {
        name: '艾草清香',
        desc: '艾草香气压住了水底的杂味，上鱼率小幅上升。',
        catchRateBonus: 0.08
      },
      {
        name: '蜜枣甜口',
        desc: '甜香把稍深处的鱼影也勾得近了一点。',
        rarityBias: { common: -0.025, uncommon: -0.01, rare: 0.018, epic: 0.012, legendary: 0.004 }
      },
      {
        name: '糯米扎实',
        desc: '饵团沉得稳，咬口里的个头更有分量。',
        sizeMultiplier: 1.08,
        weightMultiplier: 1.08,
        minWeightRatio: 0.18
      },
      {
        name: '彩绳稳结',
        desc: '彩绳绕得结实，偶尔能把饵稳稳留在钩上。',
        baitPreserveChance: 0.12
      },
      {
        name: '龙舟鼓点',
        desc: '鼓点顺着水面推开，传说和彩蛋鱼影更容易被惊动。',
        rarityBias: { common: -0.02, uncommon: -0.012, rare: 0.006, epic: 0.01, legendary: 0.01, [EASTER_EGG_RARITY]: 0.006 }
      }
    ],
    catchRateBonus: 0,
    rarityBias: {},
    description: '青绿箬叶裹着糯米香，棉线扎成小角，落水时还带一点节令甜气。'
  }
};

export const SHOP_ITEMS = {
  special_bait: {
    ...BAIT_CATALOG.special_bait,
    type: 'bait'
  },
  deep_bait: {
    ...BAIT_CATALOG.deep_bait,
    type: 'bait'
  },
  silver_bait: {
    ...BAIT_CATALOG.silver_bait,
    type: 'bait'
  },
  moss_bait: {
    ...BAIT_CATALOG.moss_bait,
    type: 'bait'
  },
  pepper_bait: {
    ...BAIT_CATALOG.pepper_bait,
    type: 'bait'
  },
  amber_bait: {
    ...BAIT_CATALOG.amber_bait,
    type: 'bait'
  },
  squid_bait: {
    ...BAIT_CATALOG.squid_bait,
    type: 'bait'
  },
  thunder_bait: {
    ...BAIT_CATALOG.thunder_bait,
    type: 'bait'
  },
  moon_bait: {
    ...BAIT_CATALOG.moon_bait,
    type: 'bait'
  },
  dragon_bait: {
    ...BAIT_CATALOG.dragon_bait,
    type: 'bait'
  },
  growth_bait: {
    ...BAIT_CATALOG.growth_bait,
    type: 'bait'
  },
  giant_bait: {
    ...BAIT_CATALOG.giant_bait,
    type: 'bait'
  },
  festival_zongzi_bait: {
    ...BAIT_CATALOG.festival_zongzi_bait,
    type: 'bait'
  },
  extra_ticket: {
    id: 'extra_ticket',
    name: '额外钓鱼券',
    aliases: ['额外钓鱼券', '钓鱼券', '加时券'],
    type: 'ticket',
    price: 58,
    count: 1,
    description: '达到每日上限后会自动顶上一竿。'
  },
  custom_bait: {
    id: 'custom_bait',
    name: '自定义鱼饵',
    aliases: ['自定义鱼饵', '定制鱼饵', '手作鱼饵'],
    type: 'custom_bait',
    price: 96,
    description: '照着一句话现拌出来的小怪东西，常有几分灵性，也总带点脾气。'
  }
};

export const ACHIEVEMENT_DEFS = [
  // 如果以后要让某个成就永久提高玩家本人的每日基础钓数，在 rewards 里加 permanentDailyCasts: 1。
  // 示例：rewards: { permanentDailyCasts: 1 }
  // 注意：不要用 tickets 表示永久次数；tickets 是临时钓鱼券，超过基础上限后每钓一竿消耗 1 张。
  {
    id: 'first_legendary',
    name: '传说开张',
    description: '第一次钓上 legendary。',
    rewardCoins: 120,
    rewards: {
      catchRateBonus: 0.008,
      catchRateHint: '之后提竿时，偶尔会觉得鱼口更肯给面子'
    }
  },
  {
    id: 'epic_arrival',
    name: '大货露头',
    description: '第一次钓上 epic 或更高稀有度的鱼。',
    rewardCoins: 80,
    rewards: {
      baits: [{ id: 'pepper_bait', count: 1 }]
    }
  },
  {
    id: 'rare_pathfinder',
    name: '识水的人',
    description: '第一次摸到 rare 或更深层的鱼口。',
    rewardCoins: 50,
    rewards: {
      baits: [{ id: 'moss_bait', count: 2 }]
    }
  },
  {
    id: 'common_master',
    name: '常见鱼学家',
    description: '集齐全部常驻 common 鱼种（赛季鱼不计）。',
    rewardCoins: 160,
    rewards: {
      tickets: 1
    }
  },
  {
    id: 'uncommon_master',
    name: '水色辨识家',
    description: '集齐全部常驻 uncommon 鱼种（赛季鱼不计）。',
    rewardCoins: 260,
    rewards: {
      tickets: 1,
      baits: [{ id: 'silver_bait', count: 2 }]
    }
  },
  {
    id: 'rare_master',
    name: '深水名录',
    description: '集齐全部常驻 rare 鱼种（赛季鱼不计）。',
    rewardCoins: 420,
    rewards: {
      tickets: 2,
      baits: [{ id: 'dragon_bait', count: 1 }]
    }
  },
  {
    id: 'legendary_scholar',
    name: '传说考据者',
    description: '累计见过 10 种不同的常驻 legendary 鱼。',
    rewardCoins: 500,
    rewards: {
      tickets: 3,
      baits: [{ id: 'deep_bait', count: 2 }]
    }
  },
  {
    id: 'species_collector',
    name: '认鱼熟手',
    description: '累计见过 15 种不同的鱼。',
    rewardCoins: 90,
    rewards: {
      baits: [{ id: 'silver_bait', count: 2 }]
    }
  },
  {
    id: 'encyclopedia_apprentice',
    name: '图鉴抄满半页',
    description: '累计见过 40 种不同的鱼。',
    rewardCoins: 180,
    rewards: {
      catchRateBonus: 0.01,
      catchRateHint: '往后下竿时，手气会比从前再顺一点'
    }
  },
  {
    id: 'encyclopedia_veteran',
    name: '百水见闻',
    description: '集齐 80 种不同的常驻鱼。',
    rewardCoins: 360,
    rewards: {
      tickets: 2,
      baits: [{ id: 'special_bait', count: 3 }]
    }
  },
  {
    id: 'encyclopedia_complete',
    name: '沧海全录',
    description: '集齐图鉴中的全部常驻鱼种。',
    rewardCoins: 1200,
    rewards: {
      tickets: 5,
      baits: [{ id: 'dragon_bait', count: 3 }]
    }
  },
  {
    id: 'thirty_catches',
    name: '今天也在抛竿',
    description: '累计钓到 30 条鱼。',
    rewardCoins: 70,
    rewards: {
      tickets: 1
    }
  },
  {
    id: 'hundred_catches',
    name: '百尾入册',
    description: '累计钓到 100 条鱼。',
    rewardCoins: 150,
    rewards: {
      baits: [{ id: 'silver_bait', count: 2 }]
    }
  },
  {
    id: 'three_hundred_catches',
    name: '熟练钓手',
    description: '累计钓到 300 条鱼。',
    rewardCoins: 300,
    rewards: {
      tickets: 2,
      baits: [{ id: 'deep_bait', count: 1 }]
    }
  },
  {
    id: 'thousand_catches',
    name: '千尾留名',
    description: '累计钓到 1000 条鱼。',
    rewardCoins: 700,
    rewards: {
      tickets: 4,
      baits: [{ id: 'dragon_bait', count: 2 }]
    }
  },
  {
    id: 'empty_streak_10',
    name: '十连空军',
    description: '连续空军 10 次。',
    rewardCoins: 100,
    rewards: {
      baits: [{ id: 'special_bait', count: 2 }]
    }
  },
  {
    id: 'market_first_trade',
    name: '鱼市试营业',
    description: '第一次在鱼市兑换鱼蛋。',
    rewardCoins: 60,
    rewards: {
      baits: [{ id: 'amber_bait', count: 1 }]
    }
  },
  {
    id: 'market_regular',
    name: '摊位常客',
    description: '在鱼市完成 10 次交易。',
    rewardCoins: 120,
    rewards: {
      tickets: 1
    }
  },
  {
    id: 'market_veteran',
    name: '鱼市老字号',
    description: '在鱼市完成 50 次交易。',
    rewardCoins: 350,
    rewards: {
      tickets: 2,
      baits: [{ id: 'amber_bait', count: 3 }]
    }
  },
  {
    id: 'rod_collector',
    name: '装备党',
    description: '拥有 3 种不同鱼竿。',
    rewardCoins: 90,
    rewards: {
      baits: [{ id: 'deep_bait', count: 1 }]
    }
  },
  {
    id: 'rod_arsenal',
    name: '竿架成林',
    description: '同时拥有 6 种不同鱼竿。',
    rewardCoins: 360,
    rewards: {
      tickets: 2,
      baits: [{ id: 'deep_bait', count: 2 }]
    }
  },
  {
    id: 'tank_first_upgrade',
    name: '鱼缸扩建',
    description: '第一次升级鱼缸。',
    rewardCoins: 110,
    rewards: {
      catchRateBonus: 0.005,
      catchRateHint: '鱼缸宽裕之后，整个人的节奏都更稳了些'
    }
  },
  {
    id: 'tank_level_five',
    name: '一室潮生',
    description: '将鱼缸升级到 5 级。',
    rewardCoins: 400,
    rewards: {
      tickets: 2
    }
  },
  {
    id: 'tank_level_ten',
    name: '十级水族馆',
    description: '将鱼缸升级到最高的 10 级。',
    rewardCoins: 1000,
    rewards: {
      tickets: 5,
      baits: [{ id: 'dragon_bait', count: 2 }]
    }
  },
  {
    id: 'legend_rod_smith',
    name: '炼竿有成',
    description: '第一次炼出传说鱼竿。',
    rewardCoins: 150,
    rewards: {
      tickets: 1,
      baits: [{ id: 'dragon_bait', count: 1 }]
    }
  },
  {
    id: 'master_rod_smith',
    name: '百炼竿宗',
    description: '累计炼出 3 种不同的传说鱼竿。',
    rewardCoins: 600,
    rewards: {
      tickets: 3,
      baits: [{ id: 'dragon_bait', count: 2 }]
    }
  },
  {
    id: 'signal_hunter',
    name: '追讯人',
    description: '钓到 5 条限时鱼讯目标鱼。',
    rewardCoins: 140,
    rewards: {
      catchRateBonus: 0.007,
      catchRateHint: '听鱼讯久了，抬手的时机也会更准一点'
    }
  },
  {
    id: 'signal_expert',
    name: '潮讯测绘员',
    description: '累计钓到 20 条限时鱼讯目标鱼。',
    rewardCoins: 400,
    rewards: {
      tickets: 2,
      baits: [{ id: 'special_bait', count: 3 }]
    }
  },
  {
    id: 'first_easter_egg',
    name: '水下有惊喜',
    description: '第一次获得限定彩蛋鱼。',
    rewardCoins: 200,
    rewards: {
      baits: [{ id: 'special_bait', count: 2 }]
    }
  },
  {
    id: 'easter_egg_collector',
    name: '彩蛋陈列柜',
    description: '累计收藏 3 种不同的限定彩蛋鱼。',
    rewardCoins: 500,
    rewards: {
      tickets: 3,
      baits: [{ id: 'dragon_bait', count: 1 }]
    }
  },
  {
    id: 'lottery_grand_prize',
    name: '愿海回响',
    description: '第一次获得钓鱼祈愿大奖。',
    rewardCoins: 300,
    rewards: {
      tickets: 2,
      baits: [{ id: 'special_bait', count: 2 }]
    }
  },
  {
    id: 'lottery_grand_collector',
    name: '双愿同辉',
    description: '累计收藏 2 件不同的钓鱼祈愿大奖。',
    rewardCoins: 700,
    rewards: {
      tickets: 4,
      baits: [{ id: 'dragon_bait', count: 2 }]
    }
  }
];

export const PANEL_WIDTH = 1120;
export const PANEL_SECTION_LINE_HEIGHT = 38;
export const PANEL_PADDING = 48;
