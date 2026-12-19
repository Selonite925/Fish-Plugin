import plugin from '../../lib/plugins/plugin.js';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  fishTemplateByName,
  fishTypes,
  legacyFishAliases,
  rarityWeights,
  trashItems,
  randomEvents,
  generateFish,
  lostItemEvents
} from './fishdata/fishpool.js';
import {
  ACHIEVEMENT_DEFS,
  BAIT_PRESERVE_CHANCE_CAP,
  BAIT_CATALOG,
  DEFAULT_ROD_ID,
  EASTER_EGG_EFFECTS,
  EASTER_EGG_RARITY,
  HIDDEN_PITY_CATCH_BONUS,
  LEGENDARY_ROD_RECIPES,
  MAX_TANK_CAPACITY,
  MAX_TANK_LEVEL,
  RARITY_LABELS,
  RARITY_ORDER,
  ROD_CATALOG,
  SHOP_ITEMS,
  TANK_UPGRADE_EXTRA_CASTS
} from './lib/constants.js';
import { defaultLegendaryMessage, defaultMysteryMessage, emptyHookMessages, epicMessages, failProtectionFakeFailMessages, legendaryMessages, lostItemRecoverMessages, mysteryMessages, trashCatchMessages } from './lib/messages.js';
import {
  commitFastFishing,
  ensureGeneratedDir,
  loadBaitData,
  loadConfig,
  loadFishData,
  loadLostItems,
  loadWorldState,
  saveBaitData,
  saveConfig,
  saveFishData,
  saveLostItems,
  saveWorldState
} from './lib/storage.js';
import {
  addFishHistory,
  applyPendingEasterEggSwitch,
  canFishToday,
  createDefaultUserData,
  ensureFishId,
  ensureTodayCastHistorySeed,
  getCatchRate,
  getDailyLimit,
  getDailyLimitBreakdown,
  getEasterEggStatusSummary,
  getTodayNormalCastUsed,
  describeEasterEggEffects,
  getEasterEggEffects,
  getEquippedBait,
  getEquippedRod,
  getFishingLimitExhaustedText,
  getFishingLimitText,
  getDailyTicketUseLimitStatusText,
  getLockedFishIds,
  getTargetUserId,
  getDisplayNameForUser,
  getUserDisplay,
  getOwnedEasterEggCollection,
  getOwnedRodsSummary,
  isDailyTicketUseLimitReached,
  isFishLocked,
  isSameFish,
  lockFishById,
  normalizeAllUsers,
  normalizeUserData,
  repairAllUsersFishData,
  recordEmptyCast,
  removeOwnedFish,
  resetEmptyCastStreak,
  registerCastUsage,
  scheduleEasterEggSwitch,
  unlockFishById,
  unlockEasterEgg
} from './lib/user.js';
import {
  addFishToTank,
  applyTankUpgrade,
  getFishUpgradePoints,
  getSortedTankWithIndex,
  getTankUpgradeRequiredPoints,
  parseTankIndexes
} from './lib/tank.js';
import { buildSellPreview, canSellFish, findShopItem, getFishSellValue, getFishValue, parseSellTarget } from './lib/economy.js';
import { scaleCoinReward } from './lib/currency.js';
import {
  applyReleaseEcho,
  getReleaseEchoEffect,
  getReleaseEchoGift,
  getReleaseEchoRepeatGift,
  getReleaseEchoStatus
} from './lib/release-echo.js';
import {
  applyMapEvent,
  canAccessMap,
  clearMapEventInteraction,
  consumeMapEventBonus,
  ensureMapState,
  ensurePlayerHealth,
  applyHealthDamage,
  applyHealthRecovery,
  DEEP_SEA_CAST_HEALTH_COST,
  formatMapEventInteraction,
  DEEP_SEA_TRAVEL_COST,
  getCurrentMapId,
  getMapContext,
  getMapFishTemplateByName,
  getMapInfluence,
  getMapProfile,
  getDeepSeaCastHealthCost,
  getDeepSeaEscapePerformance,
  getDeepSeaRodAttributes,
  getDeepSeaSpecialRodProfile,
  getPlayerMaxHealth,
  rollDeepSeaEventDamage,
  rollDeepSeaFishDamage,
  shouldStopDeepSeaFishing,
  getVeteranProgress,
  normalizeMapId,
  recordMapCatch,
  recordMapEvent,
  recordMapVisit,
  queueFishingStoryInteraction,
  queueMapEventInteraction,
  parseMapEventChoice,
  resolveMapEventInteraction
} from './lib/maps.js';
import {
  formatFishingStoryEvent,
  getFishingStoryEvent,
  parseFishingStoryChoice,
  sendFishingStoryMessage
} from './lib/fishing-interactions.js';
import { formatAchievementList, getAchievementCatchRateBonus, getAchievementDailyCastBonus, getCollectedNames, getCollectionStats, scanAchievements } from './lib/achievements.js';
import {
  beginFishingCast, ensureDailySignal, getSignalProgress, recordSignalHit,
  selectSignalFish, SIGNAL_RUN_CASTS, SIGNAL_RUN_RATE
} from './lib/signals.js';
import { getCastEffect } from './lib/cast-effects.js';
import { ensureResourceDirs, replyWithPanel } from './lib/panel.js';
import {
  formatLotteryProbability,
  getLotteryGrandPrizeList,
  getLotteryPoolSummary,
  getPreferredLotteryGrandPrizePlugin,
  getLotteryRewardPreviewMetaText,
  getLotteryRewardResultMetaText,
  isLotteryGrandPrizeAvailable,
  parseLotteryCommand,
  performLotteryDraws,
  resolveLotteryGrandPrizePlugin
} from './lib/lottery.js';
import {
  consumeHealthPotion,
  getHealthPotionEffectText,
  getHealthPotionList,
  getHealthPotionRecovery,
  resolveHealthPotionId
} from './lib/health-potions.js';
import {
  getAvailableDeepSeaRescueFish,
  getDeepSeaRescueCost,
  hasDeepSeaRescueGuarantee,
  pruneExpiredDeepSeaRescueFish,
  recordDeepSeaEscapedFish,
  removeDeepSeaRescueFish
} from './lib/deep-sea-rescue.js';
import { findCustomBaitBySource, generateCustomBaitFromText } from './lib/custom-bait.js';
import { getLocalHour, getNowTimestamp, getTodayKey, getTimeRuntimeInfo } from './lib/time.js';
import {
  SEGMENTED_CAST_RETURN_EXTRA_TICKET_HOUR,
  getDailyResetHour,
  getFastFishingUsageOptions,
  getFishingDayKey,
  getFishingUsageOptions,
  getSegmentedCastReturnStatusText,
  parseDailyResetHour,
  parseOnOffToggle
} from './lib/fishing-day.js';
import {
  applyBaitRandomEffectForCast,
  applyDuanwuQuyuanEvent,
  claimDailyDuanwuZongziGift,
  getDuanwuEasterEggGiftFishName,
  isDuanwuEventActive,
  isSeasonalBaitActive,
  isSeasonalFishActive,
  shouldTriggerDuanwuEasterEggGift,
  shouldTriggerDuanwuQuyuanEvent
} from './lib/duanwu.js';
import {
  claimDailyBaitDelivery,
  getBaitAcquireText,
  getBaitDisplayDescription,
  getBaitDisplayName,
  getBaitPackText,
  getBuiltinBuyableBaitList,
  getBuyableRodList,
  getCustomBaitList,
  getNextAutoRenewBait,
  getOwnedBaitDetailsList,
  getOwnedBaitsDisplaySummary,
  getOwnedBuiltinBaitList,
  getOwnedRodDetailsList,
  getRecyclableRodList,
  getRodRecycleValue,
  getSwitchableBaitList,
  getSwitchableRodList,
  getVisibleRodList,
  isCustomBait
} from './lib/equipment.js';
import {
  getGoldHumbleCatchRateBonus,
  getGoldHumbleRarityBias,
  getGoldHumbleSpecialRewardCoins,
  getGoldHumbleTargetDisplayName,
  getGoldHumbleTargetProfile,
  getGoldHumbleTargetShortName,
  isGoldHumbleRarityTarget,
  pickGoldHumbleDistractors,
  resolveGoldHumbleCandidateNames,
  clearRodTargetForMap,
  getRodTargetChangeDateForMap,
  resolveRodTarget,
  setRodTargetChangeDateForMap,
  setRodTargetForMap
} from './lib/gold-humble.js';
import {
  extractAutoRenewBaitKeyword,
  getAutoRenewBaitUsageText,
  parseBaitIndex,
  parseAutoRenewBaitToggle,
  parseLegendaryCraftTarget,
  parseLegendaryPreviewTarget,
  parseMarketCommand,
  parseMarketPurchaseKeyword,
  parseRodIndex
} from './lib/command-parsers.js';
import { FISH_COMMAND_RULES } from './lib/command-rules.js';
import { getNoticePage } from './lib/update-notices.js';
import { actExpedition, describeExpedition, expeditionLog, finishExpedition } from './lib/expedition.js';
import {
  getActiveSeason,
  getHistoricalSeasons,
  getEquippedFloat,
  getRerunChoices,
  getSeasonProgress,
  selectMissingSeasonFish,
  SEASON_FLOATS,
  SEASON_CATALOG,
  unlockSeasonFloats,
  settleActiveSeasonRewards,
  recordSeasonalFishCatch
} from './lib/seasonal-fish.js';
import {
  ensureHarborState,
  HARBOR_BUFF_DONATION_THRESHOLD,
  HARBOR_BUFF_EXTENSION_MS,
  HARBOR_BUFF_MAX_DURATION_MS,
  HARBOR_FISH_POINT_VALUES,
  formatHarborEffectSummary,
  getHarborEffect,
  getHarborFishPoints,
  formatHarborBuffRemaining,
  getHarborProgressText,
  getNextHarborLevel,
  normalizeHarborStates
} from './lib/harbor.js';
import { selectTideObserverSurvey } from './lib/tide-observer.js';
import {
  cancelHarborDonation,
  clearHarborDonationResourceSaved,
  commitHarborDonation,
  markHarborDonationResourceSaved,
  prepareHarborCoinDonation,
  prepareHarborFishDonation,
  recoverPendingHarborDonations
} from './lib/harbor-transactions.js';

// 模块导航：
// - lib/constants.js：鱼竿、鱼饵、商店、活动和基础数值配置
// - lib/equipment.js：鱼竿/鱼饵目录、展示名、库存列表和鱼饵配送员
// - lib/gold-humble.js：金谦竿目标、干扰鱼、指定稀有度和命中奖励
// - lib/duanwu.js：端午粽子活动、随机鱼饵效果和屈原奇遇
// - lib/fishing-day.js：每日刷新时间、钓鱼日和分段返还
// - lib/lottery.js：钓鱼祈愿、奖池和大奖偏好
// - lib/command-parsers.js：换竿/换饵、购买、炼竿和自动续饵等指令解析
// - lib/command-rules.js：Fish-plugin 命令规则清单
// - lib/seasonal-fish.js：赛季目录、限定鱼收集和赛季进度
// - lib/harbor.js：群共享渔港、捐赠和公共加成
// - lib/harbor-transactions.js：渔港跨文件捐赠事务与断电恢复
// - lib/maps.js：地图鱼池、航线影响和深海生命值规则
// - lib/release-echo.js：放生回响阶段、生态效果和里程碑礼物
// - lib/user.js：玩家数据归一化、每日次数、彩蛋与持有物状态
// - lib/panel.js：图片面板渲染入口

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FISH_PLUGIN_REPO = 'https://github.com/Selonite925/Fish-Plugin.git';
const FISH_PLUGIN_UPDATE_PROXY_CONFIG_KEY = 'updateProxy';
const SELF_UPDATE_BACKUP_DIR = '.self-update-backups';
const USER_BACKUP_DIR = 'user_backup';
const USER_BACKUP_FILES = [
  'fishdata/fishData.json',
  'fishdata/baitData.json',
  'fishdata/worldState.json'
];
const SELF_UPDATE_PRESERVE_PATHS = [
  /^fishdata\/(?!fishpool\.js$).+/i,
  /^resources\/backgrounds(?:\/|$)/i,
  /^resources\/generated(?:\/|$)/i
];
let fishPluginUpdating = false;
const GIFT_COMMAND_FILLER_TOKENS = new Set(['给', '给到', '送给', '发给', '转给', '把']);
const COMPENSATE_COMMAND_FILLER_TOKENS = new Set(['给', '给到', '补给', '补到', '发给', '来条', '来个', '来一条']);
const XIANYU_EASTER_EGG_NAME = '闲鱼';
const CUSTOM_BAIT_PURCHASE_PATTERN = '(?:自定义鱼饵|定制鱼饵|手作鱼饵)';
const ALL_DETAILS_KEYWORD_REG = /^(?:全部|所有|全量|一览|all)$/i;
const HARBOR_FISH_POINT_TEXT = Object.entries(HARBOR_FISH_POINT_VALUES)
  .map(([rarity, points]) => `${rarity} ${points}`)
  .join(' / ');

const HELP_GROUPS = [
  {
    group: '基础玩法',
    list: [
      { title: '#钓鱼', desc: '手动抛一竿，按当前鱼竿、鱼饵、彩蛋和鱼汛结算。' },
      { title: '#钓鱼极速版', desc: '一次结算当前可用次数，并汇总本轮结果。' },
      { title: '#钓鱼公告', desc: '查看最近几次更新。发 #钓鱼公告 2 看更早的改动。' },
      { title: '#今日鱼获 / #查看鱼获 @某人', desc: '查看自己或别人的当日鱼获记录。' },
      { title: '#钓鱼图鉴 / #钓鱼排行 / #每周钓鱼榜 / #每月钓鱼榜', desc: '看收藏、总排行、本周排行和本月排行。' },
      { title: '#地图 / #地图 深海裂谷 / #地图 鱼塘', desc: '查看或切换钓点。深海需要鱼蛋航费和生命值，生命归零后当天无法继续下潜。' },
      { title: '#钓鱼事件 1 / 2 / 3', desc: '查看待处理事件并选择行动。手动钓鱼才会触发随机剧情。' },
      { title: '#深海远征', desc: '进入深海裂谷后每天可出航一次。走十层岔路找鱼王，也能提前返航。' },
      { title: '#深海保底 / #深海保底 1 / #深海保底 放生 1', desc: '拥有血条保底时，次日可按鱼蛋价值的 1.5 倍收回逃脱鱼，或选择放生。' },
      { title: '#赛季鱼 / #历史赛季鱼', desc: '查看当前和历史赛季图鉴。未开始的赛季不会展示。' },
      { title: '#鱼王榜 / #空军榜', desc: '看鱼缸综合质量和今日空军情况。' }
    ]
  },
  {
    group: '鱼缸与鱼获',
    list: [
      { title: '#查看鱼缸 / #查看鱼缸 @某人', desc: '查看自己或群友的鱼缸容量、升级进度、库存和当前收藏。' },
      { title: '#升级鱼缸 legendary 1 / #升级鱼缸 epic 1 2 3', desc: '按鱼缸展示序号提交材料，支持分次提交；legendary 模式只收传说鱼，epic 模式只收史诗鱼。' },
      { title: '#放生鱼 1 2 3 / #放生回响', desc: '放生累积水域回响。彩蛋鱼进入收藏，不占鱼缸。' },
      { title: '#赠鱼 @某人 1 / #赠鱼 1 @某人', desc: '把指定鱼送给别人，支持按鱼缸序号或鱼名赠送。' },
      { title: '#锁定鱼 3 / #锁定鱼 虹鳟2 / #解锁鱼 3', desc: '支持按鱼缸序号或鱼名锁定；已锁定的鱼不能出售、升级、炼竿、放生、赠送或被自动替换。' }
    ]
  },
  {
    group: '渔港建设',
    list: [
      { title: '#渔港', desc: '查看本群渔港等级、建设值、常驻加成、繁荣效果和贡献榜。' },
      { title: '#渔港建设 2000 / #渔港捐蛋 2000', desc: '捐鱼蛋增加等量建设值；单次每满 2000 鱼蛋，繁荣 Buff 延长 3 天。' },
      { title: '#渔港捐鱼 1 / #渔港捐鱼 虹鳟2', desc: `先用 #查看鱼缸 确认序号或鱼名；锁定鱼和彩蛋鱼不能捐。建设值：${HARBOR_FISH_POINT_TEXT}。` }
    ]
  },
  {
    group: '鱼市与装备',
    list: [
      { title: '#鱼市 / #售鱼 1 / #售鱼 common / #售鱼 全部', desc: '卖鱼、看鱼市，也可以按今日鱼获编号、稀有度或批量处理。' },
      { title: '#血瓶 / #使用血瓶 1', desc: '查看祈愿获得的生命药剂，按库存编号使用并恢复当前生命值。' },
      { title: '#售鱼 鱼缸3 / #售鱼 鱼缸 2 3 4 5 / #售鱼 鱼缸虹鳟 / #售鱼 鱼缸 uncommon', desc: '支持按鱼缸序号、同名鱼顺序、鱼缸稀有度或全部出售。' },
      { title: '#鱼市购买 鱼饵1*5 / #鱼市 自定义鱼饵 仙桃', desc: '批量购买普通鱼饵，或用鱼市购买简写定制鱼饵。' },
      { title: '#鱼市购买 鱼竿1 / #鱼市回收 鱼竿1', desc: '购买普通鱼竿，或按回收列表序号回收已拥有鱼竿；普通竿半价，legendary 竿回收价 750。' },
      { title: '#鱼竿 / #换竿 0', desc: '查看鱼竿库存，并切换到默认竿或指定鱼竿。' },
      { title: '#鱼竿详情 鱼竿1 / #鱼竿详情全部', desc: '查看单根鱼竿详情，或缩略查看自己拥有的全部鱼竿。' },
      { title: '#鱼饵 / #换饵 0', desc: '查看鱼饵库存，并切回默认饵或切到指定鱼饵。' },
      { title: '#鱼饵详情 鱼饵1 / #鱼饵详情全部', desc: '查看单种鱼饵详情，或缩略查看自己拥有的全部鱼饵，自定义鱼饵也支持。' },
      { title: '#自动续饵开 / #续饵关 / #鱼饵自动续', desc: '当前鱼饵用完后，按持有鱼饵列表顺序自动续到下一种。' }
    ]
  },
  {
    group: '活动与进阶',
    list: [
      { title: '#鱼汛 / #限时鱼讯', desc: '看今日鱼群和状态。每片水域命中两种目标会引来鱼群涌动。' },
      { title: '#赛季复刻', desc: '用鱼汛获得的潮印补齐往季缺鱼。' },
      { title: '#浮漂 / #换漂 1', desc: '查看、装备集齐赛季图鉴获得的永久浮漂。' },
      { title: '#彩蛋收藏', desc: '查看已收集彩蛋、当前生效项和待切换项。' },
      { title: '#切换彩蛋 1 / #装备彩蛋 1', desc: '按彩蛋收藏列表序号或名称安排切换；每天只能安排一次，次日生效。' },
      { title: '#钓鱼祈愿 / #钓鱼祈愿10 / #钓鱼十连 / #钓鱼祈愿清单', desc: '100鱼蛋祈愿1次，可获得限定鱼竿、限定鱼饵和免费祈愿。' },
      { title: '#钓鱼祈愿大奖 大奖名', desc: '设定祈愿大奖，已有保底进度会继续累计。' },
      { title: '#金谦指定 虹鳟 / #金谦目标 rare', desc: '按当前航线分别保存目标；每天可指定1次目标鱼或整个稀有度，深海传说和彩蛋也可指定。清除目标需发送 #金谦指定 确认清除。' },
      { title: '#钓鱼成就', desc: '查看成就进度和永久加成。' },
      { title: '#打窝 文本 / #打窝 @某人', desc: '投放临时窝料，效果持续2竿。' },
      { title: '#炼竿 1 / #炼竿预览 1', desc: '按鱼缸序号预览传说鱼能炼成的鱼竿，再决定是否炼制。' },
      { title: '#钓鱼管理', desc: '查看主人和群管理维护命令。' }
    ]
  }
];

const MANAGEMENT_HELP_GROUPS = [
  {
    group: '主人命令',
    list: [
      { title: '#设置钓鱼次数10', desc: '调整全局基础每日钓鱼次数。' },
      { title: '#设置钓鱼刷新时间 6', desc: '设置每日钓鱼日刷新时间，24小时制，只能填0-23点。' },
      { title: '#钓鱼分段返还 开启 / 关闭', desc: '开启后基础次数按刷新点、+6小时、+12小时分三段返还，+16小时后可用钓鱼券。' },
      { title: '#钓鱼券使用限制 开启 / 关闭', desc: '默认每人每天最多使用10张钓鱼券；关闭后不限制每日用券数。' },
      { title: '#深海返航推送 开启 / 关闭', desc: '仅向开启本群推送的群聊发送每日深海返航名单；默认关闭。' },
      { title: '#鱼蛋补偿 @某人 *100', desc: '给单人补发鱼蛋。' },
      { title: '#鱼蛋补偿 全体 *100', desc: '给已有数据的全部玩家统一补发鱼蛋。' },
      { title: '#补鱼 @某人 鳗鱼 / #补鱼 rare 鳗鱼 @某人 80 3.5', desc: '直接补发指定鱼，目标、稀有度、鱼名顺序更自由，长度和重量可省略。' },
      { title: '#强制刷新钓鱼日', desc: '强制刷新全服当天钓鱼状态。' },
      { title: '#钓鱼更新', desc: '从远端仓库拉取 Fish-plugin 最新版本并重启。' },
      { title: '#钓鱼更新代理 https://gh-proxy.com/', desc: '设置 GitHub 更新代理；#钓鱼更新代理关闭 可恢复直连。' }
    ]
  },
  {
    group: '群与维护',
    list: [
      { title: '#封竿', desc: '关闭当前群里的 Fish-plugin 响应。' },
      { title: '#解封竿', desc: '恢复当前群里的 Fish-plugin 响应。' },
      { title: '#同步鱼缸', desc: '同步和整理鱼缸数据。' },
      { title: '#修复鱼数据', desc: '修复缺失 fishId、重复鱼和异常记录。' }
    ]
  },
  {
    group: '群管理命令',
    list: [
      { title: '#重置钓鱼次数 @某人 / 全体', desc: '重置单人或当前已有数据玩家的当日抛竿次数。' },
      { title: '#钓鱼次数', desc: '查看当前每日上限与已用次数。' }
    ]
  }
];

const HELP_TEXT = HELP_GROUPS.flatMap(group => [
  group.group,
  ...group.list.map(item => `${item.title}：${item.desc}`),
  ''
]).slice(0, -1).join('\n');

const MANAGEMENT_HELP_TEXT = MANAGEMENT_HELP_GROUPS.flatMap(group => [
  group.group,
  ...group.list.map(item => `${item.title}：${item.desc}`),
  ''
]).slice(0, -1).join('\n');

const EMPTY_HOOK_FAIL_RATE = 0.30;
const FAIL_LOST_EVENT_RATE = 0.15;
const FAIL_LOST_ITEM_RATE = 0.10;
const FAIL_TRASH_RATE = 0.15;
const FAIL_RANDOM_EVENT_RATE = 0.30;
const XIANYU_RANDOM_FAIL_TO_TRASH_RATE = 0.05;
const POST_EMPTY_FAIL_RANGE = 1 - EMPTY_HOOK_FAIL_RATE;
const FAIL_LOST_EVENT_POST_EMPTY_RATE = FAIL_LOST_EVENT_RATE / POST_EMPTY_FAIL_RANGE;
const FAIL_LOST_ITEM_POST_EMPTY_RATE = FAIL_LOST_ITEM_RATE / POST_EMPTY_FAIL_RANGE;
const FAIL_TRASH_POST_EMPTY_RATE = FAIL_TRASH_RATE / POST_EMPTY_FAIL_RANGE;
const FAIL_RANDOM_EVENT_POST_EMPTY_RATE = FAIL_RANDOM_EVENT_RATE / POST_EMPTY_FAIL_RANGE;
const DAILY_TICKET_PURCHASE_LIMIT = 5;
const FAST_FISHING_CATCH_RATE_PENALTY = 0.08;
const FISHING_BUSY_MESSAGE = '这竿还没收线，请稍后再操作。';
const activeFishingUsers = new Set();
const activeFishingBusyNotified = new Set();
const FAIL_RESULT_LABELS = {
  empty_hook: '空钩',
  lost_item: '捞回失物',
  trash: '钓到垃圾',
  lost_event: '物品落水',
  random_event: '普通失手',
  map_event: '地图事件',
  deep_sea_escape: '深海逃脱'
};

function hasActiveXianyuEffect(userData) {
  return getEasterEggEffects(userData).activeName === XIANYU_EASTER_EGG_NAME;
}
const COLLECTION_RARITY_THEMES = {
  common: {
    accent: '#15803d',
    accentSoft: 'rgba(21, 128, 61, 0.20)',
    textColor: '#14532d',
    ownedTextColor: '#052e16',
    chipBg: '#e9f9ef',
    chipBorder: '#15803d'
  },
  uncommon: {
    accent: '#0369a1',
    accentSoft: 'rgba(3, 105, 161, 0.20)',
    textColor: '#0c4a6e',
    ownedTextColor: '#082f49',
    chipBg: '#e8f4ff',
    chipBorder: '#0369a1'
  },
  rare: {
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.14)',
    textColor: '#b45309',
    ownedTextColor: '#92400e',
    chipBg: 'rgba(254, 243, 199, 0.94)',
    chipBorder: 'rgba(245, 158, 11, 0.4)'
  },
  epic: {
    accent: '#9333ea',
    accentSoft: 'rgba(147, 51, 234, 0.14)',
    textColor: '#7e22ce',
    ownedTextColor: '#6b21a8',
    chipBg: 'rgba(243, 232, 255, 0.94)',
    chipBorder: 'rgba(168, 85, 247, 0.4)'
  },
  legendary: {
    accent: '#dc2626',
    accentSoft: 'rgba(220, 38, 38, 0.16)',
    textColor: '#b91c1c',
    ownedTextColor: '#991b1b',
    chipBg: 'rgba(254, 226, 226, 0.95)',
    chipBorder: 'rgba(248, 113, 113, 0.42)'
  },
  [EASTER_EGG_RARITY]: {
    accent: '#db2777',
    accentSoft: 'rgba(219, 39, 119, 0.16)',
    textColor: '#be185d',
    ownedTextColor: '#9d174d',
    chipBg: 'rgba(252, 231, 243, 0.96)',
    chipBorder: 'rgba(244, 114, 182, 0.46)'
  }
};

const FISH_KING_SCORE_BANDS = {
  common: { min: 10, max: 80 },
  uncommon: { min: 90, max: 180 },
  rare: { min: 190, max: 340 },
  epic: { min: 360, max: 560 },
  legendary: { min: 620, max: 860 },
  [EASTER_EGG_RARITY]: { min: 900, max: 1000 }
};

function formatFishLine(fish, index = null) {
  const prefix = index == null ? '•' : `[${index + 1}]`;
  const lockMark = fish?.locked ? ' [已锁定]' : '';
  return `${prefix} ${fish.name}(${fish.rarity}) ${fish.length}cm/${fish.weight}kg${lockMark}`;
}

function formatTodayFishRecordLine(fish, index = null) {
  const prefix = index == null ? '•' : `[${index + 1}]`;
  const lockMark = fish?.locked ? ' [已锁定]' : '';
  return `${prefix} ${fish.name}(${fish.rarity}) 长度：${fish.length}cm，重量：${fish.weight}kg${lockMark}`;
}

function getRarityCountSummary(fishList = []) {
  const counts = new Map();
  for (const fish of fishList) {
    const rarity = String(fish?.rarity || '未知');
    counts.set(rarity, (counts.get(rarity) || 0) + 1);
  }
  const order = [...RARITY_ORDER, ...[...counts.keys()].filter(rarity => !RARITY_ORDER.includes(rarity))];
  return order
    .filter(rarity => counts.has(rarity))
    .map(rarity => `${rarityLabel(rarity)} ${counts.get(rarity)}条`)
    .join('、') || '暂无';
}

function parseDateKeyAsUtcDate(dateKey = '') {
  const match = String(dateKey || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return new Date();
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function formatUtcDateKey(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekDateRange(dateKey = getTodayKey()) {
  const date = parseDateKeyAsUtcDate(dateKey);
  const day = date.getUTCDay();
  const mondayOffset = (day + 6) % 7;
  const start = new Date(date.getTime() - mondayOffset * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  return {
    startKey: formatUtcDateKey(start),
    endKey: formatUtcDateKey(end),
    label: `${formatUtcDateKey(start)} 至 ${formatUtcDateKey(end)}`
  };
}

function getMonthDateRange(dateKey = getTodayKey()) {
  const monthKey = String(dateKey || getTodayKey()).slice(0, 7);
  return {
    startKey: `${monthKey}-01`,
    endKey: `${monthKey}-31`,
    label: monthKey
  };
}

function isDateKeyInRange(dateKey, range) {
  const key = String(dateKey || '').trim();
  return Boolean(key && key >= range.startKey && key <= range.endKey);
}

function countHistoryItemsInDateRange(items = [], range) {
  return (Array.isArray(items) ? items : [])
    .filter(item => {
      const timestamp = Number(item?.timestamp || 0);
      if (!Number.isFinite(timestamp) || timestamp <= 0) return false;
      return isDateKeyInRange(getTodayKey(new Date(timestamp)), range);
    })
    .length;
}

function getActiveFishPool(fishTypesMap, rarity, dateKey = getTodayKey()) {
  return (fishTypesMap?.[rarity] || []).filter(fish => isSeasonalFishActive(fish, dateKey));
}

function isFishAllowedByBait(fish, baitId = '') {
  const requiredBaitIds = Array.isArray(fish?.requiredBaitIds)
    ? fish.requiredBaitIds
    : fish?.requiredBaitId
      ? [fish.requiredBaitId]
      : [];
  if (!requiredBaitIds.length) return true;
  const normalizedBaitId = String(baitId || '').trim();
  return requiredBaitIds.map(id => String(id || '').trim()).includes(normalizedBaitId);
}

function getCatchableFishPool(fishTypesMap, rarity, options = {}) {
  const dateKey = options.dateKey || getTodayKey();
  const baitId = options.baitId || '';
  return getActiveFishPool(fishTypesMap, rarity, dateKey)
    .filter(fish => isFishAllowedByBait(fish, baitId));
}

function buildTodayFishRecordPanel(config, userData, ownerDisplay = '你', options = {}) {
  const displayName = String(ownerDisplay || '你').trim() || '你';
  const today = userData?.today || {};
  const rod = userData ? getEquippedRod(userData) : null;
  const fishList = Array.isArray(today.fish) ? today.fish : [];
  const annotatedFish = userData ? fishList.map(fish => annotateFishLock(userData, fish)) : [];
  const todayCount = Number(today.count || 0);
  const todayCatchCount = Number(today.catches || 0);
  const currentFishCount = annotatedFish.length;
  const totalCount = Number(userData?.total || 0);
  const limitText = userData ? getFishingLimitText(config, userData, rod, getFishingUsageOptions(config)) : '0/0';
  const emptyText = userData
    ? todayCatchCount > 0
      ? '今天钓到的鱼已经不在当前鱼获列表里，可能已经出售或移入鱼缸。'
      : todayCount > 0
        ? `今天钓了 ${todayCount} 次，但一条鱼都没钓到，空军了。`
        : '今天还没有钓过鱼。'
    : '今天还没有钓鱼记录。';
  const title = options.isSelf ? '今日鱼获' : `${displayName}的今日鱼获`;
  const sections = [
    '今日概况',
    `今日钓鱼次数：${limitText}`,
    `今日抛竿：${todayCount}次`,
    `今日钓到鱼：${todayCatchCount}条`,
    `当前剩余鱼获：${currentFishCount}条`,
    `总共钓鱼次数：${totalCount}`,
    `当前鱼竿：${rod?.name || '暂无'}`,
    '',
    '稀有度分布',
    `当前鱼获：${getRarityCountSummary(annotatedFish)}`,
    '',
    '今日鱼获',
    ...(annotatedFish.length
      ? annotatedFish.map((fish, index) => formatTodayFishRecordLine(fish, index))
      : [emptyText])
  ];
  const fallback = [
    title,
    ...sections
  ].join('\n');
  return {
    panel: {
      key: options.key || `today-fish-${options.userId || 'self'}`,
      title,
      subtitle: userData
        ? `今日钓到 ${todayCatchCount} 条 | 当前剩余 ${currentFishCount} 条 | 次数 ${limitText}`
        : emptyText,
      sections,
      footer: annotatedFish.length ? '鱼获编号可用于：#售鱼 1 / #售鱼 1 2 3' : '继续使用：#钓鱼 / #钓鱼极速版'
    },
    fallback
  };
}

function getSignalRodBonusCoins(rod, fish) {
  if (!rod) return 0;
  if (rod.id === 'legend_poseidon') {
    if (fish?.rarity === 'legendary' || fish?.rarity === EASTER_EGG_RARITY) return 500;
    return Math.round(getFishSellValue(fish) / 3);
  }
  return Number(rod.signalBonusCoins || 0);
}

function settleSignalCatch(user, signal, fish, rod, harbor, echo, suppressed) {
  const coins = suppressed ? 0 : signal.bonusCoins + getSignalRodBonusCoins(rod, fish) +
    scaleExternalCoinReward(rod, harbor.signalBonusCoins) + scaleExternalCoinReward(rod, echo.signalBonusCoins);
  return recordSignalHit(user, fish.mapId, signal, fish, Math.floor(coins));
}

function rarityLabel(rarity) {
  return RARITY_LABELS[rarity] || rarity;
}

function getVisibleCollectionRarities() {
  return [...RARITY_ORDER];
}

function getSenderGroupDisplayName(e, fallback = '你') {
  const card = String(e?.sender?.card || '').trim();
  if (card) return card;
  const nickname = String(e?.sender?.nickname || '').trim();
  if (nickname) return nickname;
  return fallback;
}

function extractSafeDisplayName(member, userId = '') {
  const card = String(member?.card || '').trim();
  if (card) return card;
  const nickname = String(member?.nickname || member?.name || '').trim();
  if (nickname && nickname !== String(userId || '').trim()) return nickname;
  return '';
}

function getPickedGroupMember(e, targetUserId) {
  const userId = String(targetUserId || '').trim();
  if (!userId) return null;
  return e?.group?.pickMember?.(userId) || e?.bot?.pickMember?.(e?.group_id, userId) || null;
}

async function getSafeGroupMemberDisplayNameAsync(e, targetUserId, fallback = '某位群友') {
  const rawUserId = Array.isArray(targetUserId) ? targetUserId[0] : targetUserId;
  const userId = String(rawUserId || '').trim();
  if (!userId) return fallback;

  const pickedMember = getPickedGroupMember(e, userId);
  const cachedName = extractSafeDisplayName(pickedMember, userId);
  if (cachedName) return cachedName;

  if (typeof pickedMember?.getInfo === 'function') {
    try {
      const memberInfo = await pickedMember.getInfo();
      const memberName = extractSafeDisplayName(memberInfo, userId);
      if (memberName) return memberName;
    } catch {
      // 群成员资料读取失败时继续使用安全兜底，避免把 QQ 当昵称展示。
    }
  }

  const displayName = getDisplayNameForUser(e, userId);
  if (displayName && displayName !== userId) return displayName;
  return fallback;
}

function getSafeLostItemOwnerName(e, foundItem = {}) {
  const ownerId = String(foundItem?.ownerId || '').trim();
  if (ownerId) {
    const displayName = extractSafeDisplayName(getPickedGroupMember(e, ownerId), ownerId);
    if (displayName) return displayName;
  }

  const storedName = String(foundItem?.ownerName || '').trim();
  if (storedName && storedName !== ownerId && !/^\d{5,}$/.test(storedName)) return storedName;
  return '某位钓友';
}

function mergeRarityBias(...biasList) {
  const merged = {};
  for (const bias of biasList) {
    for (const [rarity, value] of Object.entries(bias || {})) {
      merged[rarity] = (merged[rarity] || 0) + Number(value || 0);
    }
  }
  return merged;
}

function getExternalFishingModifierMultiplier(rod = null) {
  const configured = Number(rod?.externalModifierMultiplier);
  return Number.isFinite(configured) ? Math.max(0, Math.min(1, configured)) : 1;
}

function scaleExternalFishingValue(rod, value = 0) {
  return Number(value || 0) * getExternalFishingModifierMultiplier(rod);
}

function scaleExternalCoinReward(rod, value = 0) {
  return scaleCoinReward(value, getExternalFishingModifierMultiplier(rod));
}

function scaleExternalFishingMultiplier(rod, value = 1) {
  const multiplier = getExternalFishingModifierMultiplier(rod);
  return 1 + (Number(value || 1) - 1) * multiplier;
}

function scaleExternalRarityBias(rod, bias = {}) {
  const multiplier = getExternalFishingModifierMultiplier(rod);
  return Object.fromEntries(
    Object.entries(bias || {}).map(([rarity, value]) => [rarity, Number(value || 0) * multiplier])
  );
}

function scaleExternalFishBodyModifiers(rod, modifiers = {}) {
  const multiplier = getExternalFishingModifierMultiplier(rod);
  const scaleMultiplier = value => 1 + (Number(value || 1) - 1) * multiplier;
  return {
    ...modifiers,
    sizeMultiplier: scaleMultiplier(modifiers?.sizeMultiplier),
    weightMultiplier: scaleMultiplier(modifiers?.weightMultiplier),
    minSizeRatio: Number(modifiers?.minSizeRatio || 0) * multiplier,
    minWeightRatio: Number(modifiers?.minWeightRatio || 0) * multiplier
  };
}

function grantReleaseEchoGifts(userData, promotedTiers = [], repeatGifts = []) {
  const received = [];
  const gifts = [
    ...promotedTiers.map(tier => getReleaseEchoGift(tier)),
    ...repeatGifts.map((gift, index) => gift || getReleaseEchoRepeatGift(index + 1))
  ].filter(Boolean);
  for (const gift of gifts) {
    if (!gift) continue;
    if (gift.type === 'ticket') {
      userData.tickets = Math.max(0, Number(userData.tickets || 0)) + 1;
      received.push(gift.label);
      continue;
    }
    if (gift.type === 'bait' && gift.baitId) {
      if (!userData.baitInventory || typeof userData.baitInventory !== 'object') userData.baitInventory = {};
      userData.baitInventory[gift.baitId] = Math.max(0, Number(userData.baitInventory[gift.baitId] || 0)) + 1;
      received.push(gift.label);
    }
  }
  return received;
}

function describeReleaseEchoMemory(releasedCount = 0) {
  const count = Number(releasedCount || 0);
  if (count <= 0) return '还没有放生记录。';
  if (count < 5) return '水域开始有一点变化。';
  if (count < 20) return '水域回响正在积累。';
  return '水域回响已经稳定。';
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function clampFishBodyValue(value, min, max, decimals) {
  const number = Math.max(min, Math.min(max, Number(value)));
  const rounded = Number(number.toFixed(decimals));
  return decimals === 2 && max > 0 ? Math.max(0.01, rounded) : rounded;
}

function getRandomBodyValue(min, max, decimals) {
  const rounded = Number((Math.random() * (max - min) + min).toFixed(decimals));
  return decimals === 2 && max > 0 ? Math.max(0.01, rounded) : rounded;
}

function escapePanelHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PANEL_GROUP_THEMES = {
  lake: {
    accent: '#0f766e',
    soft: 'rgba(15, 118, 110, 0.18)',
    title: '#115e59'
  },
  sky: {
    accent: '#2563eb',
    soft: 'rgba(37, 99, 235, 0.18)',
    title: '#1d4ed8'
  },
  amber: {
    accent: '#d97706',
    soft: 'rgba(217, 119, 6, 0.18)',
    title: '#b45309'
  },
  coral: {
    accent: '#e11d48',
    soft: 'rgba(225, 29, 72, 0.18)',
    title: '#be123c'
  },
  plum: {
    accent: '#7c3aed',
    soft: 'rgba(124, 58, 237, 0.18)',
    title: '#6d28d9'
  },
  slate: {
    accent: '#475569',
    soft: 'rgba(71, 85, 105, 0.18)',
    title: '#334155'
  },
  gold: {
    accent: '#ca8a04',
    soft: 'rgba(202, 138, 4, 0.18)',
    title: '#a16207'
  }
};

function buildPanelGroupStyle(themeName = 'slate') {
  const theme = PANEL_GROUP_THEMES[themeName] || PANEL_GROUP_THEMES.slate;
  return `--group-accent:${theme.accent};--group-accent-soft:${theme.soft};--group-title:${theme.title};`;
}

function applyGroupThemes(groups = [], themeNames = []) {
  return groups.map((group, index) => ({
    ...group,
    groupStyle: group.groupStyle || buildPanelGroupStyle(themeNames[index] || 'slate')
  }));
}

function joinTextParts(parts = [], separator = ' | ', fallback = '无') {
  const filtered = parts
    .map(part => String(part || '').trim())
    .filter(Boolean);
  return filtered.length ? filtered.join(separator) : fallback;
}

function getRarityCardTone(rarity) {
  if (rarity === EASTER_EGG_RARITY) return 'mystery';
  return ({
    common: 'common',
    uncommon: 'uncommon',
    rare: 'rare',
    epic: 'epic',
    legendary: 'legendary'
  })[rarity] || 'neutral';
}

function getFishCardTone(fish, locked = false) {
  if (locked) return 'locked';
  return getRarityCardTone(fish?.rarity);
}

function annotateFishLock(userData, fish) {
  if (!fish || typeof fish !== 'object') return fish;
  return { ...fish, locked: isFishLocked(userData, fish) };
}

function getSortedTankEntries(userData) {
  return getSortedTankWithIndex(userData?.fishTank || []).map((item, displayIndex) => ({
    ...item,
    displayIndex,
    locked: isFishLocked(userData, item.fish)
  }));
}

function resolveFishNameSelection(entries, fishName, duplicateIndex = 0, options = {}) {
  const { rarity = null, allowAmbiguous = false } = options;
  const normalizedName = String(fishName || '').trim();
  if (!normalizedName) return { error: '请输入鱼名。' };
  const matches = entries.filter(item =>
    item?.fish?.name === normalizedName &&
    (!rarity || item?.fish?.rarity === rarity)
  );
  if (!matches.length) {
    return { error: rarity ? `没有找到名为 ${normalizedName} 的 ${rarity} 鱼。` : `没有找到名为 ${normalizedName} 的鱼。` };
  }
  if (!allowAmbiguous && matches.length > 1 && duplicateIndex === 0) {
    return { error: `${normalizedName} 有 ${matches.length} 条，请写成 ${normalizedName}2 这种形式指定第几条。` };
  }
  const picked = matches[duplicateIndex];
  if (!picked) {
    return { error: `${normalizedName} 只有 ${matches.length} 条，无法选择第 ${duplicateIndex + 1} 条。` };
  }
  return { item: picked, matches };
}

function renderGridBadge(badgeText, overlayText = '') {
  const badge = escapePanelHtml(badgeText);
  const overlay = String(overlayText || '').trim();
  return (
    `<div class="help-grid-item-badge-stack">` +
    `<div class="help-grid-item-badge">${badge}</div>` +
    (overlay ? `<div class="help-grid-item-badge-overlay">${escapePanelHtml(overlay)}</div>` : '') +
    `</div>`
  );
}

function buildHelpGridSections(groups = []) {
  return groups.map(group => {
    const htmlParts = ['<div class="help-grid">'];
    const items = group.list || [];
    let visualIndex = 0;

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const title = escapePanelHtml(item.title || '');
      const desc = escapePanelHtml(item.desc || '');
      const badge = String(++visualIndex).padStart(2, '0');

      const renderItem = (currentItem, currentBadge) => {
        const currentTitle = escapePanelHtml(currentItem.title || '');
        const currentDesc = escapePanelHtml(currentItem.desc || '');
        const toneClass = currentItem.tone ? ` help-grid-item-${currentItem.tone}` : '';
        return (
          `<div class="help-grid-item${toneClass}">` +
          renderGridBadge(currentBadge, currentItem.badgeOverlay) +
          `<div class="help-grid-item-title">${currentTitle}</div>` +
          `<div class="help-grid-item-desc">${currentDesc}</div>` +
          '</div>'
        );
      };

      if (item.fullWidth) {
        htmlParts.push('<div class="help-grid-row">');
        htmlParts.push(`<div class="help-grid-item help-grid-item-note">` +
          renderGridBadge(badge, item.badgeOverlay) +
          `<div class="help-grid-item-title">${title}</div>` +
          `<div class="help-grid-item-desc">${desc}</div>` +
          '</div>');
        htmlParts.push('</div>');
        continue;
      }

      const nextItem = items[i + 1];
      const canPair = nextItem && !nextItem.fullWidth;
      htmlParts.push('<div class="help-grid-row">');
      htmlParts.push(renderItem(item, badge));
      if (canPair) {
        const nextBadge = String(++visualIndex).padStart(2, '0');
        htmlParts.push(renderItem(nextItem, nextBadge));
        i += 1;
      } else {
        htmlParts.push('<div class="help-grid-item help-grid-item-empty" aria-hidden="true"></div>');
      }
      htmlParts.push('</div>');
    }

    htmlParts.push('</div>');
    const html = htmlParts.join('');

    return {
      type: 'help-grid',
      title: group.group,
      html,
      titleStyle: group.titleStyle || '',
      groupStyle: group.groupStyle || ''
    };
  });
}

function buildCardGridSections(groups = [], options = {}) {
  const badgePrefix = options.badgePrefix || '';
  const emptyPlaceholder = options.emptyPlaceholder || '';

  return groups.map(group => {
    const htmlParts = ['<div class="help-grid">'];
    const items = group.list || [];
    let visualIndex = 0;

    const renderItem = (item, badgeText) => {
      const title = escapePanelHtml(item.title || '');
      const desc = escapePanelHtml(item.desc || '');
      const progressCurrent = Math.max(0, Number(item.progress?.current || 0));
      const progressTarget = Math.max(0, Number(item.progress?.target || 0));
      const progressPercent = progressTarget > 0
        ? Math.max(0, Math.min(100, Number(item.progress?.percent ?? ((progressCurrent / progressTarget) * 100))))
        : 0;
      const progressLabel = escapePanelHtml(item.progress?.label || '');
      const progressHtml = item.progress && progressTarget > 0
        ? `<div class="achievement-progress${item.progress.completed ? ' complete' : ''}">` +
          `<div class="achievement-progress-label"><span>千尾进度</span><span>${progressLabel}</span></div>` +
          `<div class="achievement-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${progressTarget}" aria-valuenow="${Math.min(progressCurrent, progressTarget)}">` +
          `<span class="achievement-progress-fill" style="width:${progressPercent.toFixed(1)}%"></span>` +
          '</div></div>'
        : '';
      const meta = item.meta ? `<div class="help-grid-item-meta">${escapePanelHtml(item.meta)}</div>` : '';
      const toneClass = item.tone ? ` help-grid-item-${item.tone}` : '';
      return (
        `<div class="help-grid-item${toneClass}">` +
        renderGridBadge(badgeText, item.badgeOverlay) +
        `<div class="help-grid-item-title">${title}</div>` +
        `<div class="help-grid-item-desc">${desc}</div>` +
        progressHtml +
        meta +
        '</div>'
      );
    };

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const badge = item.badge || `${badgePrefix}${String(++visualIndex).padStart(2, '0')}`;

      if (item.fullWidth) {
        htmlParts.push('<div class="help-grid-row">');
        htmlParts.push(renderItem({ ...item, tone: item.tone || 'note' }, badge).replace('help-grid-item', 'help-grid-item help-grid-item-note'));
        htmlParts.push('</div>');
        continue;
      }

      const nextItem = items[i + 1];
      const canPair = nextItem && !nextItem.fullWidth;
      htmlParts.push('<div class="help-grid-row">');
      htmlParts.push(renderItem(item, badge));
      if (canPair) {
        const nextBadge = nextItem.badge || `${badgePrefix}${String(++visualIndex).padStart(2, '0')}`;
        htmlParts.push(renderItem(nextItem, nextBadge));
        i += 1;
      } else {
        htmlParts.push(`<div class="help-grid-item help-grid-item-empty" aria-hidden="true">${escapePanelHtml(emptyPlaceholder)}</div>`);
      }
      htmlParts.push('</div>');
    }

    htmlParts.push('</div>');

    return {
      type: 'help-grid',
      title: group.group,
      html: htmlParts.join(''),
      titleStyle: group.titleStyle || '',
      groupStyle: group.groupStyle || ''
    };
  });
}

function describeTrend(value, thresholds = [0.004, 0.012, 0.03, 0.06, 0.1]) {
  const numeric = Number(value || 0);
  const abs = Math.abs(numeric);
  const level =
    abs >= thresholds[4] ? '极大幅度'
      : abs >= thresholds[3] ? '大幅度'
        : abs >= thresholds[2] ? '较大幅度'
          : abs >= thresholds[1] ? '中幅度'
            : abs >= thresholds[0] ? '小幅度'
              : abs > 0 ? '微小幅度' : null;
  if (!level) return null;
  return { positive: numeric > 0, level };
}

function getRarityDeltaLevel(value, baseWeight = 0) {
  const numeric = Number(value || 0);
  const abs = Math.abs(numeric);
  if (abs < 0.0001) return 0;

  const base = Math.max(Math.abs(Number(baseWeight || 0)), 0.0001);
  const relative = abs / base;
  const absoluteLevel = abs >= 0.04 ? 3 : abs >= 0.02 ? 2 : abs >= 0.004 ? 1 : 0;
  const relativeLevel = relative >= 1 ? 3 : relative >= 0.2 ? 2 : relative >= 0.02 ? 1 : 0;
  return Math.max(absoluteLevel, relativeLevel);
}

function rarityBiasArrow(value, baseWeight = 0) {
  const level = getRarityDeltaLevel(value, baseWeight);
  if (!level) return '-';
  return (Number(value || 0) > 0 ? '↑' : '↓').repeat(level);
}

function getAdjustedRarityWeights(bias = {}) {
  const adjusted = {};
  for (const [rarity, weight] of Object.entries(rarityWeights)) {
    adjusted[rarity] = Math.max(0.0001, Number(weight || 0) + Number(bias?.[rarity] || 0));
  }
  const total = Object.values(adjusted).reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) return {};
  return Object.fromEntries(Object.entries(adjusted).map(([rarity, weight]) => [rarity, weight / total]));
}

function rarityProbabilityDelta(rarity, bias = {}) {
  const adjusted = getAdjustedRarityWeights(bias);
  return Number(adjusted?.[rarity] || 0) - Number(rarityWeights?.[rarity] || 0);
}

function describeMultiplierDirection(value, thresholds = [0.015, 0.04, 0.08]) {
  const numeric = Number(value || 1) - 1;
  return describeTrend(numeric, thresholds);
}

function getRarityBiasLabel(rarity) {
  return rarity === EASTER_EGG_RARITY ? '彩蛋鱼比例' : `${rarity}鱼比例`;
}

function getRarityBiasTone(value, baseWeight = 0) {
  if (!getRarityDeltaLevel(value, baseWeight)) return 'neutral';
  return Number(value || 0) > 0 ? 'positive' : 'negative';
}

function hasRarityBiasValue(bias = {}) {
  return RARITY_ORDER.some(rarity => Number(bias?.[rarity] || 0) !== 0);
}

function buildRarityBiasEntries(bias = {}) {
  if (!hasRarityBiasValue(bias)) return [];
  return RARITY_ORDER.map(rarity => {
    const value = rarityProbabilityDelta(rarity, bias);
    const baseWeight = rarityWeights?.[rarity] || 0;
    const arrow = rarityBiasArrow(value, baseWeight);
    return {
      label: getRarityBiasLabel(rarity),
      arrow,
      tone: getRarityBiasTone(value, baseWeight),
      arrowTone: arrow === '-' ? 'flat' : value > 0 ? 'up' : 'down'
    };
  }).filter(entry => !(entry.label === getRarityBiasLabel(EASTER_EGG_RARITY) && entry.arrow === '-'));
}

function getRodWithTargetBias(rod, rodTarget = null) {
  if (!rodTarget || rod?.targetFishEffect?.type !== 'gold_humble') return rod;
  const targetBias = getGoldHumbleRarityBias(rod, rodTarget);
  const targetCatchRateBonus = getGoldHumbleCatchRateBonus(rod, rodTarget);
  if (!Object.keys(targetBias).length && targetCatchRateBonus === 0) return rod;
  return {
    ...rod,
    catchRateBonus: Number(rod.catchRateBonus || 0) + targetCatchRateBonus,
    rarityBias: mergeRarityBias(rod.rarityBias || {}, targetBias)
  };
}

function buildRodTraitEntries(rod, options = {}) {
  const effectiveRod = getRodWithTargetBias(rod, options.rodTarget);
  const entries = [];

  const catchRateTrend = describeTrend(effectiveRod?.catchRateBonus || 0, [0.003, 0.008, 0.018, 0.04, 0.07]);
  entries.push(catchRateTrend
    ? {
      text: `上鱼率${catchRateTrend.level}${catchRateTrend.positive ? '上升' : '下降'}`,
      tone: catchRateTrend.positive ? 'positive' : 'negative'
    }
    : { text: '上鱼率基本不变', tone: 'neutral' });

  const failProtectionTrend = describeTrend(effectiveRod?.failProtection || 0, [0.03, 0.08, 0.15, 0.25, 0.35]);
  if (failProtectionTrend) {
    entries.push({
      text: `护钩率${failProtectionTrend.level}${failProtectionTrend.positive ? '上升' : '下降'}`,
      tone: failProtectionTrend.positive ? 'positive' : 'negative'
    });
  }

  const waitTrend = describeMultiplierDirection(effectiveRod?.waitMultiplier || 1, [0.03, 0.08, 0.16, 0.26, 0.38]);
  if (waitTrend) {
    entries.push({
      text: `等口时间${waitTrend.level}${waitTrend.positive ? '变长' : '缩短'}`,
      tone: waitTrend.positive ? 'negative' : 'positive'
    });
  }

  const rarityBiasEntries = buildRarityBiasEntries(effectiveRod?.rarityBias || {});
  if (rarityBiasEntries.length) {
    entries.push({
      text: rarityBiasEntries.map(entry => `${entry.label}${entry.arrow}`).join(' '),
      tone: 'mixed',
      parts: rarityBiasEntries
    });
  }

  const sizeTrend = describeMultiplierDirection(effectiveRod?.sizeMultiplier || 1, [0.008, 0.02, 0.05, 0.09, 0.14]);
  if (sizeTrend) {
    entries.push({
      text: `尺寸表现${sizeTrend.level}${sizeTrend.positive ? '上升' : '下降'}`,
      tone: sizeTrend.positive ? 'positive' : 'negative'
    });
  }

  const weightTrend = describeMultiplierDirection(effectiveRod?.weightMultiplier || 1, [0.01, 0.03, 0.07, 0.12, 0.18]);
  if (weightTrend) {
    entries.push({
      text: `重量表现${weightTrend.level}${weightTrend.positive ? '上升' : '下降'}`,
      tone: weightTrend.positive ? 'positive' : 'negative'
    });
  }

  if (Number(effectiveRod?.minSizeRatio || 0) > 0 || Number(effectiveRod?.minWeightRatio || 0) > 0) {
    entries.push({ text: '巨物下限更稳，不容易出太小的个体', tone: 'positive' });
  }
  if (Number(effectiveRod?.baitPreserveChance || 0) > 0) {
    const preserveTrend = describeTrend(effectiveRod.baitPreserveChance, [0.03, 0.08, 0.15, 0.24, 0.34]);
    entries.push({
      text: `保饵能力${preserveTrend?.level || '微小幅度'}上升`,
      tone: 'positive'
    });
  }
  if (Number(effectiveRod?.catchCoinBonus || 0) > 0) entries.push({ text: '每次成功上鱼会顺带多捞一点鱼蛋', tone: 'positive' });
  if (Number(effectiveRod?.signalBonusCoins || 0) > 0) entries.push({ text: '命中鱼讯时收成会更亮眼', tone: 'positive' });
  if (Number(effectiveRod?.deepSeaEventDamageReduction || 0) > 0) {
    entries.push({ text: '装备时追踪深海事件可减轻事件伤害', tone: 'positive' });
  }
  if (effectiveRod?.deepSeaLastBreathCatch) {
    entries.push({ text: '每天一次，临界逃鱼时可保住鱼获，但生命归零并结束当日深潜', tone: 'mixed' });
  }
  if (rod?.sourceLegendary) {
    entries.push({ text: '深海专属：消耗生命，获得额外深海鱼蛋', tone: 'mixed' });
    if (Number(rod.deepSeaHealthCostReduction || 0) > 0) entries.push({ text: '深海航程压力有所缓和', tone: 'positive' });
    if (Number(rod.deepSeaHealthCostBonus || 0) > 0) entries.push({ text: '深海生命消耗提高，额外深海鱼蛋增加', tone: 'negative' });
    if (Number(rod.deepSeaHealthRecovery || 0) > 0) entries.push({ text: '深海成功起鱼后恢复生命', tone: 'positive' });
  }
  if (Number(effectiveRod?.permanentDailyCasts || 0) > 0) entries.push({ text: '装备后每日可抛竿次数会增加', tone: 'positive' });
  if (Number(effectiveRod?.ownedPermanentDailyCasts || 0) > 0) entries.push({ text: '只要拥有这根竿，每日可抛竿次数就会增加', tone: 'positive' });
  if (effectiveRod?.seasonalSurvey) entries.push({ text: '当前赛季未收集鱼会在同稀有度中被优先观测，命中时记录体型更佳', tone: 'positive' });
  if (rod?.targetFishEffect) entries.push({ text: '可指定单条目标鱼，也可指定整个稀有度', tone: 'positive' });
  if (rod?.targetFishEffect?.rewardCoinsByRarity) {
    const profile = options.rodTarget
      ? getGoldHumbleTargetProfile(rod.targetFishEffect, options.rodTarget.rarity, options.rodTarget)
      : null;
    entries.push({
      text: profile
        ? `当前目标命中奖励 +${profile.rewardCoins}鱼蛋`
        : '成功钓到指定目标时会获得额外鱼蛋奖励，整稀有度目标奖励较低',
      tone: 'positive'
    });
  }
  if (rod?.suppressExtraCoinBonuses) entries.push({ text: '目标检索生效时，其它额外鱼蛋收益会被压下去', tone: 'negative' });
  if (getExternalFishingModifierMultiplier(rod) < 1) entries.push({ text: '鱼饵、彩蛋、渔港等外部钓鱼加成只生效一半', tone: 'negative' });

  return entries;
}

function buildRodTraitLines(rod, options = {}) {
  return buildRodTraitEntries(rod, options).map(entry => entry.text);
}

function buildRodTraitHtml(rod, options = {}) {
  const entries = buildRodTraitEntries(rod, options);
  if (!entries.length) return '';

  const html = entries.map(entry => {
    if (entry.parts?.length) {
      const partsHtml = entry.parts.map(part => (
        `<span class="rod-trait-segment rod-trait-${part.tone}">` +
        `<span class="rod-trait-label rod-trait-${part.tone}">${escapePanelHtml(part.label)}</span>` +
        `<span class="rod-trait-arrow rod-trait-${part.tone} rod-trait-${part.arrowTone}">${escapePanelHtml(part.arrow)}</span>` +
        '</span>'
      )).join('');
      return `<div class="rod-trait-line rod-trait-mixed">${partsHtml}</div>`;
    }
    return `<div class="rod-trait-line rod-trait-${entry.tone}">${escapePanelHtml(entry.text)}</div>`;
  }).join('');

  return `<div class="rod-trait-list">${html}</div>`;
}

function buildBaitTraitEntries(bait) {
  const entries = [];

  if (Array.isArray(bait?.randomEffects) && bait.randomEffects.length) {
    const effectNames = bait.randomEffects.map(effect => effect?.name).filter(Boolean).join(' / ');
    entries.push({ text: `每次使用会随机获得一种节令小效果：${effectNames || '效果待定'}`, tone: 'positive' });
    for (const effect of bait.randomEffects) {
      if (!effect?.name && !effect?.desc) continue;
      entries.push({
        text: `${effect.name || '节令小效果'}：${effect.desc || '本次抛竿会获得一项临时加成。'}`,
        tone: 'note'
      });
    }
  }
  if (bait?.activityEvent?.id === 'duanwu_quyuan' && isDuanwuEventActive()) {
    entries.push({ text: '端午活动中，空钩时有小概率触发屈原奇遇', tone: 'positive' });
  }

  const catchRateTrend = describeTrend(bait?.catchRateBonus || 0, [0.008, 0.025, 0.055, 0.11, 0.18]);
  entries.push(catchRateTrend
    ? {
      text: `上鱼率${catchRateTrend.level}${catchRateTrend.positive ? '上升' : '下降'}`,
      tone: catchRateTrend.positive ? 'positive' : 'negative'
    }
    : { text: '上鱼率基本不变', tone: 'neutral' });

  const rarityBiasEntries = buildRarityBiasEntries(bait?.rarityBias || {});
  if (rarityBiasEntries.length) {
    entries.push({
      text: rarityBiasEntries.map(entry => `${entry.label}${entry.arrow}`).join(' '),
      tone: 'mixed',
      parts: rarityBiasEntries
    });
  }

  const sizeTrend = describeMultiplierDirection(bait?.sizeMultiplier || 1, [0.01, 0.03, 0.06, 0.11, 0.16]);
  if (sizeTrend) {
    entries.push({
      text: `尺寸表现${sizeTrend.level}${sizeTrend.positive ? '上升' : '下降'}`,
      tone: sizeTrend.positive ? 'positive' : 'negative'
    });
  }

  const weightTrend = describeMultiplierDirection(bait?.weightMultiplier || 1, [0.012, 0.035, 0.075, 0.13, 0.2]);
  if (weightTrend) {
    entries.push({
      text: `重量表现${weightTrend.level}${weightTrend.positive ? '上升' : '下降'}`,
      tone: weightTrend.positive ? 'positive' : 'negative'
    });
  }

  if (Number(bait?.minSizeRatio || 0) > 0 || Number(bait?.minWeightRatio || 0) > 0) {
    entries.push({ text: '巨物下限更稳，不容易摸到太瘦小的个体', tone: 'positive' });
  }
  if (Number(bait?.baitPreserveChance || 0) > 0) {
    const preserveTrend = describeTrend(bait.baitPreserveChance, [0.03, 0.07, 0.13, 0.21, 0.3]);
    entries.push({
      text: `保饵能力${preserveTrend?.level || '微小幅度'}上升`,
      tone: 'positive'
    });
  }

  return entries;
}

function buildBaitTraitLines(bait) {
  return buildBaitTraitEntries(bait).map(entry => entry.text);
}

function buildBaitTraitHtml(bait) {
  const entries = buildBaitTraitEntries(bait);
  if (!entries.length) return '';

  const html = entries.map(entry => {
    if (entry.parts?.length) {
      const partsHtml = entry.parts.map(part => (
        `<span class="rod-trait-segment rod-trait-${part.tone}">` +
        `<span class="rod-trait-label rod-trait-${part.tone}">${escapePanelHtml(part.label)}</span>` +
        `<span class="rod-trait-arrow rod-trait-${part.tone} rod-trait-${part.arrowTone}">${escapePanelHtml(part.arrow)}</span>` +
        '</span>'
      )).join('');
      return `<div class="rod-trait-line rod-trait-mixed">${partsHtml}</div>`;
    }
    return `<div class="rod-trait-line rod-trait-${entry.tone}">${escapePanelHtml(entry.text)}</div>`;
  }).join('');

  return `<div class="rod-trait-list">${html}</div>`;
}

function buildEquipCardItem({ badge, title, desc, meta, tone = 'neutral' }) {
  return { badge, title, desc, meta, tone };
}

function createFishFromTemplate(template, rarity) {
  return {
    name: template.name,
    rarity,
    length: getRandomBodyValue(template.size.min, template.size.max, 1),
    weight: getRandomBodyValue(template.weight.min, template.weight.max, 2)
  };
}

function createFishByName(fishTypesMap, fishName, rarity = null) {
  const normalizedName = String(fishName || '').trim();
  if (!normalizedName) return null;
  for (const [entryRarity, pool] of Object.entries(fishTypesMap || {})) {
    if (rarity && entryRarity !== rarity) continue;
    const template = (pool || []).find(item => item.name === normalizedName);
    if (template) return createFishFromTemplate(template, entryRarity);
  }
  return null;
}

function normalizeRarityKeyword(keyword = '') {
  const text = String(keyword || '').trim().toLowerCase();
  const normalizedText = text.replace(/(?:鱼|稀有度|品质|级)$/u, '');
  const aliases = {
    c: 'common',
    common: 'common',
    普通: 'common',
    u: 'uncommon',
    uncommon: 'uncommon',
    罕见: 'uncommon',
    r: 'rare',
    rare: 'rare',
    稀有: 'rare',
    e: 'epic',
    epic: 'epic',
    史诗: 'epic',
    l: 'legendary',
    legendary: 'legendary',
    传说: 'legendary',
    '?': EASTER_EGG_RARITY,
    '？': EASTER_EGG_RARITY,
    彩蛋: EASTER_EGG_RARITY
  };
  return aliases[text] || aliases[normalizedText] || null;
}

function getCompensateFishUsage() {
  return '格式示例：#补鱼 @某人 rare 鳗鱼 80 3.5、#补鱼 rare 鳗鱼 @某人、#补鱼 @某人 鳗鱼；长度和重量可省略。';
}

function escapeRegExp(text = '') {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeCommandText(text = '') {
  return String(text || '').trim().replace(/\s+/g, ' ');
}

function parsePositiveQuantity(value, fallback = 1) {
  const quantity = Number(value || fallback);
  if (!Number.isInteger(quantity) || quantity < 1) return null;
  return quantity;
}

function stripTrailingCustomBaitQuantity(text = '') {
  const normalized = normalizeCommandText(text);
  const patterns = [
    /^(.*?)\s*[*xX×]\s*(\d{1,3})(?:包|份|个|组)?$/,
    /^(.*?)\s+(\d{1,3})(?:包|份|个|组)$/,
    /^(.*?)\s+(?:包|份|个|组)(\d{1,3})$/
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (!match) continue;
    const sourceText = normalizeCommandText(match[1]);
    const quantity = parsePositiveQuantity(match[2]);
    if (sourceText && quantity) return { sourceText, quantity };
  }
  return { sourceText: normalized, quantity: 1 };
}

function parseCustomBaitPurchaseKeyword(keyword = '') {
  const text = normalizeCommandText(keyword);
  if (!text) return null;
  const pattern = CUSTOM_BAIT_PURCHASE_PATTERN;
  const prefixPattern = new RegExp(`^(\\d{1,3})\\s*(?:包|份|个|组)?\\s*(?:[*xX×]\\s*)?${pattern}\\s*(.+)$`);
  const compactPrefixPattern = new RegExp(`^(\\d{1,3})\\s*[*xX×]\\s*${pattern}\\s*(.+)$`);
  const suffixPatterns = [
    new RegExp(`^${pattern}\\s*[*xX×]\\s*(\\d{1,3})\\s*(?:包|份|个|组)?\\s*(.+)$`),
    new RegExp(`^${pattern}\\s*(\\d{1,3})\\s*(?:包|份|个|组)\\s*(.+)$`)
  ];
  const normalPattern = new RegExp(`^${pattern}\\s*(.+)$`);
  const matches = [
    text.match(prefixPattern),
    text.match(compactPrefixPattern),
    ...suffixPatterns.map(pattern => text.match(pattern))
  ];

  for (const match of matches) {
    if (!match) continue;
    const quantity = parsePositiveQuantity(match[1]);
    const sourceText = normalizeCommandText(match[2]);
    if (!quantity || !sourceText) return null;
    return { sourceText, quantity };
  }

  const normalMatch = text.match(normalPattern);
  if (!normalMatch) return null;
  const trailing = stripTrailingCustomBaitQuantity(normalMatch[1]);
  if (!trailing.sourceText || !trailing.quantity) return null;
  return trailing;
}

function isAllDetailsKeyword(keyword = '') {
  return ALL_DETAILS_KEYWORD_REG.test(String(keyword || '').trim());
}

function buildTraitSummary(lines = [], fallback = '暂无明显词条') {
  return lines.filter(Boolean).slice(0, 3).join('；') || fallback;
}

function normalizeFishTemplateName(name = '') {
  const text = String(name || '').trim();
  if (!text) return '';
  return legacyFishAliases?.[text] || text;
}

function findFishTemplatesByName(name = '', fishTypesMap = fishTypes) {
  const normalized = normalizeFishTemplateName(name);
  if (!normalized) return [];
  return Object.entries(fishTypesMap || {})
    .map(([rarity, list]) => ({
      rarity,
      template: Array.isArray(list)
        ? list.find(item => item?.name === normalized) || null
        : null
    }))
    .filter(item => item.template);
}

function rollXianyuRecycleReward() {
  return Math.random() < 0.01
    ? 200
    : Math.floor(Math.random() * 16) + 5;
}

function rollXianyuLostItemRecycleReward() {
  return Math.floor(Math.random() * 11) + 20;
}

function fillMessageTemplate(template = '', data = {}) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, key) => String(data?.[key] ?? ''));
}

function applyFishBodyBuffs(fish, modifiers = {}, mapContext = null) {
  if (!fish || typeof fish !== 'object') return fish;
  const fishPool = (mapContext?.fishTypes || fishTypes)[fish.rarity] || [];
  const template = fishPool.find(item => item.name === fish.name);
  if (!template) return fish;

  const sizeMultiplier = Math.max(0.5, Math.min(2, Number(modifiers.sizeMultiplier || 1)));
  const weightMultiplier = Math.max(0.5, Math.min(2.5, Number(modifiers.weightMultiplier || 1)));
  const minSizeRatio = Math.max(0, Math.min(0.95, Number(modifiers.minSizeRatio || 0)));
  const minWeightRatio = Math.max(0, Math.min(0.95, Number(modifiers.minWeightRatio || 0)));
  const minLength = template.size.min + (template.size.max - template.size.min) * minSizeRatio;
  const minWeight = template.weight.min + (template.weight.max - template.weight.min) * minWeightRatio;

  fish.length = clampFishBodyValue(Math.max(fish.length * sizeMultiplier, minLength), template.size.min, template.size.max, 1);
  fish.weight = clampFishBodyValue(Math.max(fish.weight * weightMultiplier, minWeight), template.weight.min, template.weight.max, 2);
  return fish;
}

function mergeFishBodyModifiers(...items) {
  return items.reduce((merged, item) => ({
    sizeMultiplier: merged.sizeMultiplier * Math.max(0.5, Math.min(2, Number(item?.sizeMultiplier || 1))),
    weightMultiplier: merged.weightMultiplier * Math.max(0.5, Math.min(2.5, Number(item?.weightMultiplier || 1))),
    minSizeRatio: Math.max(merged.minSizeRatio, Number(item?.minSizeRatio || 0)),
    minWeightRatio: Math.max(merged.minWeightRatio, Number(item?.minWeightRatio || 0))
  }), {
    sizeMultiplier: 1,
    weightMultiplier: 1,
    minSizeRatio: 0,
    minWeightRatio: 0
  });
}

function amplifyBaitModifiers(bait = {}, amplifier = 0) {
  const ratio = Math.max(0, Number(amplifier || 0));
  if (ratio <= 0) return bait;

  const scaledBias = Object.fromEntries(
    Object.entries(bait.rarityBias || {}).map(([rarity, value]) => [rarity, Number(value || 0) * (1 + ratio)])
  );

  const scaleDelta = (value, fallback = 1) => {
    const numeric = Number(value ?? fallback);
    return fallback + (numeric - fallback) * (1 + ratio);
  };

  const scaleDirect = (value, fallback = 0) => Number(value ?? fallback) * (1 + ratio);

  return {
    ...bait,
    catchRateBonus: Number(bait.catchRateBonus || 0) * (1 + ratio),
    rarityBias: scaledBias,
    sizeMultiplier: scaleDelta(bait.sizeMultiplier, 1),
    weightMultiplier: scaleDelta(bait.weightMultiplier, 1),
    minSizeRatio: scaleDirect(bait.minSizeRatio, 0),
    minWeightRatio: scaleDirect(bait.minWeightRatio, 0)
  };
}

export class fishing extends plugin {
  constructor() {
    super({
      name: '钓鱼',
      dsc: '独立钓鱼小游戏插件',
      event: 'message',
      priority: 5000,
      rule: FISH_COMMAND_RULES
    });

    this.fishTypes = fishTypes;
    this.trashItems = trashItems;
    this.randomEvents = randomEvents;
    this.lostItemEvents = lostItemEvents;
    this.config = loadConfig();
    ensureGeneratedDir();
    ensureResourceDirs();
    this.timeRuntime = getTimeRuntimeInfo();
    this.ensureWorldState();
    this.task = {
      name: 'fish-daily-reset',
      cron: '0 * * * * *',
      fnc: this.clearTodayData.bind(this),
      log: false
    };

    globalThis.__fishPluginLoadLogged ??= false;
    if (!globalThis.__fishPluginLoadLogged) {
      globalThis.logger?.mark?.('[Fish-plugin] 鱼竿已架好，鱼塘开门营业啦~');
      globalThis.__fishPluginLoadLogged = true;
    }

  }

  accept(e) {
    if (!this.isFishCommand(e?.msg)) return false;
    if (e?.isMaster && /^#解封竿$/.test(String(e?.msg || '').trim())) return false;
    if (!this.isGroupSealed(e?.group_id)) return false;
    return 'return';
  }

  ensureWorldState() {
    let world = loadWorldState();
    if (this.ensureDailyResetIfNeeded()) {
      world = loadWorldState();
    }
    if (!world.lastDailyResetDate) {
      world.lastDailyResetDate = getFishingDayKey(this.config);
    }
    ensureDailySignal(world, this.fishTypes, getFishingDayKey(this.config));
    if (!world.mapSignals || typeof world.mapSignals !== 'object' || Array.isArray(world.mapSignals)) {
      world.mapSignals = {};
    }
    normalizeHarborStates(world);
    const hasPendingHarborDonations = world.pendingHarborDonations &&
      typeof world.pendingHarborDonations === 'object' &&
      Object.keys(world.pendingHarborDonations).length > 0;
    const recoveryData = hasPendingHarborDonations ? loadFishData() : null;
    const transactionRecovery = hasPendingHarborDonations
      ? recoverPendingHarborDonations(world, recoveryData, { deferReceiptClear: true })
      : { applied: 0, cancelled: 0 };
    if (transactionRecovery.applied > 0 || transactionRecovery.cancelled > 0) {
      globalThis.logger?.warn?.(
        `[Fish-plugin] 已恢复渔港未完成结算：完成 ${transactionRecovery.applied} 笔，取消 ${transactionRecovery.cancelled} 笔`
      );
    }
    saveWorldState(world);
    // Persist the world-side donation first. If that write fails, the receipt
    // remains with the player's saved resource change so recovery can safely
    // retry without losing a valid donation.
    let receiptsCleared = false;
    for (const receipt of transactionRecovery.receiptClears || []) {
      const userData = recoveryData?.[receipt.userId];
      if (clearHarborDonationResourceSaved(userData, receipt.transactionId)) receiptsCleared = true;
    }
    if (receiptsCleared || transactionRecovery.fishDataChanged) saveFishData(recoveryData);
    return world;
  }

  loadData() {
    // Also finish any cross-file harbor transaction before exposing player data
    // to another command. This keeps a saved debit or donated fish from waiting
    // for a later fishing cast to be reconciled.
    this.ensureWorldState();
    const data = loadFishData();
    let changed = normalizeAllUsers(data);
    const fishingDay = getFishingDayKey(this.config);
    for (const userData of Object.values(data)) {
      if (ensureTodayCastHistorySeed(userData, fishingDay, {
        dateKeyResolver: date => getFishingDayKey(this.config, date)
      })) changed = true;
    }
    if (changed) saveFishData(data);
    return data;
  }

  resetDailyState(targetDate = getFishingDayKey(this.config)) {
    const data = loadFishData();
    for (const userId in data) {
      const userData = data[userId];
      normalizeUserData(userData);
      let settlementCoins = 0;
      finishExpedition(userData, '日切自动返航');
      for (const fish of userData.today?.fish || []) {
        if (!canSellFish(fish)) continue;
        const alreadyInTank = userData.fishTank.some(item => isSameFish(item, fish));
        if (alreadyInTank) continue;
        settlementCoins += getFishSellValue(fish);
      }
      if (settlementCoins > 0) userData.coins += settlementCoins;
      applyPendingEasterEggSwitch(userData);
      pruneExpiredDeepSeaRescueFish(userData, targetDate);
      ensureMapState(userData).pendingEvent = null;
      userData.mapState.abyss.nextCastBonusUntil = 0;
      delete userData.mapState.abyss.tracked;
      userData.today = { count: 0, catches: 0, fish: [] };
      userData.todayExtraUsed = 0;
      userData.todayTicketsBought = 0;
      userData.healthDate = '';
    }
    saveFishData(data);

    const baitData = loadBaitData();
    for (const userId in baitData) {
      baitData[userId].todayUsed = false;
      baitData[userId].remainingCasts = 0;
      baitData[userId].bonusRate = 0;
    }
    saveBaitData(baitData);

    const world = loadWorldState();
    world.lastDailyResetDate = targetDate;
    world.todaySignal = null;
    if (world.mapSignals && typeof world.mapSignals === 'object') {
      for (const mapId of Object.keys(world.mapSignals)) world.mapSignals[mapId] = null;
    }
    ensureDailySignal(world, this.fishTypes, targetDate);
    saveWorldState(world);
  }

  ensureDailyResetIfNeeded() {
    const today = getFishingDayKey(this.config);
    const world = loadWorldState();
    const lastReset = String(world.lastDailyResetDate || '').trim();
    if (lastReset === today) return false;
    this.resetDailyState(today);
    return true;
  }

  getOrCreateUser(data, userId) {
    if (!data[userId]) data[userId] = createDefaultUserData();
    normalizeUserData(data[userId]);
    unlockSeasonFloats(data[userId], getFishingDayKey(this.config), this.fishTypes);
    return data[userId];
  }

  hasManagePermission(e) {
    return Boolean(e.isMaster || e.member?.is_admin || e.member?.is_owner || e.sender?.role === 'admin' || e.sender?.role === 'owner');
  }

  async acquireFishingLock(userId, userDisplay) {
    if (activeFishingUsers.has(userId)) {
      if (!activeFishingBusyNotified.has(userId)) {
        activeFishingBusyNotified.add(userId);
        await this.reply(`${userDisplay}\n${FISHING_BUSY_MESSAGE}`);
      }
      return false;
    }
    activeFishingUsers.add(userId);
    activeFishingBusyNotified.delete(userId);
    return true;
  }

  releaseFishingLock(userId) {
    activeFishingUsers.delete(userId);
    activeFishingBusyNotified.delete(userId);
  }

  async getGitTrackedFiles(repoDir) {
    const ret = await Bot.exec(['git', '-C', repoDir, 'ls-files'], { quiet: true });
    if (ret.error) throw ret.error;
    return ret.stdout
      .split(/\r?\n/)
      .map(item => item.trim())
      .filter(Boolean);
  }

  async getGitHead(repoDir, short = true) {
    const args = ['git', '-C', repoDir, 'rev-parse'];
    if (short) args.push('--short');
    args.push('HEAD');
    const ret = await Bot.exec(args, { quiet: true });
    if (ret.error) return '';
    return ret.stdout.trim();
  }

  async gitExec(args, options = {}) {
    return Bot.exec(['git', '-C', __dirname, ...args], options);
  }

  normalizeUpdateProxyInput(input = '') {
    const text = String(input || '').trim();
    if (!text) return '';
    if (/^(关闭|关|off|disable|disabled|none|null|clear|reset)$/i.test(text)) return '';
    if (!/^https?:\/\//i.test(text)) return null;
    return text.replace(/\s+/g, '').replace(/\/+$/, '/');
  }

  getFishUpdateProxy() {
    const proxy = this.config?.[FISH_PLUGIN_UPDATE_PROXY_CONFIG_KEY];
    return typeof proxy === 'string' ? proxy.trim() : '';
  }

  getFishUpdateRepoUrl(repoUrl = FISH_PLUGIN_REPO) {
    const proxy = this.getFishUpdateProxy();
    if (!proxy) return repoUrl;
    if (proxy.includes('{url}')) return proxy.replaceAll('{url}', repoUrl);
    if (proxy.includes('{repo}')) return proxy.replaceAll('{repo}', repoUrl);
    if (/github\.com[/:].*Fish-Plugin(?:\.git)?/i.test(proxy)) return proxy.replace(/\/+$/, '');
    return `${proxy.replace(/\/+$/, '')}/${repoUrl}`;
  }

  getFishUpdateProxyText() {
    const proxy = this.getFishUpdateProxy();
    return proxy ? `当前更新代理：${proxy}` : '当前更新代理：未启用，使用 GitHub 直连。';
  }

  async getCurrentBranch(repoDir = __dirname) {
    const ret = await Bot.exec(['git', '-C', repoDir, 'branch', '--show-current'], { quiet: true });
    if (ret.error) return '';
    return ret.stdout.trim();
  }

  async getRemoteNameForBranch(repoDir = __dirname, branch = '') {
    if (!branch) return '';
    const ret = await Bot.exec(['git', '-C', repoDir, 'config', `branch.${branch}.remote`], { quiet: true });
    if (ret.error) return '';
    return ret.stdout.trim();
  }

  async getRemoteTrackingRef(repoDir = __dirname) {
    const branch = await this.getCurrentBranch(repoDir);
    const remote = await this.getRemoteNameForBranch(repoDir, branch);
    if (!branch || !remote) return '';
    return `${remote}/${branch}`;
  }

  async getDefaultRemoteName(repoDir = __dirname) {
    const branch = await this.getCurrentBranch(repoDir);
    const trackingRemote = await this.getRemoteNameForBranch(repoDir, branch);
    if (trackingRemote) return trackingRemote;
    const ret = await Bot.exec(['git', '-C', repoDir, 'remote'], { quiet: true });
    if (ret.error) return 'origin';
    return ret.stdout.split(/\r?\n/).map(item => item.trim()).filter(Boolean)[0] || 'origin';
  }

  async fetchRemote(repoDir = __dirname) {
    const remote = await this.getDefaultRemoteName(repoDir);
    const repoUrl = this.getFishUpdateRepoUrl();
    return Bot.exec(['git', '-C', repoDir, '-c', `remote.${remote}.url=${repoUrl}`, 'fetch', remote, '--prune'], { quiet: true });
  }

  async getRemoteHead(repoDir = __dirname, short = true) {
    const trackingRef = await this.getRemoteTrackingRef(repoDir);
    if (!trackingRef) return '';
    const args = ['git', '-C', repoDir, 'rev-parse'];
    if (short) args.push('--short');
    args.push(trackingRef);
    const ret = await Bot.exec(args, { quiet: true });
    if (ret.error) return '';
    return ret.stdout.trim();
  }

  async getGitDirtyTrackedFiles(repoDir) {
    const ret = await Bot.exec(['git', '-C', repoDir, 'status', '--porcelain', '--untracked-files=no'], { quiet: true });
    if (ret.error) throw ret.error;
    return ret.stdout
      .split(/\r?\n/)
      .map(line => line.trimEnd())
      .filter(Boolean)
      .map(line => {
        const rawPath = line.slice(3).trim();
        const normalized = rawPath.includes(' -> ')
          ? rawPath.split(' -> ').pop().trim()
          : rawPath;
        return normalized.replace(/\\/g, '/');
      })
      .filter(Boolean);
  }

  shouldPreserveSelfUpdatePath(file) {
    const normalized = file.split(path.sep).join('/');
    return SELF_UPDATE_PRESERVE_PATHS.some(reg => reg.test(normalized));
  }

  backupUserData() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(__dirname, USER_BACKUP_DIR, timestamp);
    const copiedFiles = [];

    for (const file of USER_BACKUP_FILES) {
      const sourcePath = path.join(__dirname, file);
      if (!fs.existsSync(sourcePath)) continue;
      const targetPath = path.join(backupDir, file.replace(/^fishdata\//, ''));
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(sourcePath, targetPath);
      copiedFiles.push(file);
    }

    if (!copiedFiles.length) return '';

    fs.writeFileSync(path.join(backupDir, 'manifest.json'), JSON.stringify({
      createdAt: new Date().toISOString(),
      copiedFiles
    }, null, 2), 'utf8');

    return backupDir;
  }

  backupSelfUpdateFiles(files) {
    const normalizedFiles = [...new Set(files.map(file => file.replace(/\\/g, '/')).filter(Boolean))];
    if (!normalizedFiles.length) return '';

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(__dirname, SELF_UPDATE_BACKUP_DIR, timestamp);
    const copiedFiles = [];
    const missingFiles = [];

    for (const file of normalizedFiles) {
      const sourcePath = path.join(__dirname, file);
      if (!fs.existsSync(sourcePath)) {
        missingFiles.push(file);
        continue;
      }

      const targetPath = path.join(backupDir, file);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(sourcePath, targetPath);
      copiedFiles.push(file);
    }

    fs.mkdirSync(backupDir, { recursive: true });
    fs.writeFileSync(path.join(backupDir, 'manifest.json'), JSON.stringify({
      createdAt: new Date().toISOString(),
      repo: FISH_PLUGIN_REPO,
      copiedFiles,
      missingFiles
    }, null, 2), 'utf8');

    return backupDir;
  }

  removeGitTrackedFiles(targetDir, files) {
    for (const file of files) {
      if (this.shouldPreserveSelfUpdatePath(file)) continue;
      const targetPath = path.join(targetDir, file);
      if (fs.existsSync(targetPath)) {
        fs.rmSync(targetPath, { recursive: true, force: true });
      }
    }
  }

  copyGitTrackedFiles(sourceDir, targetDir, files) {
    for (const file of files) {
      if (this.shouldPreserveSelfUpdatePath(file)) continue;
      const sourcePath = path.join(sourceDir, file);
      const targetPath = path.join(targetDir, file);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(sourcePath, targetPath);
    }
  }

  async reinstallFishPluginFromGithub() {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fish-plugin-'));
    try {
      const repoUrl = this.getFishUpdateRepoUrl();
      const cloneRet = await Bot.exec(['git', 'clone', '--depth=1', repoUrl, tempDir]);
      if (cloneRet.error) return cloneRet;
      const trackedFiles = await this.getGitTrackedFiles(tempDir);
      const currentTrackedFiles = await this.getGitTrackedFiles(__dirname).catch(() => []);
      const dirtyFiles = await this.getGitDirtyTrackedFiles(__dirname).catch(() => []);
      const backupDir = this.backupSelfUpdateFiles(dirtyFiles);
      const userBackupDir = this.backupUserData();
      const staleFiles = currentTrackedFiles.filter(file => !trackedFiles.includes(file));
      const previousHead = await this.getGitHead(__dirname);
      const latestHead = await this.getGitHead(tempDir);

      this.removeGitTrackedFiles(__dirname, staleFiles);
      fs.rmSync(path.join(__dirname, '.git'), { recursive: true, force: true });
      fs.cpSync(path.join(tempDir, '.git'), path.join(__dirname, '.git'), { recursive: true, force: true });
      this.copyGitTrackedFiles(tempDir, __dirname, trackedFiles);
      const statusText = previousHead && latestHead && previousHead === latestHead
        ? `已校正本地文件，当前版本 ${latestHead}`
        : `已同步到最新版本 ${latestHead || ''}`.trim();
      const backupText = backupDir ? `\n已备份被覆盖的本地文件：${backupDir}` : '';
      const userBackupText = userBackupDir ? `\n已备份用户数据：${userBackupDir}` : '';
      return {
        stdout: `已从 ${repoUrl} 获取最新代码。\n${statusText}${backupText}${userBackupText}`,
        stderr: '',
        meta: {
          backupDir,
          userBackupDir,
          dirtyFiles,
          previousHead,
          latestHead
        }
      };
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }

  async updateFishPlugin(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能更新钓鱼插件。');
      return false;
    }

    if (fishPluginUpdating) {
      await this.reply('Fish-plugin 正在更新中，请稍后再试。');
      return false;
    }

    fishPluginUpdating = true;
    try {
      await this.reply('开始更新 Fish-plugin，请稍后。');

      const currentHead = await this.getGitHead(__dirname);
      const fetchRet = await this.fetchRemote(__dirname);
      if (fetchRet.error) {
        const fetchOutput = [fetchRet.stdout, fetchRet.stderr].filter(Boolean).join('\n').trim();
        await this.reply(`Fish-plugin 更新失败：\n${fetchRet.error.message}${fetchOutput ? `\n${fetchOutput}` : ''}`);
        return false;
      }

      const remoteHead = await this.getRemoteHead(__dirname);
      const dirtyFiles = await this.getGitDirtyTrackedFiles(__dirname).catch(() => []);
      const hasRemoteUpdate = Boolean(currentHead && remoteHead && currentHead !== remoteHead);

      if (!hasRemoteUpdate && dirtyFiles.length === 0) {
        await this.reply(`Fish-plugin 已是最新版。\n当前版本：${currentHead || remoteHead || '未知版本'}`);
        return true;
      }

      if (dirtyFiles.length === 0 && hasRemoteUpdate) {
        await this.reply(`检测到新版本 ${currentHead || '未知版本'} -> ${remoteHead}，正在尝试标准更新。`);
        const trackingRef = await this.getRemoteTrackingRef(__dirname);
        const pullRet = trackingRef
          ? await this.gitExec(['merge', '--ff-only', trackingRef])
          : { error: new Error('未找到当前分支的远端跟踪分支，无法标准更新。'), stdout: '', stderr: '' };
        const pullOutput = [pullRet.stdout, pullRet.stderr].filter(Boolean).join('\n').trim();
        if (!pullRet.error) {
          const userBackupDir = this.backupUserData();
          const userBackupText = userBackupDir ? `\n已备份用户数据：${userBackupDir}` : '';
          await this.reply(`Fish-plugin 更新完成。\n${pullOutput || `已更新到 ${remoteHead}`}${userBackupText}\n正在重启机器人以应用改动。`);
          const restartRet = await Bot.restart();
          if (restartRet?.error) {
            await this.reply(`重启失败：\n${Bot.String(restartRet)}`);
            return false;
          }
          return true;
        }
      }

      const dirtyTip = dirtyFiles.length
        ? `检测到 ${dirtyFiles.length} 个本地改动，改为安全更新模式。`
        : '标准更新未成功，改为安全更新模式。';
      await this.reply(`${dirtyTip}\n正在同步远端文件，并自动备份本地改动与用户数据。`);

      const reinstallRet = await this.reinstallFishPluginFromGithub();
      const output = [reinstallRet.stdout, reinstallRet.stderr].filter(Boolean).join('\n').trim();
      if (reinstallRet.error) {
        await this.reply(`Fish-plugin 更新失败：\n${reinstallRet.error.message}${output ? `\n${output}` : ''}`);
        return false;
      }

      await this.reply(`Fish-plugin 更新完成。\n${output}\n正在重启机器人以应用改动。`);
      const restartRet = await Bot.restart();
      if (restartRet?.error) {
        await this.reply(`重启失败：\n${Bot.String(restartRet)}`);
        return false;
      }
      return true;
    } finally {
      fishPluginUpdating = false;
    }
  }

  async setFishUpdateProxy(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能设置钓鱼更新代理。');
      return false;
    }

    const raw = String(e.msg || '').replace(/^#钓鱼更新代理\s*/u, '').trim();
    if (!raw) {
      await this.reply(
        `${this.getFishUpdateProxyText()}\n` +
        '设置示例：#钓鱼更新代理 https://gh-proxy.com/\n' +
        '也支持完整模板：#钓鱼更新代理 https://gh-proxy.com/{url}\n' +
        '关闭代理：#钓鱼更新代理关闭'
      );
      return true;
    }

    const normalized = this.normalizeUpdateProxyInput(raw);
    if (normalized === null) {
      await this.reply('代理地址格式不正确，请使用 http:// 或 https:// 开头，例如：#钓鱼更新代理 https://gh-proxy.com/');
      return false;
    }

    if (!normalized) {
      delete this.config[FISH_PLUGIN_UPDATE_PROXY_CONFIG_KEY];
      saveConfig(this.config);
      await this.reply('已关闭 Fish-plugin 更新代理，后续 #钓鱼更新 将使用 GitHub 直连。');
      return true;
    }

    this.config[FISH_PLUGIN_UPDATE_PROXY_CONFIG_KEY] = normalized;
    saveConfig(this.config);
    await this.reply(
      `已设置 Fish-plugin 更新代理：${normalized}\n` +
      `实际拉取地址示例：${this.getFishUpdateRepoUrl()}`
    );
    return true;
  }

  isFishCommand(msg = '') {
    const text = String(msg || '');
    return this.rule.some(item => {
      const reg = item.reg instanceof RegExp ? item.reg : new RegExp(item.reg);
      return reg.test(text);
    });
  }

  getSealedGroups() {
    const groups = this.config?.sealedGroups;
    return Array.isArray(groups) ? groups.map(String) : [];
  }

  isGroupSealed(groupId) {
    if (!groupId) return false;
    return this.getSealedGroups().includes(String(groupId));
  }

  getResetTargetUserId(e) {
    if (e.at) return String(e.at);
    const match = e.msg.match(/\b(\d{5,})\b/);
    return match ? match[1] : null;
  }

  parseCompensationCommand(msg) {
    const text = String(msg || '').replace(/^#鱼蛋补偿\s*/, '').trim();
    const match = text.match(/(?:^|\s|\*)\+?(\d+)\s*$/);
    if (!match) return null;
    return Number(match[1]);
  }

  isAllPlayerCompensation(msg = '') {
    return /全体|全部|所有玩家|全服/.test(String(msg || ''));
  }

  parseCompensateFishCommand(e) {
    let text = String(e?.msg || '').replace(/^#补鱼\s*/, '').trim();
    const targetUserId = getTargetUserId(e);
    if (!targetUserId) return { error: `请指定补鱼对象，${getCompensateFishUsage()}` };
    text = text.replace(/\[CQ:at,qq=\d+\]/g, '').replace(/@\d{5,}\b/g, '').trim();
    if (e?.at) {
      text = text
        .replace(new RegExp(`\\b${e.at}\\b`), '')
        .trim();
    } else {
      text = text.replace(/\b\d{5,}\b/, '').trim();
    }
    text = text.replace(/[，,;；|/]+/g, ' ').replace(/[：:＝=×xX*]+/g, ' ').replace(/\s+/g, ' ').trim();
    text = text
      .replace(/^(?:给|补给|补到|发给)\s*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) return { error: `请填写鱼名，${getCompensateFishUsage()}` };

    let tokens = text
      .split(/\s+/)
      .filter(Boolean)
      .filter(token => !COMPENSATE_COMMAND_FILLER_TOKENS.has(token));
    text = tokens.join(' ').trim();
    if (!text) return { error: `请填写鱼名，${getCompensateFishUsage()}` };

    const rarityTokenIndex = tokens.findIndex(token => normalizeRarityKeyword(token));
    let rarity = rarityTokenIndex >= 0 ? normalizeRarityKeyword(tokens[rarityTokenIndex]) : null;
    if (rarityTokenIndex >= 0) tokens.splice(rarityTokenIndex, 1);

    const numberIndexes = tokens
      .map((token, index) => ({ token, index }))
      .filter(item => /^\d+(?:\.\d+)?$/.test(item.token));
    if (numberIndexes.length === 1 || numberIndexes.length > 2) {
      return { error: `长度和重量需要同时填写。${getCompensateFishUsage()}` };
    }
    const sizeProvided = numberIndexes.length === 2;
    const length = sizeProvided ? Number(numberIndexes[0].token) : null;
    const weight = sizeProvided ? Number(numberIndexes[1].token) : null;
    if (sizeProvided && (!Number.isFinite(length) || !Number.isFinite(weight) || length < 0 || weight < 0)) {
      return { error: '长度和重量需要是非负数字。' };
    }

    const fishName = normalizeFishTemplateName(
      tokens
        .filter(token => !/^\d+(?:\.\d+)?$/.test(token))
        .join(' ')
    ).trim();
    if (!fishName) return { error: `请填写鱼名，${getCompensateFishUsage()}` };

    const candidates = findFishTemplatesByName(fishName);
    if (!rarity) {
      if (candidates.length === 1) {
        rarity = candidates[0].rarity;
      } else if (candidates.length > 1) {
        return { error: `鱼名 ${fishName} 存在多个稀有度版本，请补充 rare/common 等稀有度。${getCompensateFishUsage()}` };
      }
    }
    if (!rarity) return { error: `请指定稀有度：common / uncommon / rare / epic / legendary / ？。${getCompensateFishUsage()}` };

    const template = (this.fishTypes[rarity] || []).find(item => item.name === fishName);
    if (!template) {
      if (candidates.length === 1) {
        return { error: `${fishName} 实际属于 ${candidates[0].rarity}，不是 ${rarity}。` };
      }
      if (candidates.length > 1) {
        return { error: `${fishName} 目前可用稀有度：${candidates.map(item => item.rarity).join(' / ')}，不是 ${rarity}。` };
      }
      return { error: `鱼池里没有 ${rarity} 鱼：${fishName}` };
    }

    const fish = sizeProvided
      ? { name: fishName, rarity, length: Number(length.toFixed(1)), weight: Number(weight.toFixed(2)) }
      : createFishFromTemplate(template, rarity);
    return { targetUserId, fish };
  }

  parseGiftFishCommand(e) {
    let text = String(e?.msg || '').replace(/^#(?:赠鱼|赠渔|送鱼)\s*/i, '').trim();
    const targetUserId = getTargetUserId(e);
    if (!targetUserId) return { error: '请@群友或输入QQ号，例如：#赠鱼 @某人 1 / #赠鱼 1 @某人 / #赠鱼 @某人 虹鳟2' };

    text = text
      .replace(/\[CQ:at,qq=\d+\]/g, ' ')
      .replace(/@\d{5,}\b/g, ' ')
      .replace(/\b\d{5,}\b/g, match => (match === String(targetUserId) ? ' ' : match))
      .replace(/[，,;；|/]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    text = text
      .replace(/^(?:把|给|送给|发给|转给)\s*/g, '')
      .replace(/\s*(?:给到|送给|发给|转给|给)\s*$/g, '')
      .trim();

    if (e?.at) {
      text = text.replace(new RegExp(`\\b${escapeRegExp(String(e.at))}\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim();
    }

    const body = text
      .split(/\s+/)
      .filter(Boolean)
      .filter(token => !GIFT_COMMAND_FILLER_TOKENS.has(token))
      .join(' ')
      .trim();

    if (!body) {
      return { error: '请写要赠送的鱼缸序号或鱼名，例如：#赠鱼 @某人 3 / #赠鱼 3 @某人 / #赠鱼 @某人 虹鳟2' };
    }

    return {
      targetUserId,
      selector: this.parseTankFishSelector(body)
    };
  }

  getRodByKeyword(keyword) {
    const text = String(keyword || '').trim();
    return Object.values(ROD_CATALOG).find(rod => rod.id === text || rod.name === text || rod.aliases?.includes(text)) || null;
  }

  getBaitByKeyword(userData, keyword) {
    const text = String(keyword || '').trim();
    return userData?.customBaits?.[text] ||
      Object.values(userData?.customBaits || {}).find(item =>
        item.id === text ||
        item.name === text ||
        item.displayName === text ||
        getBaitDisplayName(item) === text ||
        item.sourceText === text
      ) ||
      Object.values(BAIT_CATALOG).find(item => item.id === text || item.name === text || item.aliases?.includes(text)) ||
      null;
  }

  parseTankFishSelector(text = '') {
    const body = String(text || '')
      .replace(/^#?(?:锁定鱼|解锁鱼)\s*/i, '')
      .replace(/^鱼缸\s*/i, '')
      .trim();
    if (!body) return null;
    if (/^\d{1,3}$/.test(body)) {
      return { mode: 'tank_index', index: Number(body) - 1 };
    }
    const match = body.match(/^(.*?)(\d{1,3})?$/);
    const fishName = String(match?.[1] || '').trim();
    const duplicateIndex = match?.[2] ? Number(match[2]) - 1 : 0;
    if (!fishName) return null;
    return { mode: 'tank_name', fishName, duplicateIndex };
  }

  resolveTankFishSelection(userData, target) {
    if (!target) return { error: '请输入鱼缸序号，或鱼名。' };
    const sortedEntries = getSortedTankEntries(userData);
    if (target.mode === 'tank_index') {
      const picked = sortedEntries[target.index];
      if (!picked) {
        return { error: '鱼缸序号不存在，请先用 #查看鱼缸 确认序号。' };
      }
      return picked;
    }
    const resolved = resolveFishNameSelection(sortedEntries, target.fishName, target.duplicateIndex);
    if (resolved.error) return resolved;
    return resolved.item;
  }

  getLockedFishMessage(fish, actionText = '操作') {
    return `${fish?.name || '这条鱼'} 已被锁定，解锁前不能${actionText}。`;
  }

  async toggleFishLock(e, shouldLock) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    normalizeUserData(userData);
    if (!userData.fishTank?.length) {
      await this.reply(`${userDisplay}\n你的鱼缸是空的，没有可以${shouldLock ? '锁定' : '解锁'}的鱼。`);
      return;
    }
    const target = this.parseTankFishSelector(e.msg);
    if (!target) {
      await this.reply(`${userDisplay}\n请输入鱼缸序号，或鱼名。\n例如：#锁定鱼 3 / #锁定鱼 虹鳟2 / #解锁鱼 3`);
      return;
    }
    const resolved = this.resolveTankFishSelection(userData, target);
    if (resolved.error) {
      await this.reply(`${userDisplay}\n${resolved.error}`);
      return;
    }
    const fish = resolved.fish;
    const changed = shouldLock
      ? lockFishById(userData, fish.fishId)
      : unlockFishById(userData, fish.fishId);
    const lockedCount = getLockedFishIds(userData).length;
    saveFishData(data);
    if (!changed) {
      await this.reply(`${userDisplay}\n${fish.name}（鱼缸序号 ${resolved.displayIndex + 1}）当前已经是${shouldLock ? '锁定' : '未锁定'}状态。`);
      return;
    }
    await this.reply(`${userDisplay}\n已${shouldLock ? '锁定' : '解锁'} ${fish.name}（鱼缸序号 ${resolved.displayIndex + 1}，${fish.rarity}）。\n当前锁定鱼：${lockedCount} 条。`);
  }

  async lockFishCommand(e) {
    await this.toggleFishLock(e, true);
  }

  async unlockFishCommand(e) {
    await this.toggleFishLock(e, false);
  }

  resolveLegendaryCraftSelection(userData, target, options = {}) {
    const { allowLocked = false } = options;
    if (!target) return { error: '请输入鱼缸序号，或 legendary 鱼名。' };

    let originalIndex = null;
    let fish = null;
    let displayIndex = null;
    if (target.mode === 'tank_index') {
      const picked = this.resolveTankFishSelection(userData, target);
      if (picked.error) return picked;
      originalIndex = picked.originalIndex;
      displayIndex = picked.displayIndex;
      fish = picked.fish;
    } else {
      const sortedEntries = getSortedTankEntries(userData).filter(item => item.fish?.rarity === 'legendary');
      const resolved = resolveFishNameSelection(sortedEntries, target.fishName, target.duplicateIndex);
      if (resolved.error) {
        return { error: resolved.error.replace(`名为 ${target.fishName} 的鱼`, `名为 ${target.fishName} 的 legendary 鱼`) };
      }
      originalIndex = resolved.item.originalIndex;
      displayIndex = resolved.item.displayIndex;
      fish = resolved.item.fish;
    }

    if (!fish || fish.rarity !== 'legendary') {
      return { error: '只有 legendary 鱼可以拿来炼制特殊鱼竿。' };
    }
    if (!allowLocked && isFishLocked(userData, fish)) {
      return { error: this.getLockedFishMessage(fish, '炼竿') };
    }

    const recipe = Object.values(LEGENDARY_ROD_RECIPES).find(item => item.sourceLegendary === fish.name);
    if (!recipe) {
      return { error: `这条 ${fish.name} 还没有对应的特殊鱼竿配方。` };
    }

    return { originalIndex, displayIndex, fish, recipe };
  }

  getDailySignal() {
    const world = this.ensureWorldState();
    return ensureDailySignal(world, this.fishTypes, getFishingDayKey(this.config));
  }

  getUserMapContext(userData = null, mapId = null) {
    if (userData) ensureMapState(userData);
    return getMapContext(userData || {}, mapId);
  }

  rememberMapActivityContext(userData, e, userDisplay = '') {
    if (!userData) return;
    const mapState = ensureMapState(userData);
    const groupId = String(e?.group_id || '').trim();
    const displayName = String(
      userDisplay || e?.sender?.card || e?.sender?.nickname || e?.user_id || ''
    ).trim();
    if (groupId) mapState.lastGroupId = groupId;
    if (displayName) mapState.lastDisplayName = displayName;
  }

  getDeepSeaNightReturnMessage(names = []) {
    const normalizedNames = [...new Set(names.map(name => String(name || '').trim()).filter(Boolean))];
    return [
      '时间已晚，深海不安全。船灯逐盏收拢，水手强行收锚，仍在裂谷的船只已被遣返回初始鱼塘。',
      '',
      '已返航的玩家：',
      ...(normalizedNames.length ? normalizedNames.map(name => `・${name}`) : ['・暂无记录'])
    ].join('\n');
  }

  getDeepSeaReturnPushGroups(worldState = null) {
    const state = worldState || loadWorldState();
    const rawGroups = state?.deepSeaReturnPushGroups;
    if (Array.isArray(rawGroups)) {
      return new Set(rawGroups.map(groupId => String(groupId || '').trim()).filter(Boolean));
    }
    if (rawGroups && typeof rawGroups === 'object') {
      return new Set(
        Object.entries(rawGroups)
          .filter(([, enabled]) => Boolean(enabled))
          .map(([groupId]) => String(groupId || '').trim())
          .filter(Boolean)
      );
    }
    return new Set();
  }

  setDeepSeaReturnPushEnabled(worldState, groupId, enabled) {
    if (!worldState || !groupId) return false;
    const normalizedGroupId = String(groupId).trim();
    if (!normalizedGroupId) return false;
    const groups = this.getDeepSeaReturnPushGroups(worldState);
    if (enabled) groups.add(normalizedGroupId);
    else groups.delete(normalizedGroupId);
    worldState.deepSeaReturnPushGroups = [...groups].sort();
    return true;
  }

  isDeepSeaReturnPushEnabled(groupId, worldState = null) {
    const normalizedGroupId = String(groupId || '').trim();
    return Boolean(normalizedGroupId && this.getDeepSeaReturnPushGroups(worldState).has(normalizedGroupId));
  }

  returnDeepSeaPlayers() {
    const data = loadFishData();
    const returned = [];
    for (const [userId, userData] of Object.entries(data)) {
      normalizeUserData(userData);
      const mapState = ensureMapState(userData);
      if (mapState.current !== 'abyss') continue;
      finishExpedition(userData, '深海返航');
      returned.push({
        userId: String(userId),
        groupId: String(mapState.lastGroupId || '').trim(),
        displayName: String(mapState.lastDisplayName || '').trim() || String(userId)
      });
      mapState.current = 'pond';
      mapState.lastReturnAt = getNowTimestamp();
    }
    if (returned.length) saveFishData(data);
    return returned;
  }

  async announceDeepSeaNightReturn(returned = [], worldState = null) {
    if (!returned.length) return { sent: 0, groups: 0 };
    const bot = globalThis.Bot;
    const world = worldState || loadWorldState();
    const pushGroups = this.getDeepSeaReturnPushGroups(world);
    if (!pushGroups.size) {
      globalThis.logger?.mark?.('[Fish-plugin] 深海夜间返航已完成，但没有开启推送的群聊。');
      return { sent: 0, groups: 0 };
    }
    const grouped = new Map();
    const addGroup = (groupId, entry) => {
      const normalizedGroupId = String(groupId || '').trim();
      if (!normalizedGroupId) return;
      if (!grouped.has(normalizedGroupId)) grouped.set(normalizedGroupId, []);
      grouped.get(normalizedGroupId).push(entry);
    };

    const unassigned = [];
    for (const entry of returned) {
      const entryGroupId = String(entry.groupId || '').trim();
      if (entryGroupId) {
        if (pushGroups.has(entryGroupId)) addGroup(entryGroupId, entry);
      } else {
        unassigned.push(entry);
      }
    }

    const availableGroups = typeof bot?.getGroupList === 'function'
      ? bot.getGroupList().map(groupId => String(groupId || '').trim()).filter(Boolean)
      : [];
    if (unassigned.length) {
      const targetGroups = availableGroups.length
        ? availableGroups.filter(groupId => pushGroups.has(groupId))
        : [...pushGroups];
      for (const groupId of targetGroups) {
        for (const entry of unassigned) addGroup(groupId, entry);
      }
    }

    let sent = 0;
    for (const [groupId, entries] of grouped.entries()) {
      try {
        const group = typeof bot?.pickGroup === 'function' ? bot.pickGroup(groupId, true) : null;
        if (!group || typeof group.sendMsg !== 'function') continue;
        const names = entries.map(entry => {
          const member = group.pickMember?.(entry.userId);
          const memberName = String(member?.card || member?.nickname || '').trim();
          return memberName || entry.displayName || entry.userId;
        });
        await group.sendMsg(this.getDeepSeaNightReturnMessage(names));
        sent += 1;
      } catch (error) {
        globalThis.logger?.warn?.(`[Fish-plugin] 深海夜间返航公告发送失败（群 ${groupId}）：${error?.message || error}`);
      }
    }
    if (!grouped.size) {
      globalThis.logger?.mark?.('[Fish-plugin] 深海夜间返航已完成，但没有可用群聊用于发送公告。');
    }
    return { sent, groups: grouped.size };
  }

  async toggleDeepSeaReturnPush(e) {
    if (!e.group_id) {
      await this.reply('深海返航推送只能在群聊中设置。');
      return;
    }
    if (!this.hasManagePermission(e)) {
      await this.reply('只有主人或群管理员才能设置深海返航推送。');
      return;
    }

    const groupId = String(e.group_id).trim();
    const raw = String(e.msg || '').replace(/^#深海(?:返航)?推送\s*/u, '').trim();
    const world = loadWorldState();
    const current = this.isDeepSeaReturnPushEnabled(groupId, world);
    const nextValue = raw ? parseOnOffToggle(raw) : null;
    if (nextValue === null) {
      await this.reply(
        `本群深海返航推送：${current ? '开启' : '关闭'}。\n` +
        '格式：#深海返航推送 开启 / #深海返航推送 关闭'
      );
      return;
    }

    this.setDeepSeaReturnPushEnabled(world, groupId, nextValue);
    saveWorldState(world);
    await this.reply(nextValue
      ? '本群已开启深海返航推送；每日刷新时会收到深海返航名单。'
      : '本群已关闭深海返航推送，不再接收每日深海返航名单。');
  }

  async processDeepSeaNightReturn(now = new Date()) {
    const resetHour = getDailyResetHour(this.config);
    if (getLocalHour(now) !== resetHour) return { returned: [], sent: 0, groups: 0 };
    const dateKey = getFishingDayKey(this.config, now);
    const world = loadWorldState();
    if (String(world.lastDeepSeaNightReturnDate || '').trim() === dateKey) {
      return { returned: [], sent: 0, groups: 0 };
    }
    const returned = this.returnDeepSeaPlayers();
    world.lastDeepSeaNightReturnDate = dateKey;
    saveWorldState(world);
    const announcement = await this.announceDeepSeaNightReturn(returned, world);
    return { returned, ...announcement };
  }

  getMapFishTypesForUser(userData = null, mapId = null) {
    const context = this.getUserMapContext(userData, mapId);
    return context.fishTypes || this.fishTypes;
  }

  getDailySignalForUser(userData = null) {
    const context = this.getUserMapContext(userData);
    if (!context.isAlternate) return this.getDailySignal();

    const world = this.ensureWorldState();
    if (!world.mapSignals || typeof world.mapSignals !== 'object' || Array.isArray(world.mapSignals)) {
      world.mapSignals = {};
    }
    const scopedWorld = { todaySignal: world.mapSignals[context.id] || null };
    const signal = ensureDailySignal(scopedWorld, context.fishTypes, getFishingDayKey(this.config));
    world.mapSignals[context.id] = signal;
    saveWorldState(world);
    return signal;
  }

  getMapEventSettlement(userData, failResult, mapContext = null, groupId = '') {
    if (!failResult || failResult.type !== 'map_event' || !mapContext?.isAlternate) return '';
    const result = applyMapEvent(userData, failResult.event, getNowTimestamp());
    recordMapEvent(userData, mapContext.id);
    if (!result) return '';
    const easterEggEffect = getEasterEggEffects(userData);
    const rodEventDamageReduction = Math.max(0, Math.min(0.75, Number(getEquippedRod(userData).deepSeaEventDamageReduction || 0)));
    const eventDamage = rollDeepSeaEventDamage(failResult.event, {
      damageMultiplier: (1 - Math.max(0, Math.min(0.8, Number(easterEggEffect.deepSeaDamageReduction || 0)))) *
        (1 - rodEventDamageReduction)
    });
    let damageText = '';
    if (eventDamage.triggered) {
      const state = this.getUserHealthState(userData, groupId);
      const damage = applyHealthDamage(userData, eventDamage.damage, {
        dayKey: state.date,
        maxHealth: state.max
      });
      damageText = `\n[深海事件] ${eventDamage.scene}。`;
      if (damage.depleted) damageText += '\n生命值已经耗尽，今天不能继续在深海抛竿。';
    }
    return `\n${mapContext.eventPrefix} ${result.label}，${result.nextCastHint}${damageText}`;
  }

  getMapEventInteractionText(userData, failResult, mapContext, groupId = '') {
    if (!failResult || failResult.type !== 'map_event' || !mapContext?.isAlternate) return '';
    const queued = queueMapEventInteraction(userData, failResult.event, {
      mapId: mapContext.id,
      groupId,
      dayKey: getFishingDayKey(this.config)
    });
    if (queued.queued) {
      return formatMapEventInteraction(queued.pending.event);
    }
    const automaticSettlement = this.getMapEventSettlement(userData, failResult, mapContext, groupId);
    return queued.reason === 'pending_exists'
      ? `${automaticSettlement}\n[深海事件] 还有一件待处理事件。本次按默认结果结算。`
      : automaticSettlement;
  }

  async playRandomFishingStory(dayKey, mapContext, groupId, userDisplay, userId, sourceEvent = null) {
    // A sale, gift or purchase may have landed during the catch performance.
    if (dayKey !== getFishingDayKey(this.config)) return false;
    const data = loadFishData();
    const userData = data[userId];
    if (!userData) return false;
    const queued = queueFishingStoryInteraction(userData, {
      mapId: mapContext?.id,
      groupId,
      dayKey
    });
    if (!queued.queued) return false;

    saveFishData(data);
    const message = `${userDisplay}\n${formatFishingStoryEvent(queued.event)}`;
    await new Promise(resolve => setTimeout(resolve, 800));
    // Do not announce an event that was cleared by a day reset or handled
    // through #钓鱼事件 while the short presentation delay was running.
    if (dayKey !== getFishingDayKey(this.config)) return false;
    const latestData = loadFishData();
    const pending = ensureMapState(latestData[userId]).pendingEvent;
    if (
      pending?.kind !== 'story' ||
      pending.storyId !== queued.event.id ||
      Number(pending.createdAt) !== Number(queued.pending.createdAt)
    ) return false;
    const reply = typeof sourceEvent?.reply === 'function'
      ? text => sourceEvent.reply(text)
      : text => this.reply(text);
    const directSend = sourceEvent?.group?.sendMsg?.bind(sourceEvent.group) ||
      sourceEvent?.friend?.sendMsg?.bind(sourceEvent.friend);
    const delivery = await sendFishingStoryMessage(message, {
      send: reply,
      fallbackSend: directSend ? text => directSend(text) : null
    });
    if (!delivery.ok) {
      globalThis.logger?.warn?.(`[Fish-plugin] 手动剧情发送失败（用户 ${userId}），待处理事件仍可用 #钓鱼事件 查看。`);
      return false;
    }
    return true;
  }

  async handleFishingEvent(e) {
    if (activeFishingUsers.has(String(e.user_id)) && String(e.msg).trim() !== '#钓鱼事件') {
      await this.reply('请等本轮收竿后再选择行动。');
      return;
    }
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const pending = ensureMapState(userData).pendingEvent;
    if (!pending) {
      await this.reply(`${userDisplay}\n当前没有待处理的钓鱼事件。`);
      return;
    }

    const now = getNowTimestamp();
    if (pending.expiresAt <= now) {
      clearMapEventInteraction(userData);
      saveFishData(data);
      await this.reply(`${userDisplay}\n这段事件已经失效，没有奖励或损失。`);
      return;
    }
    if (pending.dayKey && pending.dayKey !== getFishingDayKey(this.config)) {
      clearMapEventInteraction(userData);
      saveFishData(data);
      await this.reply(`${userDisplay}\n新的一天已经开始，这段旧事件不能再处理。`);
      return;
    }

    const storyEvent = pending.kind === 'story' ? getFishingStoryEvent(pending.storyId) : null;
    let choice = '';
    if (storyEvent) {
      choice = parseFishingStoryChoice(storyEvent, e.msg);
    } else {
      choice = parseMapEventChoice(e.msg, pending.event);
    }
    const minutesLeft = Math.max(0, Math.ceil((pending.expiresAt - now) / 60000));
    if (!choice) {
      if (storyEvent) {
        await this.reply(`${userDisplay}\n${formatFishingStoryEvent(storyEvent, minutesLeft)}`);
      } else {
        await this.reply(
          `${userDisplay}\n${formatMapEventInteraction(pending.event, minutesLeft, { includeMessage: true })}`
        );
      }
      return;
    }

    const currentDayKey = getFishingDayKey(this.config);
    const health = pending.kind !== 'story' || pending.mapId === 'abyss'
      ? this.getUserHealthState(userData, pending.groupId || e.group_id)
      : null;
    const easterEggEffect = getEasterEggEffects(userData);
    const rodEventDamageReduction = Math.max(0, Math.min(0.75, Number(getEquippedRod(userData).deepSeaEventDamageReduction || 0)));
    const result = resolveMapEventInteraction(userData, choice, {
      dayKey: health?.date || currentDayKey,
      maxHealth: health?.max,
      now,
      restRecoveryBonus: easterEggEffect.deepSeaEventRestRecoveryBonus,
      damageMultiplier: (1 - Math.max(0, Math.min(0.8, Number(easterEggEffect.deepSeaDamageReduction || 0)))) *
        (1 - rodEventDamageReduction)
    });
    if (!result.ok) {
      if (result.reason === 'expired' || result.reason === 'stale_day') saveFishData(data);
      await this.reply(`${userDisplay}\n没有可处理的钓鱼事件，或所选行动无效。`);
      return;
    }

    saveFishData(data);
    if (result.kind === 'story') {
      await this.reply(
        `${userDisplay}\n${result.action.stage}\n\n${result.outcome.text}\n${result.effectText}${result.aftermath}` +
        `${result.health ? `\n${this.formatHealthText(result.health)}` : ''}` +
        `${result.health?.current <= 0 ? '\n生命值已耗尽，今天不能继续在深海抛竿。' : ''}`
      );
      return;
    }

    if (choice === 'rest') {
      await this.reply(
        `${userDisplay}\n${result.pending.event.holdStage || '你收起鱼线，在甲板上短暂停留。'}\n` +
        `潮声稍稍缓和，恢复 ${result.recovery.amount} 点生命。` +
        `${easterEggEffect.deepSeaEventRestRecoveryBonus > 0 ? '\n[夜班灯鱼] 值班照护已生效。' : ''}` +
        `\n${this.formatHealthText(result.health)}${result.aftermath}`
      );
      return;
    }

    const damageText = result.eventDamage.triggered
      ? `\n[深海事件] ${result.eventDamage.scene}，生命值 -${result.damage.amount}。`
      : '\n[深海事件] 这次追踪没有引来额外冲击。';
    const rodText = rodEventDamageReduction > 0 && result.eventDamage.triggered ? '\n[潮汐领航竿] 已减轻本次事件伤害。' : '';
    const depletedText = result.health.current <= 0 ? '\n生命值已经耗尽，今天不能继续在深海抛竿。' : '';
    await this.reply(
      `${userDisplay}\n${result.pending.event.followStage || '你沿着迹象往裂谷深处探去。'}\n` +
      `${result.eventResult.label}。下一竿深海上鱼率 +8 个百分点。` +
      `${damageText}${rodText}\n${this.formatHealthText(result.health)}${depletedText}${result.aftermath}`
    );
  }

  getUserHealthState(userData, groupId = '', harborEffect = null) {
    const effect = harborEffect || this.getFishingHarborEffect(groupId);
    const maxHealth = getPlayerMaxHealth(userData, effect.level || 0);
    return ensurePlayerHealth(userData, {
      dayKey: getFishingDayKey(this.config),
      maxHealth,
      harborLevel: effect.level || 0
    });
  }

  formatHealthText(state, prefix = '生命值') {
    if (!state) return '';
    const max = Number(state.max);
    const current = Number(state.current);
    if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(current)) return `${prefix}：状态未知`;
    return `${prefix}：${Math.max(0, Math.min(max, Math.floor(current)))}/${Math.floor(max)}`;
  }

  applyDeepSeaRodCost(userData, mapContext, rod, groupId = '', harborEffect = null) {
    if (!mapContext?.isAlternate) {
      return { healthDamage: 0, health: this.getUserHealthState(userData, groupId, harborEffect), message: '' };
    }
    const state = this.getUserHealthState(userData, groupId, harborEffect);
    const easterEggEffect = getEasterEggEffects(userData);
    const rodProfile = getDeepSeaSpecialRodProfile(rod);
    const castHealthCost = getDeepSeaCastHealthCost(rodProfile, easterEggEffect);
    const totalCost = castHealthCost + rodProfile.healthCost;
    const damage = applyHealthDamage(userData, totalCost, {
      dayKey: state.date,
      maxHealth: state.max
    });
    const messages = [];
    if (castHealthCost !== DEEP_SEA_CAST_HEALTH_COST) {
      messages.push(castHealthCost < DEEP_SEA_CAST_HEALTH_COST
        ? '[深海] 本竿生命消耗降低。'
        : '[深海] 本竿生命消耗提高。');
    }
    if (rodProfile.enabled) messages.push(`[深海竿] ${rodProfile.label}额外消耗生命。`);
    if (damage.depleted) messages.push('生命值已经耗尽，今天不能继续在深海抛竿。');
    return {
      healthDamage: damage.amount,
      rodProfile,
      castHealthCost,
      rodHealthCost: rodProfile.healthCost,
      health: { current: damage.after, max: damage.max, date: state.date },
      message: messages.length ? `\n${messages.join('\n')}` : ''
    };
  }

  getDeepSeaCatchSettlementPreview(userData, fish, mapContext, rod, groupId = '', harborEffect = null) {
    if (!mapContext?.isAlternate || !fish) {
      return {
        enabled: false,
        health: this.getUserHealthState(userData, groupId, harborEffect)
      };
    }
    const state = this.getUserHealthState(userData, groupId, harborEffect);
    const easterEggEffect = getEasterEggEffects(userData);
    const rodProfile = getDeepSeaSpecialRodProfile(rod);
    const fishDamage = rollDeepSeaFishDamage(fish, {
      damageMultiplier: 1 - Math.max(0, Math.min(0.8, Number(easterEggEffect.deepSeaDamageReduction || 0)))
    });
    const castHealthCost = getDeepSeaCastHealthCost(rodProfile, easterEggEffect);
    const totalDamage = castHealthCost + fishDamage.damage + rodProfile.healthCost;
    return {
      enabled: true,
      state,
      easterEggEffect,
      rodProfile,
      fishDamage,
      castHealthCost,
      totalDamage,
      insufficientHealth: state.current < totalDamage,
      lastBreathCatchAvailable: rodProfile.lastBreathCatch && state.current > 0 &&
        String(userData.deepSeaLastBreathCatchDate || '') !== state.date,
      fishballRate: fish.specialRodEffect?.suppressExtraCoinBonuses ? 0 : Math.min(
        0.65,
        rodProfile.fishballRate + Number(easterEggEffect.deepSeaFishballRateBonus || 0)
      )
    };
  }

  applyDeepSeaCatchSettlement(userData, fish, mapContext, rod, groupId = '', harborEffect = null, preview = null) {
    const settlement = preview?.enabled
      ? preview
      : this.getDeepSeaCatchSettlementPreview(userData, fish, mapContext, rod, groupId, harborEffect);
    if (!settlement.enabled || !fish) {
      return { healthDamage: 0, fishballReward: 0, escaped: false, health: settlement.health, message: '' };
    }

    const { state, easterEggEffect, rodProfile, fishDamage, castHealthCost, totalDamage } = settlement;
    const lastBreathCatch = settlement.insufficientHealth && settlement.lastBreathCatchAvailable;
    if (lastBreathCatch) userData.deepSeaLastBreathCatchDate = state.date;
    const damage = applyHealthDamage(userData, totalDamage, {
      dayKey: state.date,
      maxHealth: state.max
    });
    const messages = [];
    if (castHealthCost !== DEEP_SEA_CAST_HEALTH_COST) {
      messages.push(castHealthCost < DEEP_SEA_CAST_HEALTH_COST
        ? '[深海] 本竿生命消耗降低。'
        : '[深海] 本竿生命消耗提高。');
    }
    if (fishDamage.triggered) messages.push(`[深海伤害] ${fishDamage.scene}，生命值 -${damage.amount}。`);
    if (lastBreathCatch) messages.push('[归潮救生竿] 本次保住了鱼获。生命值归零，今天的深海航程结束。');

    if (settlement.insufficientHealth && !lastBreathCatch) {
      messages.push('[深海逃脱] 当前生命不足，鱼跑回了裂谷。');
      const rescueEntry = recordDeepSeaEscapedFish(userData, fish, state.date);
      if (rescueEntry) messages.push('[血条保底] 这条逃脱鱼已记录。明天可用 #深海保底 查看收回方式。');
      if (damage.depleted) messages.push('生命值已经耗尽，今天不能继续在深海抛竿。');
      return {
        healthDamage: damage.amount,
        fishDamage: fishDamage.damage,
        castHealthCost,
        rodHealthCost: rodProfile.healthCost,
        healthRecovery: 0,
        fishballReward: 0,
        escaped: true,
        health: { current: damage.after, max: damage.max, date: state.date },
        rodProfile,
        rescueEntry,
        message: `\n${messages.join('\n')}`
      };
    }

    const recovery = applyHealthRecovery(userData, rodProfile.healthRecovery + easterEggEffect.deepSeaHealthRecovery, {
      dayKey: state.date,
      maxHealth: state.max
    });
    const fishballRate = fish.specialRodEffect?.suppressExtraCoinBonuses ? 0 : settlement.fishballRate;
    const fishballReward = Math.max(0, Math.floor(getFishValue(fish) * fishballRate));
    userData.coins = Number(userData.coins || 0) + fishballReward;
    if (rodProfile.enabled) messages.push(`[深海竿] ${rodProfile.label}的深海鱼蛋奖励已结算。`);
    if (recovery.amount > 0) messages.push('[深海恢复] 恢复了一部分生命。');
    if (fishballReward > 0) messages.push(`[深海鱼蛋] ${fish.name}带回了额外鱼蛋。`);
    if (damage.depleted) messages.push('生命值已经耗尽，今天不能继续在深海抛竿。');
    return {
      healthDamage: damage.amount,
      fishDamage: fishDamage.damage,
      castHealthCost,
      rodHealthCost: rodProfile.healthCost,
      healthRecovery: recovery.amount,
      fishballReward,
      escaped: false,
      health: { current: recovery.after, max: recovery.max, date: state.date },
      rodProfile,
      message: messages.length ? `\n${messages.join('\n')}` : ''
    };
  }

  getHarborEffect(groupId) {
    if (!groupId) return getHarborEffect({}, '');
    const world = this.ensureWorldState();
    const effect = getHarborEffect(world, groupId);
    saveWorldState(world);
    return effect;
  }

  getFishingHarborEffect(groupId) {
    return groupId
      ? this.getHarborEffect(groupId)
      : { level: 0, catchRateBonus: 0, signalBonusCoins: 0, rarityBias: {} };
  }

  applyRarityBias(baseWeights, bias = {}) {
    const adjusted = {};
    for (const [rarity, weight] of Object.entries(baseWeights)) {
      adjusted[rarity] = Math.max(0.0001, weight + (bias[rarity] || 0));
    }
    return adjusted;
  }

  getWeightedRandom(items, weightMap = rarityWeights) {
    const totalWeight = items.reduce((sum, item) => sum + (weightMap[item] || 0), 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
      random -= weightMap[item] || 0;
      if (random <= 0) return item;
    }
    return items[items.length - 1];
  }

  getFishKingScore(fish) {
    const band = FISH_KING_SCORE_BANDS[fish?.rarity];
    if (!band) return 0;

    const template = fishTemplateByName[fish.name] || getMapFishTemplateByName(fish.mapId, fish.name);
    const normalizeValue = (value, range) => {
      const min = Number(range?.min);
      const max = Number(range?.max);
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return 0.5;
      return Math.max(0, Math.min(1, (Number(value || 0) - min) / (max - min)));
    };

    const lengthQuality = normalizeValue(fish.length, template?.size);
    const weightQuality = normalizeValue(fish.weight, template?.weight);
    const quality = lengthQuality * 0.35 + weightQuality * 0.65;
    const score = band.min + (band.max - band.min) * quality;
    return Math.max(band.min, Math.min(band.max, Number(score.toFixed(2))));
  }

  catchFish(userData = null, extraBias = {}, bodyModifiers = {}, mapContext = null, rodOverride = null, signal = null, focus = 0) {
    const context = mapContext || this.getUserMapContext(userData);
    const fishTypesForMap = context.fishTypes || this.fishTypes;
    const rarityWeightsForMap = context.rarityWeights || rarityWeights;
    const rod = rodOverride || getEquippedRod(userData);
    const rodTarget = resolveRodTarget(userData, rod, {
      mapId: context.id,
      fishTypes: fishTypesForMap
    });
    const dateKey = signal?.date || getFishingDayKey(this.config);
    const poolOptions = { baitId: bodyModifiers?.id || '', dateKey };
    const targetEffect = rod?.targetFishEffect && rodTarget ? {
      ...rod.targetFishEffect,
      target: rodTarget
    } : null;
    let rarities = Object.keys(fishTypesForMap);
    const targetRarityBias = getGoldHumbleRarityBias(rod, rodTarget);
    const weights = this.applyRarityBias(rarityWeightsForMap, mergeRarityBias(extraBias, targetRarityBias));
    const ownedEggs = new Set(getOwnedEasterEggCollection(userData));
    const availableMysteryFish = getCatchableFishPool(fishTypesForMap, EASTER_EGG_RARITY, poolOptions).filter(fish => !ownedEggs.has(fish.name));
    if (availableMysteryFish.length === 0) {
      weights.legendary = (weights.legendary || 0) + (weights[EASTER_EGG_RARITY] || 0);
      rarities = rarities.filter(rarity => rarity !== EASTER_EGG_RARITY);
    }
    const rarity = this.getWeightedRandom(rarities, weights);
    let fish = null;
    let targetHit = false;
    let candidatesSeen = 0;
    let candidateNames = [];
    let revealTriggered = false;
    let targetPoolSize = 0;
    let tideObserverSurvey = null;
    const rarityTarget = isGoldHumbleRarityTarget(targetEffect?.target);
    if (targetEffect && rarity === targetEffect.target.rarity && !rarityTarget) {
      const pool = rarity === EASTER_EGG_RARITY ? availableMysteryFish : getCatchableFishPool(fishTypesForMap, rarity, poolOptions);
      targetPoolSize = pool.length;
      const profile = getGoldHumbleTargetProfile(targetEffect, rarity, targetEffect.target, pool.length);
      candidateNames = resolveGoldHumbleCandidateNames(targetEffect, pool, targetEffect.target);
      candidatesSeen = candidateNames.length;
      revealTriggered = candidatesSeen > 0 && Math.random() < profile.revealChance;
      if (revealTriggered) {
        const candidateName = candidateNames[Math.floor(Math.random() * candidateNames.length)];
        const candidateTemplate = pool.find(item => item.name === candidateName);
        if (candidateTemplate) {
          fish = createFishFromTemplate(candidateTemplate, rarity);
          targetHit = candidateTemplate.name === targetEffect.target.name;
        }
      }
    }
    if (!fish && rarity === EASTER_EGG_RARITY && availableMysteryFish.length > 0) {
      const fallbackPool = targetEffect?.target?.rarity === rarity && !rarityTarget
        ? availableMysteryFish.filter(item => item.name !== targetEffect.target.name)
        : availableMysteryFish;
      const realPool = fallbackPool.length ? fallbackPool : availableMysteryFish;
      tideObserverSurvey = selectTideObserverSurvey(rod, userData, realPool, { dateKey });
      const template = tideObserverSurvey?.template || realPool[Math.floor(Math.random() * realPool.length)];
      fish = createFishFromTemplate(template, rarity);
    } else if (!fish) {
      const pool = getCatchableFishPool(fishTypesForMap, rarity, poolOptions);
      const fallbackPool = targetEffect?.target?.rarity === rarity && !rarityTarget
        ? pool.filter(item => item.name !== targetEffect.target.name)
        : pool;
      const realPool = fallbackPool.length ? fallbackPool : pool;
      tideObserverSurvey = selectTideObserverSurvey(rod, userData, realPool, { dateKey });
      const template = tideObserverSurvey?.template ||
        selectMissingSeasonFish(userData, realPool, dateKey, rarity, getExternalFishingModifierMultiplier(rod)) ||
        selectSignalFish(realPool, signal, scaleExternalFishingValue(rod, focus)) ||
        realPool[Math.floor(Math.random() * realPool.length)];
      fish = template ? createFishFromTemplate(template, rarity) : generateFish(rarity);
    }
    fish = applyFishBodyBuffs(fish, bodyModifiers, context);
    if (tideObserverSurvey && fish) {
      fish = applyFishBodyBuffs(fish, rod.seasonalSurvey, context);
      fish.tideObserverEffect = {
        seasonName: tideObserverSurvey.season.name,
        missingCount: tideObserverSurvey.missingCount
      };
    }
    if (targetEffect && !rarityTarget && fish?.rarity === targetEffect.target.rarity && fish?.name === targetEffect.target.name) {
      // 彩蛋鱼可能在“目标以外无可选鱼”的兜底路径中被钓上来，实际命中目标也要结算奖励。
      targetHit = true;
    }
    if (targetEffect && rarityTarget && fish?.rarity === targetEffect.target.rarity) {
      targetHit = true;
      targetPoolSize = getCatchableFishPool(fishTypesForMap, rarity, poolOptions).length;
    }
    if (targetEffect) {
      fish.specialRodEffect = {
        type: targetEffect.type || 'target_fish',
        rodId: rod.id,
        rodName: rod.name,
        targetName: getGoldHumbleTargetShortName(targetEffect.target),
        targetRarity: targetEffect.target.rarity,
        targetType: rarityTarget ? 'rarity' : 'fish',
        targetHit,
        candidatesSeen,
        candidateNames,
        revealTriggered,
        rewardCoins: targetHit ? getGoldHumbleTargetProfile(targetEffect, rarity, targetEffect.target, targetPoolSize).rewardCoins : 0,
        suppressExtraCoinBonuses: Boolean(rod.suppressExtraCoinBonuses && targetHit)
      };
    }
    if (fish) fish.mapId = context.id;
    return fish;
  }

  consumeManualBait(userId, baitData, options = {}) {
    if (!baitData[userId] || baitData[userId].remainingCasts <= 0) {
      return { bonus: 0, message: '', rarityBias: {} };
    }
    baitData[userId].remainingCasts -= 1;
    const remaining = baitData[userId].remainingCasts;
    if (options.persist !== false) saveBaitData(baitData);
    return {
      bonus: baitData[userId].bonusRate || 0,
      message: `\n[打窝效果] 剩余${remaining}竿`,
      rarityBias: {}
    };
  }

  // 当前鱼饵是“已装备且有库存”的持续装备，不再是买完立刻生效的临时效果。
  // 这样用户就可以通过 #换饵 在不同鱼饵之间切换，学习成本更低，也更容易做后续扩展。
  consumeShopBait(userData, lockedBait = null, rodOverride = null) {
    const rawBait = lockedBait || getEquippedBait(userData);
    const easterEggEffect = getEasterEggEffects(userData);
    const releaseEchoEffect = getReleaseEchoEffect(userData);
    const randomizedBait = applyBaitRandomEffectForCast(rawBait);
    const bait = amplifyBaitModifiers(randomizedBait, easterEggEffect.baitEffectAmplifier);
    const rod = rodOverride || getEquippedRod(userData);
    if (!bait || bait.id === 'plain') {
      return { baitId: 'plain', bonus: 0, message: '', rarityBias: {}, bodyModifiers: {} };
    }
    if (!userData.baitInventory?.[bait.id] || userData.baitInventory[bait.id] <= 0) {
      const nextBait = userData.autoRenewBait ? getNextAutoRenewBait(userData, bait.id) : null;
      userData.equippedBait = nextBait?.id || 'plain';
      const message = nextBait
        ? `\n[自动续饵] ${getBaitDisplayName(bait)} 已用完，下次将自动改用 ${getBaitDisplayName(nextBait)}。`
        : userData.autoRenewBait
          ? `\n[自动续饵] ${getBaitDisplayName(bait)} 已用完，但没有可续用的备用鱼饵，已换回清水团饵。`
          : `\n[鱼饵] ${getBaitDisplayName(bait)} 已用完，已换回清水团饵。`;
      return { baitId: 'plain', bonus: 0, message, rarityBias: {}, bodyModifiers: {} };
    }
    const preserveChance = Math.max(0, Math.min(
      BAIT_PRESERVE_CHANCE_CAP,
      scaleExternalFishingValue(rod, bait?.baitPreserveChance) + Number(rod?.baitPreserveChance || 0) + scaleExternalFishingValue(rod, easterEggEffect.baitPreserveChance)
        + scaleExternalFishingValue(rod, releaseEchoEffect.baitPreserveChance)
    ));
    const preserved = Math.random() < preserveChance;
    const beforeCount = Number(userData.baitInventory[bait.id] || 0);
    if (!preserved) userData.baitInventory[bait.id] -= 1;
    const afterCount = Number(userData.baitInventory[bait.id] || 0);
    const baitName = getBaitDisplayName(bait);
    let message = preserved
      ? `\n[当前鱼饵] ${baitName} 这次被稳稳留住了，剩余 ${beforeCount} 份。`
      : afterCount > 0
        ? `\n[当前鱼饵] 已消耗 1 份 ${baitName}，剩余 ${afterCount} 份。`
        : `\n[当前鱼饵] 已消耗最后 1 份 ${baitName}，下次将换回清水团饵。`;
    if (bait.activeRandomEffectName) {
      message += `\n[粽子风味] ${bait.activeRandomEffectName}：${bait.activeRandomEffectDesc || '本次节令小效果已生效。'}`;
    }
    const rarityBias = bait.rarityBias || {};
    if (userData.baitInventory[bait.id] <= 0) {
      const nextBait = userData.autoRenewBait ? getNextAutoRenewBait(userData, bait.id) : null;
      userData.equippedBait = nextBait?.id || 'plain';
      message = nextBait
        ? `\n[当前鱼饵] 已消耗最后 1 份 ${baitName}。\n[自动续饵] 下次将自动改用 ${getBaitDisplayName(nextBait)}，库存 ${Number(userData.baitInventory[nextBait.id] || 0)} 份。`
        : userData.autoRenewBait
          ? `\n[当前鱼饵] 已消耗最后 1 份 ${baitName}。\n[自动续饵] 没有可续用的备用鱼饵，下次将换回清水团饵。`
          : message;
    }
    return {
      baitId: bait.id,
      bonus: scaleExternalFishingValue(rod, bait.catchRateBonus),
      message,
      rarityBias: scaleExternalRarityBias(rod, rarityBias),
      bodyModifiers: scaleExternalFishBodyModifiers(rod, bait),
      activityEvent: isDuanwuEventActive() ? bait.activityEvent : null
    };
  }

  async showHelp() {
    const signal = this.getDailySignal();
    await replyWithPanel(this, {
      key: 'help-panel',
      title: '钓鱼帮助',
      subtitle: `今日鱼讯：${signal.targets.map(fish => `${fish.name}(${fish.rarity})`).join('、')}`,
      sections: buildHelpGridSections(HELP_GROUPS),
      footer: ''
    }, HELP_TEXT);
  }

  async showFishingNotices(e) {
    const input = e.msg.replace(/^#钓鱼(?:公告|更新公告|更新日志)/, '').trim();
    const { error, page, total, items } = await getNoticePage(input);
    if (error) return this.reply(error);

    const groups = [];
    for (const { date, title, desc } of items) {
      const group = date.slice(0, 4) + ' 年';
      if (groups.at(-1)?.group !== group) groups.push({ group, list: [] });
      groups.at(-1).list.push({
        badge: date.slice(5).replace('-', '/'), title, desc, fullWidth: true
      });
    }
    const title = '钓鱼公告';
    const subtitle = `第 ${page} / ${total} 页　·　以下为当时的改动，现行规则请看 #钓鱼帮助`;
    const footer = [
      page > 1 && `上一页  #钓鱼公告 ${page - 1}`,
      page < total && `更早的更新  #钓鱼公告 ${page + 1}`
    ].filter(Boolean).join('　｜　');
    const text = items.map(item => `${item.date}  ${item.title}\n${item.desc}`);
    await replyWithPanel(this, {
      key: `fishing-notices-${page}`, title, subtitle, footer, cardClass: 'panel-grid-surface notice-board',
      sections: buildCardGridSections(applyGroupThemes(groups, ['lake', 'sky']))
    }, [title, subtitle, ...text, footer].filter(Boolean).join('\n\n'));
  }

  async handleHealthPotionCommand(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const raw = String(e.msg || '').replace(/^#(?:使用)?血瓶\s*/u, '').trim();
    const potionList = getHealthPotionList(userData);
    const harborEffect = this.getFishingHarborEffect(e.group_id);
    const health = this.getUserHealthState(userData, e.group_id, harborEffect);

    if (!raw) {
      if (!potionList.length) {
        await this.reply(`${userDisplay}\n你还没有血瓶。血瓶可从 #钓鱼祈愿 获得。\n${this.formatHealthText(health)}`);
        return;
      }
      const lines = potionList.map((potion, index) =>
        `${index + 1}. ${potion.name} x${potion.count}：${getHealthPotionEffectText(potion, health.max)}`
      );
      await this.reply(`${userDisplay}\n血瓶库存（${this.formatHealthText(health)}）：\n${lines.join('\n')}\n使用：#使用血瓶 1`);
      return;
    }

    const potionId = resolveHealthPotionId(raw, userData);
    if (!potionId) {
      await this.reply(`${userDisplay}\n没有找到这瓶血瓶。请先使用 #血瓶 查看库存编号。`);
      return;
    }
    if (health.current >= health.max) {
      await this.reply(`${userDisplay}\n${this.formatHealthText(health)}，已经是满血，先留着血瓶吧。`);
      return;
    }
    const consumed = consumeHealthPotion(userData, potionId);
    if (!consumed) {
      await this.reply(`${userDisplay}\n这瓶血瓶已经用完了，请重新查看 #血瓶。`);
      return;
    }
    const recovery = applyHealthRecovery(userData, getHealthPotionRecovery(consumed.potion, health.max), {
      dayKey: health.date,
      maxHealth: health.max,
      allowRevive: true
    });
    saveFishData(data);
    await this.reply(
      `${userDisplay}\n使用了 ${consumed.potion.name}，${getHealthPotionEffectText(consumed.potion, health.max)}，实际恢复 ${recovery.amount} 点。\n` +
      `${this.formatHealthText({ current: recovery.after, max: recovery.max })}，${consumed.remaining > 0 ? `该血瓶剩余 ${consumed.remaining} 个` : '该血瓶已用完'}。`
    );
  }

  async handleDeepSeaRescue(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    if (!hasDeepSeaRescueGuarantee(userData)) {
      await this.reply(`${userDisplay}\n你还没有获得“血条保底”。它会在钓鱼祈愿大奖中出现。`);
      return;
    }

    const todayKey = getFishingDayKey(this.config);
    const available = getAvailableDeepSeaRescueFish(userData, todayKey);
    const raw = String(e.msg || '').replace(/^#深海保底\s*/u, '').trim();
    if (!raw) {
      if (!available.length) {
        await this.reply(`${userDisplay}\n今天没有可处理的深海逃脱鱼。生命不足时逃走的鱼会在次日留下记录。`);
        return;
      }
      const lines = available.map((entry, index) => {
        const fish = entry.fish;
        return `${index + 1}. ${fish.name}（${rarityLabel(fish.rarity)}，${fish.length}cm/${fish.weight}kg）\n   收回费用：${entry.cost} 鱼蛋`;
      });
      await this.reply(
        `${userDisplay}\n深海逃脱鱼记录（今日可处理，鱼蛋余额 ${userData.coins}）：\n${lines.join('\n')}\n` +
        '收回：#深海保底 1 2；放生：#深海保底 放生 1'
      );
      return;
    }

    const releaseMode = /^(?:放生|释放|不要|丢弃)\s*/u.test(raw);
    const indexes = [...raw.matchAll(/\b(\d{1,3})\b/g)]
      .map(match => Number(match[1]) - 1)
      .filter(index => Number.isInteger(index) && index >= 0);
    const uniqueIndexes = [...new Set(indexes)];
    if (!uniqueIndexes.length) {
      await this.reply(`${userDisplay}\n请输入列表编号，例如 #深海保底 1 或 #深海保底 放生 1。`);
      return;
    }
    const selected = uniqueIndexes.map(index => available[index]).filter(Boolean);
    if (selected.length !== uniqueIndexes.length) {
      await this.reply(`${userDisplay}\n编号不存在，请先用 #深海保底 查看列表。`);
      return;
    }

    if (releaseMode) {
      const removed = removeDeepSeaRescueFish(userData, selected.map(entry => entry.id));
      saveFishData(data);
      await this.reply(`${userDisplay}\n已放生 ${removed.length} 条深海逃脱鱼记录，它们已经回到裂谷。`);
      return;
    }

    const claimed = [];
    const claimedIds = [];
    const skipped = [];
    const settlementNotes = [];
    for (const entry of selected) {
      const fish = entry.fish;
      if (Number(userData.coins || 0) < entry.cost) {
        skipped.push(`${fish.name}（需要 ${entry.cost} 鱼蛋）`);
        continue;
      }
      const fishWithTimestamp = { ...fish, timestamp: getNowTimestamp(), mapId: 'abyss' };
      ensureFishId(fishWithTimestamp);
      const isEasterEgg = fishWithTimestamp.rarity === EASTER_EGG_RARITY;
      if (isEasterEgg && getOwnedEasterEggCollection(userData).includes(fishWithTimestamp.name)) {
        skipped.push(`${fish.name}（彩蛋收藏中已有这条鱼）`);
        continue;
      }
      const tankResult = addFishToTank(userData, fishWithTimestamp, { autoSellReplacedFish: true });
      if (!tankResult.changed && !isEasterEgg) {
        skipped.push(`${fish.name}（鱼缸已满且这条鱼不值得替换）`);
        continue;
      }
      userData.coins -= entry.cost;
      addFishHistory(userData, fishWithTimestamp);
      if (fishWithTimestamp.mapId) recordMapCatch(userData, fishWithTimestamp, fishWithTimestamp.mapId);
      const seasonal = recordSeasonalFishCatch(userData, fishWithTimestamp, {
        dateKey: todayKey,
        fishTypesMap: this.fishTypes
      });
      if (isEasterEgg) {
        userData.everCaughtEasterEgg = true;
        unlockEasterEgg(userData, fishWithTimestamp.name);
        userData.hasEasterEgg = getOwnedEasterEggCollection(userData).length > 0;
      }
      if (seasonal.newFloat) settlementNotes.push(`集齐「${seasonal.season.name}」，永久浮漂「${seasonal.newFloat.name}」已入藏`);
      if (seasonal.rewardGranted?.lotteryFreeDraws) {
        settlementNotes.push(`集齐当期赛季图鉴，免费祈愿 +${seasonal.rewardGranted.lotteryFreeDraws}`);
      }
      const replacementText = tankResult.replaced
        ? `，替换 ${tankResult.replacedFish.name}${tankResult.soldCoins > 0 ? `，自动售出 +${tankResult.soldCoins} 鱼蛋` : ''}`
        : '';
      claimed.push(`${fish.name}（-${entry.cost} 鱼蛋${replacementText}）`);
      claimedIds.push(entry.id);
    }
    if (claimedIds.length) removeDeepSeaRescueFish(userData, claimedIds);
    const unlocked = claimedIds.length ? scanAchievements(userData, this.fishTypes) : [];
    if (claimedIds.length) {
      userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
      userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
    }
    saveFishData(data);
    const resultLines = [
      `${userDisplay}`,
      claimed.length ? `已收回：${claimed.join('、')}` : '本次没有收回鱼。',
      skipped.length ? `未处理：${skipped.join('、')}` : '',
      ...settlementNotes,
      this.formatAchievementUnlocks(unlocked).replace(/^\n/, ''),
      `当前鱼蛋：${userData.coins} | 鱼缸：${userData.fishTank.length}/${userData.tankCapacity}`
    ].filter(Boolean);
    await this.reply(resultLines.join('\n'));
  }

  async handleExpedition(e) {
    const { userId, text: display } = getUserDisplay(e);
    const action = e.msg.replace(/^#(?:深海)?远征/, '').trim();
    if (!await this.acquireFishingLock(userId, display)) return;
    try {
      const data = this.loadData();
      const user = this.getOrCreateUser(data, userId);
      const day = getFishingDayKey(this.config);
      const hp = this.getUserHealthState(user, e.group_id);
      const active = Boolean(user.expedition?.run);
      if (action === '记录') return this.reply(`${display}\n${expeditionLog(user)}`);
      if (action === '帮助' || (!active && (!action || action === '状态'))) {
        const status = active ? '正在远征，发 #远征 继续' : user.expedition?.day === day
          ? '今天已出航，明天再来' : getCurrentMapId(user) === 'abyss'
            ? '已到裂谷，发 #远征 开始 出航' : `先发 #地图 深海裂谷，入海航费 ${DEEP_SEA_TRAVEL_COST} 鱼蛋`;
        const rules = [
          '每天一次，共十层。与深海共用生命，不扣钓鱼次数和鱼饵。每走一层都要消耗生命。',
          '发 #远征 1 或 #远征 2 选路。船上有两份干粮，发 #远征 补给 恢复 30 点生命。遗物只在本航程生效。',
          '发 #远征 返航 带走全部货物，日切也会自动结算。生命耗尽只保留一半，鱼王与结局记在 #远征 记录。'
        ];
        const log = expeditionLog(user);
        const title = '深海远征 · 失踪的邮船';
        const subtitle = `${status} ｜ ${this.formatHealthText(hp)}`;
        const list = [
          { title: '出航', desc: rules[0] }, { title: '岔路与补给', desc: rules[1] },
          { title: '返航', desc: rules[2] }, { title: '航海志', desc: log }
        ].map(item => ({ ...item, fullWidth: true }));
        await replyWithPanel(this, {
          key: `expedition-${userId}`, title, subtitle,
          sections: buildCardGridSections([{ group: '裂谷航线', list }]),
          footer: '发 #远征 开始 出航，发 #远征 重看当前场景。'
        }, [display, title, subtitle, ...rules, log, '发 #远征 开始 出航，发 #远征 重看当前场景。'].join('\n'));
        return;
      }
      const lines = [display];
      if (action && action !== '状态') {
        const messageId = e.message_id ? String(e.message_id) : '';
        if (messageId && user.expedition?.actions?.includes(messageId)) {
          lines.push(active ? '这条指令已经处理过了。' : expeditionLog(user));
        } else {
          this.rememberMapActivityContext(user, e, display);
          lines.push(actExpedition(user, action, { day, rod: getEquippedRod(user), egg: getEasterEggEffects(user) }));
          if (messageId && (active || user.expedition?.run)) {
            user.expedition.actions = [...(user.expedition.actions || []), messageId].slice(-24);
          }
          saveFishData(data);
        }
      }
      if (user.expedition?.run) lines.push(describeExpedition(user));
      await this.reply(lines.join('\n'));
    } finally {
      this.releaseFishingLock(userId);
    }
  }

  async handleMapCommand(e) {
    const raw = String(e.msg || '').replace(/^#地图\s*/u, '').trim();
    if (raw) {
      await this.switchFishingMap(e, raw);
      return;
    }
    await this.showMaps(e);
  }

  async showMaps(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const current = this.getUserMapContext(userData);
    const harborEffect = this.getFishingHarborEffect(e.group_id);
    const health = this.getUserHealthState(userData, e.group_id, harborEffect);
    const veteran = getVeteranProgress(userData);
    const deepAvailable = canAccessMap(userData, 'abyss');
    const deepInfluence = getMapInfluence(userData, 'abyss');
    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '当前航线',
        list: [{
          badge: '当前',
          title: current.name,
          desc: current.description,
          meta: current.isAlternate ? `深海经验：${deepInfluence.label}` : '鱼塘保留原有鱼池和普通事件。',
          tone: 'active',
          fullWidth: true
        }]
      },
      {
        group: '深海生命',
        list: [{
          badge: '命',
          title: this.formatHealthText(health),
          desc: '生命值每天恢复。鱼缸和渔港等级会提高上限。',
          meta: current.isAlternate && health.current <= 0 ? '今天不能继续下潜' : '生命不足时可返回鱼塘',
          tone: health.current <= 0 ? 'warning' : 'positive',
          fullWidth: true
        }]
      },
      {
        group: '可去海域',
        list: [
          {
            badge: '岸',
            title: getMapProfile('pond').name,
            desc: getMapProfile('pond').description,
            meta: current.id === 'pond' ? '当前航线' : '可用 #地图 鱼塘 返回',
            tone: current.id === 'pond' ? 'active' : 'positive'
          },
          {
            badge: '谷',
            title: getMapProfile('abyss').name,
            desc: getMapProfile('abyss').description,
            meta: deepAvailable
              ? current.id === 'abyss' ? '当前航线' : '可用 #地图 深海裂谷 前往'
              : '完成一些钓获、鱼缸升级、放生或成就后开放。',
            tone: deepAvailable ? current.id === 'abyss' ? 'active' : 'legendary' : 'slate'
          }
        ]
      },
      {
        group: '深海经验',
        list: [{
          badge: '经',
          title: deepInfluence.label,
          desc: veteran.unlocked
            ? '鱼塘经历会给深海带来少量上鱼率和事件加成。'
            : '先在鱼塘积累一些钓获和收藏。',
          meta: deepAvailable ? '只影响深海的小幅上鱼率和事件概率。' : '暂未开放',
          tone: deepAvailable ? 'sky' : 'slate',
          fullWidth: true
        }]
      }
    ], ['lake', 'health', 'abyss', 'sky']), { badgePrefix: '图' });
    const fallback = [
      `${userDisplay}的钓鱼地图`,
      `当前航线：${current.name}`,
      '',
      `初始鱼塘：${current.id === 'pond' ? '当前' : '可返回'}`,
      `深海裂谷：${deepAvailable ? current.id === 'abyss' ? '当前' : '已开放' : '尚未开放'}`,
      this.formatHealthText(health),
      `深海经验：${deepInfluence.label}`,
      '',
      '切换：#地图 深海裂谷 / #地图 鱼塘　探索：#深海远征'
    ].join('\n');
    saveFishData(data);
    await replyWithPanel(this, {
      key: `maps-${userId}`,
      title: '钓鱼地图',
      subtitle: `当前航线：${current.name}`,
      sections,
      footer: '前往深海裂谷：#地图 深海裂谷　探索：#深海远征　返回岸边：#地图 鱼塘'
    }, fallback);
  }

  async switchFishingMap(e, keyword = '') {
    if (activeFishingUsers.has(String(e.user_id))) return this.reply(FISHING_BUSY_MESSAGE);
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    if (userData.expedition?.run) return this.reply('远征途中不能换地图。发 #远征 返航 先带回战利品。');
    this.rememberMapActivityContext(userData, e, userDisplay);
    const raw = String(keyword || '').trim();
    const mapId = /^(?:深海|深海裂谷|裂谷|abyss|deep(?:\s*sea)?)$/i.test(raw)
      ? 'abyss'
      : /^(?:鱼塘|初始鱼塘|岸边|pond|返回)$/i.test(raw)
        ? 'pond'
        : null;
    if (!mapId) {
      await this.reply(`${userDisplay}\n没有找到这条航线。可用：#地图 鱼塘 / #地图 深海裂谷`);
      return;
    }
    if (!canAccessMap(userData, mapId)) {
      await this.reply(`${userDisplay}\n深海裂谷还没有开放。先在鱼塘完成一些钓获、鱼缸升级、放生或成就。`);
      return;
    }
    const previous = getCurrentMapId(userData);
    const harborEffect = this.getFishingHarborEffect(e.group_id);
    const health = this.getUserHealthState(userData, e.group_id, harborEffect);
    let travelText = '';
    if (mapId === 'abyss' && previous !== 'abyss') {
      if (health.current <= 0) {
        await this.reply(`${userDisplay}\n你的生命值已经耗尽，今天无法再次下潜，请等每日刷新后再出航。`);
        return;
      }
      if (Number(userData.coins || 0) < DEEP_SEA_TRAVEL_COST) {
        await this.reply(`${userDisplay}\n下潜需要一笔鱼蛋航费来雇佣水手并准备生存物资，你的鱼蛋还不够。`);
        return;
      }
      userData.coins -= DEEP_SEA_TRAVEL_COST;
      travelText = '\n航费已付，水手和补给已经准备好。';
    }
    ensureMapState(userData).current = normalizeMapId(mapId);
    const visitCount = recordMapVisit(userData, mapId);
    saveFishData(data);
    const context = this.getUserMapContext(userData);
    const firstVisitText = context.isAlternate && visitCount === 1
      ? '\n裂谷灯亮了，深海航线已经开启。'
      : '';
    const previousText = previous === context.id ? '你已经在这条航线上了。' : `已切换到${context.name}。`;
    const nextHealth = this.getUserHealthState(userData, e.group_id, harborEffect);
    await this.reply(`${userDisplay}\n${previousText}${firstVisitText}${travelText}\n${context.description}\n${this.formatHealthText(nextHealth)}`);
  }

  async goToDeepSea(e) {
    await this.switchFishingMap(e, '深海裂谷');
  }

  async returnToPond(e) {
    await this.switchFishingMap(e, '鱼塘');
  }

  async showManagementHelp() {
    await replyWithPanel(this, {
      key: 'management-help-panel',
      title: '钓鱼管理',
      subtitle: '主人和群管理维护指令',
      sections: buildHelpGridSections(MANAGEMENT_HELP_GROUPS),
      footer: '#封竿 会禁用当前群的 Fish-plugin 响应，#解封竿 用于恢复。'
    }, MANAGEMENT_HELP_TEXT);
  }

  async setFishingLimit(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能设置钓鱼次数限制。');
      return;
    }
    const limit = parseInt(e.msg.match(/\d+/)[0]);
    this.config.dailyLimit = limit;
    saveConfig(this.config);
    await this.reply(`已将基础每日钓鱼次数设置为：${limit}次`);
  }

  async setDailyResetHour(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能设置钓鱼每日刷新时间。');
      return;
    }
    const hour = parseDailyResetHour(e.msg);
    if (hour === null) {
      await this.reply(`当前钓鱼每日刷新时间：${getDailyResetHour(this.config)}:00\n格式：#设置钓鱼刷新时间 6 或 #钓鱼刷新时间 06:00（24小时制，0-23）`);
      return;
    }

    this.config.dailyResetHour = hour;
    saveConfig(this.config);
    const fishingDay = getFishingDayKey(this.config);
    const world = loadWorldState();
    world.lastDailyResetDate = fishingDay;
    if (world.todaySignal?.date && world.todaySignal.date !== fishingDay) {
      world.todaySignal = null;
      ensureDailySignal(world, this.fishTypes, fishingDay);
    }
    saveWorldState(world);
    await this.reply(`已将钓鱼每日刷新时间设置为 ${hour}:00。\n当前钓鱼日：${fishingDay}\n说明：本次设置不会立刻清空今日鱼获和次数；下一个 ${hour}:00 起按新时间刷新。`);
  }

  async toggleSegmentedCastReturn(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能设置分段式返还钓鱼次数。');
      return;
    }
    const raw = String(e.msg || '').replace(/^#(?:钓鱼)?分段(?:式)?(?:返还|次数|钓鱼)?\s*/, '').trim();
    const nextValue = parseOnOffToggle(raw);
    const resetHour = getDailyResetHour(this.config);
    const statusText = getSegmentedCastReturnStatusText(this.config, Number(this.config.dailyLimit || 0), getFishingUsageOptions(this.config));
    if (nextValue === null) {
      await this.reply(`${statusText}\n格式：#钓鱼分段返还 开启 / #钓鱼分段返还 关闭\n规则：${resetHour}:00 返还1/3，${(resetHour + 6) % 24}:00 再返还1/3，${(resetHour + 12) % 24}:00 返还剩余次数，${(resetHour + SEGMENTED_CAST_RETURN_EXTRA_TICKET_HOUR) % 24}:00 后可用额外钓鱼券。`);
      return;
    }

    this.config.segmentedCastReturnEnabled = nextValue;
    saveConfig(this.config);
    const status = nextValue ? '开启' : '关闭';
    await this.reply(
      `分段式返还钓鱼次数已${status}。\n` +
      `刷新时间：${resetHour}:00\n` +
      (nextValue
        ? `返还节点：${resetHour}:00 / ${(resetHour + 6) % 24}:00 / ${(resetHour + 12) % 24}:00；${(resetHour + SEGMENTED_CAST_RETURN_EXTRA_TICKET_HOUR) % 24}:00 后可用钓鱼券。\n钓鱼极速版仍可提前消耗当天全部基础次数。`
        : '关闭后恢复为每日刷新后一次性获得全部基础次数。')
    );
  }

  async toggleDailyTicketUseLimit(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能设置钓鱼券每日使用限制。');
      return;
    }
    const raw = String(e.msg || '').replace(/^#(?:钓鱼券|额外钓鱼券)(?:使用)?(?:限制|上限)\s*/, '').trim();
    let nextValue = parseOnOffToggle(raw);
    if (/^(?:解除|解除限制|不限|无限|无上限|取消限制)$/i.test(raw.replace(/\s+/g, ''))) {
      nextValue = false;
    }
    if (nextValue === null) {
      await this.reply(`${getDailyTicketUseLimitStatusText(this.config)}\n格式：#钓鱼券使用限制 开启 / #钓鱼券使用限制 关闭\n默认开启时每人每天最多使用 10 张钓鱼券。`);
      return;
    }

    this.config.dailyTicketUseLimitEnabled = nextValue;
    this.config.dailyTicketUseLimit = 10;
    saveConfig(this.config);
    await this.reply(nextValue
      ? '钓鱼券每日使用限制已开启：每人每天最多使用 10 张钓鱼券。'
      : '钓鱼券每日使用限制已关闭：玩家可继续消耗已持有的钓鱼券。');
  }

  async checkFishingLimit(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const rod = getEquippedRod(userData);
    const limit = getDailyLimitBreakdown(this.config, userData, rod);
    const usageOptions = getFishingUsageOptions(this.config);
    const normalUsed = getTodayNormalCastUsed(userData);
    const ticketUsed = Math.min(Number(userData.todayExtraUsed || 0), Number(userData.today?.count || 0));
    const easterEggSourceText = limit.easterEggBonus > 0 ? ' + 彩蛋效果（已计入）' : '';
    await this.reply(
      `你的每日基础钓鱼次数：${limit.total}次\n` +
      `今日已用：${getFishingLimitText(this.config, userData, rod, usageOptions)}\n` +
      `来源：全局基础${limit.base} + 鱼缸${limit.tankBonus} + 成就${limit.achievementBonus} + 鱼竿${limit.rodBonus}${easterEggSourceText}\n` +
      `${getSegmentedCastReturnStatusText(this.config, limit.total, usageOptions)}\n` +
      `钓鱼券：今日已用${ticketUsed}张，剩余${Number(userData.tickets || 0)}张\n` +
      `说明：鱼缸每升1级，玩家本人永久额外+${TANK_UPGRADE_EXTRA_CASTS}竿，最高 ${MAX_TANK_LEVEL} 级、容量 ${MAX_TANK_CAPACITY} 格；钓鱼券只记录为额外竿，不会占用鱼缸升级后新增的基础次数。`
    );
  }

  async resetFishingCount(e) {
    if (!this.hasManagePermission(e)) {
      await this.reply('只有主人或管理员才能重置钓鱼次数。');
      return;
    }

    const data = this.loadData();
    if (/全体|全部/.test(e.msg)) {
      let resetCount = 0;
      for (const userId in data) {
        normalizeUserData(data[userId]);
        if (data[userId].today.count !== 0) resetCount++;
        data[userId].today.count = 0;
        data[userId].todayExtraUsed = 0;
      }
      saveFishData(data);
      await this.reply(`已重置 ${resetCount} 名用户今天的钓鱼次数。\n说明：只重置今日已用次数，不清空今日鱼获。`);
      return;
    }

    const targetUserId = this.getResetTargetUserId(e);
    if (!targetUserId) {
      await this.reply('请指定要重置的人。\n例如：#重置钓鱼次数 @某人\n或：#重置钓鱼次数 123456789\n或：#重置钓鱼次数 全体');
      return;
    }

    const userData = this.getOrCreateUser(data, targetUserId);
    const targetDisplay = getDisplayNameForUser(e, targetUserId);
    const oldCount = userData.today.count;
    userData.today.count = 0;
    userData.todayExtraUsed = 0;
    saveFishData(data);
    await this.reply(`已重置 ${targetDisplay} 今天的钓鱼次数：${oldCount} -> 0\n说明：只重置今日已用次数，不清空今日鱼获。`);
  }

  async addBait(e) {
    const userId = String(e.user_id);
    const senderDisplay = getSenderGroupDisplayName(e);

    let baitContent = '';
    let baitDisplayText = '一份窝料';
    let baitType = 'text';
    let actionText = '';
    let bonusRate = 0;
    if (e.at) {
      const targetUserId = Array.isArray(e.at) ? e.at[0] : e.at;
      const targetDisplay = await getSafeGroupMemberDisplayNameAsync(e, targetUserId);
      baitContent = `群友(${targetDisplay})`;
      baitDisplayText = `群友${targetDisplay}`;
      baitType = 'user';
      actionText = `【${senderDisplay}】将群友【${targetDisplay}】丢下去打了窝`;
      bonusRate = (Math.random() * 30 - 15) / 100;
    } else {
      const match = e.msg.match(/#打窝\s+(.+)/);
      if (!match || !match[1]) {
        await this.reply('请输入打窝内容或@一个群友。\n例如：#打窝 玉米粒\n或：#打窝 @某人');
        return;
      }
      baitContent = match[1].trim();
      baitDisplayText = baitContent;
      actionText = `【${senderDisplay}】将${baitContent}丢下去打了窝`;
      bonusRate = (Math.random() * 14 - 7) / 100;
    }

    this.ensureDailyResetIfNeeded();
    const baitData = loadBaitData();
    if (baitData[userId]?.todayUsed) return this.reply('今天已经打过窝了，明天再来吧。');
    baitData[userId] = {
      todayUsed: true,
      remainingCasts: 2,
      bonusRate,
      baitContent,
      baitDisplayText,
      baitType
    };
    saveBaitData(baitData);

    const ratePercent = (bonusRate * 100).toFixed(1);
    const effectMsg = bonusRate > 0
      ? `看起来效果不错，上鱼率增加${ratePercent}%`
      : bonusRate < 0
        ? `这窝子味道有点怪，上鱼率降低${Math.abs(ratePercent)}%`
        : '效果一般，上鱼率没有变化';
    await this.reply(`${actionText}。\n${effectMsg}\n效果将持续2竿钓鱼。`);
  }

  async handleSpecialFishEvent(fish, mapContext = null) {
    const rarity = fish.rarity;
    if (rarity !== 'epic' && rarity !== 'legendary' && rarity !== EASTER_EGG_RARITY) return;

    const context = mapContext || this.getUserMapContext(null, fish.mapId);
    const mapMessages = context.specialMessages?.[rarity];
    const fishMessages = context.specialMessagesByFish?.[rarity]?.[fish.name];
    const introMessages = fishMessages?.intro
      ? [fishMessages.intro]
      : context.isAlternate && Array.isArray(mapMessages) && mapMessages.length
        ? mapMessages
        : epicMessages;

    await this.reply(introMessages[Math.floor(Math.random() * introMessages.length)]);
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 3000) + 1200));

    if (rarity === 'legendary' || rarity === EASTER_EGG_RARITY) {
      const legendaryMessage = rarity === EASTER_EGG_RARITY
        ? context.isAlternate
          ? fishMessages?.reveal || '探照灯照亮鱼身，周围海水仍在缓慢翻涌。'
          : defaultLegendaryMessage
        : context.isAlternate
          ? fishMessages?.reveal || mapMessages?.[Math.min(1, Math.max(0, mapMessages.length - 1))] || defaultLegendaryMessage
          : (legendaryMessages[fish.name] || defaultLegendaryMessage);
      await this.reply(legendaryMessage);
      await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 2000) + 1500));
    }
    if (rarity === EASTER_EGG_RARITY) {
      await this.reply(context.isAlternate
        ? fishMessages?.collection || `海图已记录 ${fish.name} 的航迹，已加入彩蛋收藏。`
        : (mysteryMessages[fish.name] || defaultMysteryMessage));
      await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 1500) + 1000));
    }
  }

  async handleDeepSeaEscapePerformance(fish, mapContext = null) {
    if (!fish || !mapContext?.isAlternate) return null;
    const performance = getDeepSeaEscapePerformance(fish);
    await this.reply(performance.intro);
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 1200) + 800));
    await this.reply(performance.reveal);
    return performance;
  }

  formatDeepSeaEscapeSummary(fish, mapContext = null) {
    if (!fish || !mapContext?.isAlternate) return '';
    const performance = getDeepSeaEscapePerformance(fish);
    return `[深海逃脱] ${performance.intro} ${performance.reveal}`;
  }

  getRandomFailResult(userId, groupId, e, rod = null, options = {}) {
    const mapContext = options.mapContext || this.getUserMapContext(options.userData, options.mapId);
    const trashItems = mapContext.trashItems || this.trashItems;
    const randomEvents = mapContext.randomEvents || this.randomEvents;
    const lostItemEvents = mapContext.lostItemEvents || this.lostItemEvents;
    const lostItems = options.lostItemsData || loadLostItems();
    const persistLostItems = () => {
      if (options.autoSaveLostItems !== false) saveLostItems(lostItems);
    };
    const buildTrashFailResult = () => {
      const trashItem = trashItems[Math.floor(Math.random() * trashItems.length)];
      const messageTemplate = trashCatchMessages[Math.floor(Math.random() * trashCatchMessages.length)];
      return {
        type: 'trash',
        message: fillMessageTemplate(messageTemplate, { item: trashItem })
      };
    };

    if (Math.random() < EMPTY_HOOK_FAIL_RATE) {
      return {
        type: 'empty_hook',
        message: emptyHookMessages[Math.floor(Math.random() * emptyHookMessages.length)]
      };
    }

    const failRoll = Math.random();
    const groupLostItems = Array.isArray(lostItems[groupId]) ? lostItems[groupId] : [];
    const lostEventThreshold = FAIL_LOST_EVENT_POST_EMPTY_RATE;
    const lostItemThreshold = lostEventThreshold + FAIL_LOST_ITEM_POST_EMPTY_RATE;
    const trashThreshold = lostItemThreshold + FAIL_TRASH_POST_EMPTY_RATE;
    const xianyuTrashThreshold = trashThreshold + (hasActiveXianyuEffect(options.userData) ? XIANYU_RANDOM_FAIL_TO_TRASH_RATE / POST_EMPTY_FAIL_RANGE : 0);
    const randomEventThreshold = xianyuTrashThreshold + FAIL_RANDOM_EVENT_POST_EMPTY_RATE;

    if (failRoll < lostEventThreshold) {
      const lostEvent = lostItemEvents[Math.floor(Math.random() * lostItemEvents.length)];
      if (!lostItems[groupId]) lostItems[groupId] = [];
      lostItems[groupId].push({
        ownerId: userId,
        ownerName: e.sender?.card || e.sender?.nickname || userId,
        itemName: lostEvent.itemName,
        timestamp: getNowTimestamp()
      });
      persistLostItems();
      return {
        type: 'lost_event',
        message: lostEvent.message
      };
    }

    if (failRoll < lostItemThreshold) {
      if (!groupLostItems.length) {
        return buildTrashFailResult();
      }
      const randomIndex = Math.floor(Math.random() * groupLostItems.length);
      const foundItem = groupLostItems[randomIndex];
      groupLostItems.splice(randomIndex, 1);
      if (groupLostItems.length === 0) delete lostItems[groupId];
      persistLostItems();
      const messageTemplate = lostItemRecoverMessages[Math.floor(Math.random() * lostItemRecoverMessages.length)];
      return {
        type: 'lost_item',
        itemName: foundItem.itemName,
        message: fillMessageTemplate(messageTemplate, {
          ...foundItem,
          ownerName: getSafeLostItemOwnerName(e, foundItem),
          ownerId: ''
        })
      };
    }

    if (failRoll < trashThreshold) {
      return buildTrashFailResult();
    }

    if (failRoll < xianyuTrashThreshold) {
      const result = buildTrashFailResult();
      result.xianyuConvertedFromRandomFail = true;
      return result;
    }

    if (failRoll < randomEventThreshold) {
      const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
      if (typeof event === 'object') {
        return {
          type: 'map_event',
          event,
          mapId: mapContext.id,
          message: event.message || '深处的潮声把这一口鱼带走了。'
        };
      }
      return {
        type: 'random_event',
        message: event
      };
    }

    const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
    if (typeof event === 'object') {
      return {
        type: 'map_event',
        event,
        mapId: mapContext.id,
        message: event.message || '深处的潮声把这一口鱼带走了。'
      };
    }
    return {
      type: 'random_event',
      message: event
    };
  }

  applyXianyuRecycle(data, catcherUserId, e, reward) {
    const catcherData = data?.[catcherUserId];
    if (!catcherData) return null;
    normalizeUserData(catcherData);
    if (!hasActiveXianyuEffect(catcherData)) return null;
    catcherData.coins = Number(catcherData.coins || 0) + reward;

    return {
      ownerUserId: catcherUserId,
      ownerDisplay: getDisplayNameForUser(e, catcherUserId) || catcherUserId,
      reward
    };
  }

  applyXianyuFailRecycleMessage(data, failResult, catcherUserId, e) {
    if (!failResult || !['trash', 'lost_item'].includes(failResult.type)) return null;
    const reward = failResult.type === 'lost_item'
      ? rollXianyuLostItemRecycleReward()
      : rollXianyuRecycleReward();
    const recycleResult = this.applyXianyuRecycle(data, catcherUserId, e, reward);
    if (!recycleResult) return null;
    const targetText = failResult.type === 'lost_item'
      ? `捞到的${failResult.itemName || '失物'}`
      : '这件杂物';
    failResult.message += `\n[闲鱼回收] 你装备的闲鱼顺手把${targetText}回收了，到账 ${recycleResult.reward} 鱼蛋。`;
    return recycleResult;
  }

  saveCaughtFish(userId, fish) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, userId);
    const result = this.addCaughtFishToUser(userData, fish);
    saveFishData(data);
    return result;
  }

  addCaughtFishToUser(userData, fish, options = {}) {
    const { specialRodEffect, ...fishData } = fish || {};
    const fishWithTimestamp = { ...fishData, timestamp: getNowTimestamp() };
    ensureFishId(fishWithTimestamp);
    userData.today.fish.push(fishWithTimestamp);
    userData.today.catches = Number(userData.today.catches || 0) + 1;
    if (fishWithTimestamp.mapId) recordMapCatch(userData, fishWithTimestamp, fishWithTimestamp.mapId);
    const seasonalResult = recordSeasonalFishCatch(userData, fishWithTimestamp, {
      dateKey: options.dateKey || getFishingDayKey(this.config),
      fishTypesMap: this.fishTypes
    });
    addFishHistory(userData, fishWithTimestamp);
    let tankResult = addFishToTank(userData, fishWithTimestamp, { autoSellReplacedFish: true });
    let tankUpdateMsg = tankResult.message;

    if (fishWithTimestamp.rarity === EASTER_EGG_RARITY) {
      userData.everCaughtEasterEgg = true;
      const unlockResult = unlockEasterEgg(userData, fishWithTimestamp.name);
      tankResult = { ...tankResult, unlockResult };
      if (unlockResult.added) {
        tankUpdateMsg += unlockResult.activeAssigned
          ? `\n这是你收集到的第一条彩蛋鱼，当前生效：${describeEasterEggEffects(userData)}。`
          : `\n已收录到彩蛋收藏。当前生效：${describeEasterEggEffects(userData)}。如需切换，请使用 #切换彩蛋 ${fishWithTimestamp.name}`;
      }
    }
    userData.hasEasterEgg = getOwnedEasterEggCollection(userData).length > 0;

    return { fishWithTimestamp, tankUpdateMsg, tankResult, seasonalResult };
  }

  applySpecialRodCatchEffect(userData, fish, options = {}) {
    const effect = fish?.specialRodEffect;
    if (!effect?.targetHit) return { message: '', rewardCoins: 0, suppressExtraCoinBonuses: false };
    const rewardCoins = getGoldHumbleSpecialRewardCoins(effect);
    if (rewardCoins > 0) {
      userData.coins = Number(userData.coins || 0) + rewardCoins;
    }
    const targetText = effect.targetType === 'rarity'
      ? effect.targetName
      : `目标 ${effect.targetName}`;
    const message = options.compact
      ? `${effect.rodName}：命中${targetText}，+${rewardCoins}鱼蛋${effect.suppressExtraCoinBonuses ? '，其它额外鱼蛋不叠加' : ''}`
      : `\n[${effect.rodName}] 金线确认命中${targetText}，奖励 ${rewardCoins} 鱼蛋。`;
    return {
      message,
      rewardCoins,
      suppressExtraCoinBonuses: Boolean(effect.suppressExtraCoinBonuses)
    };
  }

  async playDuanwuQuyuanPerformance() {
    await this.reply(epicMessages[Math.floor(Math.random() * epicMessages.length)]);
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 3000) + 1200));
    await this.reply('水面忽然安静下来，粽叶香气沿着鱼线往深处沉去。像是有什么不属于鱼群的东西，正从江心慢慢回头。');
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 2000) + 1500));
  }

  async playDuanwuEasterEggGiftPerformance(fish) {
    await this.reply('江心忽然有一缕五色线绕上鱼钩，屈原的诗魂抬手一指，粽叶水纹里游出一尾只在端午现身的鱼影。');
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 1500) + 1000));
    await this.handleSpecialFishEvent(fish);
  }

  applyDuanwuEasterEggGift(userData) {
    const fishName = getDuanwuEasterEggGiftFishName();
    const fish = createFishByName(this.fishTypes, fishName, EASTER_EGG_RARITY);
    if (!fish) return null;
    const { fishWithTimestamp, tankUpdateMsg, tankResult } = this.addCaughtFishToUser(userData, fish);
    return {
      fish,
      fishWithTimestamp,
      tankUpdateMsg,
      tankResult,
      compactText: `屈原赠送：${fishWithTimestamp.name}`,
      resultText:
        `[端午彩蛋] 屈原把五色线轻轻系在鱼钩上，江面随之一亮。\n` +
        `你顺势提竿，额外钓到了一条 ${fishWithTimestamp.rarity} 鱼：${fishWithTimestamp.name}\n` +
        `长度：${fishWithTimestamp.length}cm，重量：${fishWithTimestamp.weight}kg${tankUpdateMsg}`
    };
  }

  createFastFishingSummary(rod) {
    return {
      rodName: rod.name,
      casts: 0,
      catches: 0,
      misses: 0,
      rescued: 0,
      ticketCasts: 0,
      coinGain: 0,
      fishballReward: 0,
      healthDamage: 0,
      healthCurrent: 0,
      healthMax: 0,
      signalHits: 0,
      stamps: 0,
      runCasts: 0,
      runStarted: false,
      floatUnlocks: [],
      duanwuEvents: 0,
      duanwuCoins: 0,
      specialEffects: [],
      tankAdded: 0,
      tankReplaced: 0,
      autoSellCoins: 0,
      manualBaitCasts: 0,
      baitUses: {},
      rarityCounts: {},
      failTypes: {},
      fishByName: new Map(),
      notableFish: [],
      achievements: new Set()
    };
  }

  recordFastAchievementUnlocks(summary, unlocked) {
    for (const item of unlocked || []) {
      if (item.newlyUnlocked) summary.achievements.add(`解锁 ${item.name}`);
      if (item.rewardDelivered) summary.achievements.add(`${item.name} · ${item.rewardText}`);
    }
  }

  recordFastFish(summary, fish) {
    summary.rarityCounts[fish.rarity] = (summary.rarityCounts[fish.rarity] || 0) + 1;
    const key = `${fish.rarity}:${fish.name}`;
    const current = summary.fishByName.get(key) || {
      name: fish.name,
      rarity: fish.rarity,
      count: 0,
      bestFish: fish,
      bestScore: this.getFishKingScore(fish)
    };
    current.count += 1;
    const score = this.getFishKingScore(fish);
    if (score > current.bestScore) {
      current.bestFish = fish;
      current.bestScore = score;
    }
    summary.fishByName.set(key, current);

    if (fish.rarity === 'epic' || fish.rarity === 'legendary' || fish.rarity === EASTER_EGG_RARITY) {
      summary.notableFish.push(fish);
    }
  }

  buildCollectionPanel(userData) {
    const mapContext = this.getUserMapContext(userData);
    const visibleRarities = getVisibleCollectionRarities();
    const collectedNames = getCollectedNames(userData, mapContext.id);
    const collectionFishTypes = {};
    for (const rarity of visibleRarities) {
      collectionFishTypes[rarity] = ((mapContext.fishTypes || this.fishTypes)[rarity] || [])
        .filter(fish => !fish.seasonal);
    }
    const visibleSpeciesNames = new Set(Object.values(collectionFishTypes).flat().map(fish => fish.name));
    const totalSpecies = visibleRarities.reduce((sum, rarity) => sum + (collectionFishTypes[rarity] || []).length, 0);
    const collectedCount = [...collectedNames].filter(name => visibleSpeciesNames.has(name)).length;
    const progress = totalSpecies === 0 ? 0 : ((collectedCount / totalSpecies) * 100).toFixed(1);
    const stats = getCollectionStats(userData, collectionFishTypes, visibleRarities, collectedNames);
    const sections = [];

    for (const rarity of visibleRarities) {
      const theme = COLLECTION_RARITY_THEMES[rarity] || COLLECTION_RARITY_THEMES.common;
      const species = collectionFishTypes[rarity] || [];
      const chips = species.map(fish => {
        const owned = collectedNames.has(fish.name);
        const className = owned ? 'collection-chip owned' : 'collection-chip';
        const hiddenSpecial = !owned && (rarity === 'legendary' || rarity === EASTER_EGG_RARITY);
        const chipText = hiddenSpecial
          ? (rarity === 'legendary' ? '未现身的传说' : '未揭晓的彩蛋')
          : fish.name;
        const style = owned
          ? `--chip-bg:${theme.chipBg};--chip-border:${theme.chipBorder};--chip-color:${theme.ownedTextColor || theme.textColor};--chip-shadow:${theme.accentSoft};`
          : '';
        return `<span class="${className}" style="${style}">${escapePanelHtml(chipText)}</span>`;
      }).join('');

      sections.push({
        type: 'collection',
        title: `${rarityLabel(rarity)} ${stats[rarity].owned}/${stats[rarity].total}`,
        titleStyle: `--collection-accent:${theme.accent};--collection-accent-soft:${theme.accentSoft};--collection-text:${theme.textColor};`,
        html: `<div class="collection-group">${chips}</div>`
      });
    }

    let missingCount = 0;
    for (const rarity of [...visibleRarities].reverse()) {
      for (const fish of collectionFishTypes[rarity] || []) {
        if (!collectedNames.has(fish.name)) {
          missingCount += 1;
        }
      }
    }

    const footer = missingCount > 0
      ? `还缺 ${missingCount} 种 | 继续钓鱼，补齐剩余图鉴。`
      : '你已经集齐当前所有可展示鱼种。';

    const fallbackLines = [
      `${mapContext.name}图鉴`,
      `已收集：${collectedCount}/${totalSpecies} 种（${progress}%）`
    ];
    for (const rarity of visibleRarities) {
      fallbackLines.push(`${rarityLabel(rarity)}：${stats[rarity].owned}/${stats[rarity].total}`);
      const owned = [];
      const missing = [];
      for (const fish of collectionFishTypes[rarity] || []) {
        (collectedNames.has(fish.name) ? owned : missing).push(fish.name);
      }
      fallbackLines.push(`已收集：${owned.join('、') || '暂无'}`);
      if (rarity === 'legendary' || rarity === EASTER_EGG_RARITY) {
        fallbackLines.push(`未收集：${missing.length > 0 ? `还有 ${missing.length} 条未揭晓` : '已集齐'}`);
      } else {
        fallbackLines.push(`未收集：${missing.join('、') || '已集齐'}`);
      }
      fallbackLines.push('');
    }

    return {
      panel: {
        key: `collection-${getNowTimestamp()}`,
        title: `${mapContext.name}图鉴`,
        subtitle: `当前航线 ${mapContext.name} | 已收集 ${collectedCount}/${totalSpecies} 种 | 完成度 ${progress}%`,
        sections,
        footer
      },
      fallback: fallbackLines.join('\n').trim()
    };
  }

  buildSeasonalFishPanel(userData, dateKey = getFishingDayKey(this.config)) {
    const season = getActiveSeason(dateKey);
    if (!season) {
      return {
        panel: {
          key: `seasonal-fish-empty-${getNowTimestamp()}`,
          title: '赛季鱼',
          subtitle: '当前没有进行中的赛季',
          sections: [{
            type: 'help-grid',
            title: '赛季状态',
            html: '<div class="help-grid"><div class="help-grid-row"><div class="help-grid-item help-grid-item-note"><div class="help-grid-item-title">潮汐休整中</div><div class="help-grid-item-desc">新的限定鱼会在活动开始后出现在钓鱼池。</div></div><div class="help-grid-item help-grid-item-empty" aria-hidden="true"></div></div></div>'
          }],
          footer: '当前只展示正在进行的赛季，不预告后续活动。'
        },
        fallback: '赛季鱼\n当前没有进行中的赛季。\n新的限定鱼会在活动开始后出现。'
      };
    }

    const progress = getSeasonProgress(userData, this.fishTypes, season.id, dateKey);
    const byRarity = new Map();
    for (const fish of progress.fishList) {
      if (!byRarity.has(fish.rarity)) byRarity.set(fish.rarity, []);
      byRarity.get(fish.rarity).push(fish);
    }
    const summaryGroups = applyGroupThemes([{
      group: '当前赛季',
      list: [
        { badge: '季', title: season.name, desc: season.description, meta: `${season.startDate} 至 ${season.endDateExclusive}`, tone: 'active', fullWidth: true },
        { badge: '进度', title: `${progress.ownedCount}/${progress.totalCount} 种`, desc: '个人赛季图鉴完成度', meta: `${progress.progress.toFixed(1)}%`, tone: progress.ownedCount === progress.totalCount ? 'positive' : 'note' },
        ...(progress.completionReward ? [{ badge: '约', title: '赛季潮约', desc: '首次集齐本赛季限定鱼可领 1 次免费祈愿', meta: progress.rewardClaimed ? '已领取' : progress.ownedCount === progress.totalCount ? '已达成' : '集齐后领取', tone: progress.rewardClaimed ? 'positive' : 'sky' }] : []),
        { badge: '漂', title: SEASON_FLOATS[season.id].name, desc: '集齐永久解锁专属抛竿演出，使用 #浮漂 查看', meta: userData.seasonFloats?.includes(season.id) ? '已入藏' : '待集齐', tone: 'sky' }
      ]
    }], ['sea']);
    const sections = buildCardGridSections(summaryGroups, { badgePrefix: '季' });
    const fallbackLines = [
      '赛季鱼',
      `${season.name}：${season.startDate} 至 ${season.endDateExclusive}`,
      season.description,
      `收集进度：${progress.ownedCount}/${progress.totalCount}（${progress.progress.toFixed(1)}%）`,
      `永久浮漂「${SEASON_FLOATS[season.id].name}」${userData.seasonFloats?.includes(season.id) ? '已入藏' : '集齐后解锁'}，发送 #浮漂 查看`,
      ...(progress.completionReward ? [`赛季潮约：${progress.rewardClaimed ? '已领取免费祈愿' : progress.ownedCount === progress.totalCount ? '已达成，待结算' : '集齐本赛季限定鱼可领1次免费祈愿'}`] : []),
      ''
    ];

    for (const rarity of RARITY_ORDER) {
      const fishList = byRarity.get(rarity) || [];
      if (!fishList.length) continue;
      const theme = COLLECTION_RARITY_THEMES[rarity] || COLLECTION_RARITY_THEMES.common;
      const chips = fishList.map(fish => {
        const owned = progress.owned.has(fish.name);
        const style = owned
          ? `--chip-bg:${theme.chipBg};--chip-border:${theme.chipBorder};--chip-color:${theme.ownedTextColor || theme.textColor};--chip-shadow:${theme.accentSoft};`
          : '';
        return `<span class="collection-chip${owned ? ' owned' : ''}" style="${style}">${escapePanelHtml(owned ? fish.name : '未集·' + fish.name)}</span>`;
      }).join('');
      sections.push({
        type: 'collection',
        title: `${rarityLabel(rarity)} ${fishList.filter(fish => progress.owned.has(fish.name)).length}/${fishList.length}`,
        titleStyle: `--collection-accent:${theme.accent};--collection-accent-soft:${theme.accentSoft};--collection-text:${theme.textColor};`,
        html: `<div class="collection-group">${chips}</div>`
      });
      fallbackLines.push(`${rarityLabel(rarity)}：${fishList.map(fish => `${progress.owned.has(fish.name) ? '已收集' : '未收集'} ${fish.name}`).join('、')}`);
    }

    return {
      panel: {
        key: `seasonal-fish-${season.id}-${getNowTimestamp()}`,
        title: '赛季鱼',
        subtitle: `${season.name} | 已收集 ${progress.ownedCount}/${progress.totalCount} 种`,
        sections,
        footer: progress.ownedCount === progress.totalCount
          ? '本赛季图鉴已集齐。'
          : `还差 ${progress.totalCount - progress.ownedCount} 种；当前面板只展示正在进行的赛季。`
      },
      fallback: fallbackLines.join('\n')
    };
  }

  buildHistoricalSeasonalFishPanel(userData, dateKey = getFishingDayKey(this.config)) {
    const seasons = getHistoricalSeasons(dateKey);
    if (!seasons.length) {
      return {
        panel: {
          key: `historical-seasonal-fish-empty-${getNowTimestamp()}`,
          title: '历史赛季鱼',
          subtitle: '暂时没有已经结束的赛季',
          sections: [{
            type: 'help-grid',
            title: '历史记录',
            html: '<div class="help-grid"><div class="help-grid-row"><div class="help-grid-item help-grid-item-note"><div class="help-grid-item-title">还没有历史赛季</div><div class="help-grid-item-desc">赛季结束后，限定鱼会自动归档到这里。</div></div><div class="help-grid-item help-grid-item-empty" aria-hidden="true"></div></div></div>'
          }],
          footer: '这里只展示已经结束或已归档的赛季，不展示未来赛季。'
        },
        fallback: '历史赛季鱼\n暂时没有已经结束的赛季。'
      };
    }

    const sections = [];
    const rerunTip = `持有 ${userData.tideStamps || 0} 潮印，使用 #赛季复刻 补齐缺鱼，集齐可得永久浮漂。`;
    const fallbackLines = ['历史赛季鱼', rerunTip];
    for (const season of seasons) {
      const progress = getSeasonProgress(userData, this.fishTypes, season.id, dateKey);
      if (!progress || progress.totalCount <= 0) continue;
      const periodLabel = season.historyLabel || `${season.startDate} 至 ${season.endDateExclusive}`;
      const floatText = `永久浮漂「${SEASON_FLOATS[season.id].name}」${userData.seasonFloats?.includes(season.id) ? '已入藏' : '待集齐'}`;
      const seasonGroups = applyGroupThemes([{
        group: season.name,
        list: [
          { badge: '史', title: season.name, desc: season.description, meta: periodLabel, tone: 'note', fullWidth: true },
          { badge: '进度', title: `${progress.ownedCount}/${progress.totalCount} 种`, desc: floatText, meta: `${progress.progress.toFixed(1)}%`, tone: progress.ownedCount === progress.totalCount ? 'positive' : 'sky' }
        ]
      }], ['history']);
      sections.push(...buildCardGridSections(seasonGroups, { badgePrefix: '史' }));
      fallbackLines.push('', `${season.name}：${periodLabel}，${progress.ownedCount}/${progress.totalCount}（${progress.progress.toFixed(1)}%）`);
      fallbackLines.push(floatText);

      const byRarity = new Map();
      for (const fish of progress.fishList) {
        if (!byRarity.has(fish.rarity)) byRarity.set(fish.rarity, []);
        byRarity.get(fish.rarity).push(fish);
      }
      for (const rarity of RARITY_ORDER) {
        const fishList = byRarity.get(rarity) || [];
        if (!fishList.length) continue;
        const theme = COLLECTION_RARITY_THEMES[rarity] || COLLECTION_RARITY_THEMES.common;
        const chips = fishList.map(fish => {
          const owned = progress.owned.has(fish.name);
          const style = owned
            ? `--chip-bg:${theme.chipBg};--chip-border:${theme.chipBorder};--chip-color:${theme.ownedTextColor || theme.textColor};--chip-shadow:${theme.accentSoft};`
            : '';
          return `<span class="collection-chip${owned ? ' owned' : ''}" style="${style}">${escapePanelHtml(owned ? fish.name : '未收集')}</span>`;
        }).join('');
        sections.push({
          type: 'collection',
          title: `${season.name} · ${rarityLabel(rarity)} ${fishList.filter(fish => progress.owned.has(fish.name)).length}/${fishList.length}`,
          titleStyle: `--collection-accent:${theme.accent};--collection-accent-soft:${theme.accentSoft};--collection-text:${theme.textColor};`,
          html: `<div class="collection-group">${chips}</div>`
        });
        fallbackLines.push(`${rarityLabel(rarity)}：${fishList.map(fish => `${progress.owned.has(fish.name) ? '已收集' : '未收集'} ${fish.name}`).join('、')}`);
      }
    }

    if (!sections.length) {
      return {
        panel: {
          key: `historical-seasonal-fish-empty-${getNowTimestamp()}`,
          title: '历史赛季鱼',
          subtitle: '暂无可展示的历史赛季鱼',
          sections: [],
          footer: '这里只展示已经结束或已归档的赛季，不展示未来赛季。'
        },
        fallback: '历史赛季鱼\n暂无可展示的历史赛季鱼。'
      };
    }

    return {
      panel: {
        key: `historical-seasonal-fish-${getNowTimestamp()}`,
        title: '历史赛季鱼',
        subtitle: `已归档 ${seasons.length} 个赛季 | 不展示未来赛季`,
        sections,
        footer: rerunTip
      },
      fallback: fallbackLines.join('\n')
    };
  }

  buildHarborPanel(e, worldState, groupId, options = {}) {
    const harbor = ensureHarborState(worldState, groupId);
    const effect = getHarborEffect(worldState, groupId);
    const nextLevel = getNextHarborLevel(effect.level);
    const extensionDays = Math.round(HARBOR_BUFF_EXTENSION_MS / (24 * 60 * 60 * 1000));
    const maxDurationDays = Math.round(HARBOR_BUFF_MAX_DURATION_MS / (24 * 60 * 60 * 1000));
    const permanentText = formatHarborEffectSummary(effect.baseEffect);
    const prosperityText = formatHarborEffectSummary(effect.prosperityEffect);
    const totalEffectText = formatHarborEffectSummary(effect);
    const contributorList = Object.entries(harbor.contributors || {})
      .sort(([, left], [, right]) => Number(right.coins || 0) + Number(right.fishPoints || 0) - Number(left.coins || 0) - Number(left.fishPoints || 0))
      .slice(0, 5);
    const effectText = effect.active
      ? `当前总收益：${totalEffectText}`
      : `常驻收益：${permanentText}`;
    const notice = String(options.notice || '').trim();
    const groups = applyGroupThemes([
      {
        group: '渔港状态',
        list: [
          ...(notice ? [{ badge: '新', title: '建设记录', desc: notice, tone: 'positive', fullWidth: true }] : []),
          { badge: '港', title: `${effect.name} Lv.${effect.level}`, desc: getHarborProgressText(harbor), meta: `常驻：${permanentText}`, tone: effect.level > 0 ? 'active' : 'note', fullWidth: true },
          {
            badge: '繁荣',
            title: effect.active ? '港区繁荣中' : '常驻收益仍生效',
            desc: effect.active ? `繁荣额外：${prosperityText}` : `繁荣待激活，激活后额外：${prosperityText}`,
            meta: formatHarborBuffRemaining(harbor),
            tone: effect.active ? 'positive' : 'note'
          },
          ...(nextLevel ? [{
            badge: '升级',
            title: `下一级：${nextLevel.name}`,
            desc: `升级后常驻：${formatHarborEffectSummary(nextLevel)}`,
            meta: `需要累计 ${nextLevel.requiredPoints} 建设值`,
            tone: 'gold'
          }] : []),
        ]
      },
      {
        group: '如何建设',
        list: [
          {
            badge: '捐蛋',
            title: `#渔港建设 ${HARBOR_BUFF_DONATION_THRESHOLD}`,
            desc: `捐出鱼蛋并获得等量建设值；别名：#渔港捐蛋 ${HARBOR_BUFF_DONATION_THRESHOLD}`,
            meta: `单次每满 ${HARBOR_BUFF_DONATION_THRESHOLD} 鱼蛋续 ${extensionDays} 天繁荣 Buff，最长保留 ${maxDurationDays} 天`,
            tone: 'sky'
          },
          {
            badge: '捐鱼',
            title: '#渔港捐鱼 1 / #渔港捐鱼 虹鳟2',
            desc: '先发送 #查看鱼缸，使用面板里的鱼缸序号；也可按鱼名和同名顺序捐赠。',
            meta: '捐鱼只增加建设值，不延长繁荣 Buff；锁定鱼和彩蛋鱼不能捐。',
            tone: 'active'
          },
          {
            badge: '换算',
            title: '捐鱼建设值',
            desc: HARBOR_FISH_POINT_TEXT,
            meta: '鱼会从鱼缸和今日鱼获中移除，捐赠前请确认鱼缸序号。',
            tone: 'note',
            fullWidth: true
          }
        ]
      },
      {
        group: '贡献榜',
        list: contributorList.length
          ? contributorList.map(([userId, contributor], index) => ({
            badge: `#${index + 1}`,
            title: getDisplayNameForUser(e, userId),
            desc: `贡献 ${Number(contributor.coins || 0) + Number(contributor.fishPoints || 0)} 建设值`,
            meta: `鱼蛋 ${Number(contributor.coins || 0)} | 鱼 ${Number(contributor.fishPoints || 0)}`,
            tone: index === 0 ? 'positive' : 'note'
          }))
          : [{ badge: '空', title: '暂无贡献记录', desc: '成为第一个建设渔港的钓友吧。', tone: 'note', fullWidth: true }]
      }
    ], ['harbor', 'sky', 'slate']);
    const sections = buildCardGridSections(groups, { badgePrefix: '港' });
    const fallback = [
      `本群渔港：${effect.name} Lv.${effect.level}`,
      ...(notice ? [`建设记录：${notice}`] : []),
      getHarborProgressText(harbor),
      `常驻加成：${permanentText}`,
      `繁荣加成：${prosperityText}`,
      `当前状态：${effectText}`,
      `繁荣时间：${formatHarborBuffRemaining(harbor)}`,
      '',
      '建设指令：',
      `捐鱼蛋：#渔港建设 ${HARBOR_BUFF_DONATION_THRESHOLD} / #渔港捐蛋 ${HARBOR_BUFF_DONATION_THRESHOLD}`,
      '捐鱼：先用 #查看鱼缸 确认序号，再发送 #渔港捐鱼 1；也可用 #渔港捐鱼 虹鳟2',
      `捐鱼建设值：${HARBOR_FISH_POINT_TEXT}`,
      '锁定鱼和彩蛋鱼不能捐；捐鱼不延长繁荣 Buff。',
      '',
      '贡献榜：',
      ...(contributorList.length
        ? contributorList.map(([userId, contributor], index) => `${index + 1}. ${getDisplayNameForUser(e, userId)}：${Number(contributor.coins || 0) + Number(contributor.fishPoints || 0)}建设值`)
        : ['暂无贡献记录'])
    ];
    return {
      panel: {
        key: `harbor-${groupId}-${getNowTimestamp()}`,
        title: '群渔港',
        subtitle: `${effect.name} | ${effect.active ? formatHarborBuffRemaining(harbor) : '等级加成常驻生效'}`,
        sections,
        footer: `捐鱼先用 #查看鱼缸 确认序号，再发送 #渔港捐鱼 1；等级加成永久生效。`
      },
      fallback: fallback.join('\n')
    };
  }

  buildFastFishingResultPanel(userDisplay, summary, userData, rod, usageOptions = getFishingUsageOptions(this.config)) {
    const rarityLines = RARITY_ORDER
      .filter(rarity => summary.rarityCounts[rarity] > 0)
      .map(rarity => `${rarityLabel(rarity)}：${summary.rarityCounts[rarity]}条`);

    const fishLines = [...summary.fishByName.values()]
      .sort((a, b) => {
        const countDiff = b.count - a.count;
        if (countDiff !== 0) return countDiff;
        return (RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)) || a.name.localeCompare(b.name, 'zh-Hans-CN');
      })
      .slice(0, 10)
      .map(item => {
        const valueText = canSellFish(item.bestFish) ? `，参考售价${getFishSellValue(item.bestFish)}鱼蛋` : '';
        return `${rarityLabel(item.rarity)} ${item.name} x${item.count}，最大${item.bestFish.length}cm/${item.bestFish.weight}kg${valueText}`;
      });

    const notableLines = summary.notableFish
      .slice(0, 8)
      .map(fish => `${rarityLabel(fish.rarity)} ${fish.name} ${fish.length}cm/${fish.weight}kg`);

    const failLines = Object.entries(summary.failTypes)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => `${FAIL_RESULT_LABELS[type] || type}：${count}次`);

    const baitLines = Object.entries(summary.baitUses)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => `${name}：生效${count}竿`);
    if (summary.manualBaitCasts > 0) baitLines.push(`打窝效果：生效${summary.manualBaitCasts}竿`);
    const specialEffectLines = [...new Set(summary.specialEffects || [])].slice(0, 8);

    const extraLines = [
      summary.ticketCasts > 0 ? `本次消耗钓鱼券：${summary.ticketCasts}张` : null,
      isDailyTicketUseLimitReached(this.config, userData) ? getDailyTicketUseLimitStatusText(this.config, userData) : null,
      summary.rescued > 0 ? `失败保护补救：${summary.rescued}次` : null,
      summary.signalHits > 0 ? `鱼讯命中 ${summary.signalHits} 条，潮印 +${summary.stamps}（共 ${userData.tideStamps}）` : null,
      summary.runStarted || summary.runCasts ? `鱼群涌动生效 ${summary.runCasts} 竿，剩 ${getSignalProgress(userData, getCurrentMapId(userData)).remaining} 竿` : null,
      summary.castEffect ? `${summary.castEffect}生效 ${summary.effectCasts} 竿` : null,
      ...summary.floatUnlocks.map(name => `解锁永久浮漂「${name}」，发送 #浮漂 查看`),
      summary.duanwuEvents > 0 ? `端午奇遇：${summary.duanwuEvents}次，+${summary.duanwuCoins}鱼蛋` : null,
      summary.fishballReward > 0 ? `深海鱼蛋：+${summary.fishballReward}` : null,
      summary.mapName === '深海裂谷' && summary.healthMax > 0 ? this.formatHealthText({ current: summary.healthCurrent, max: summary.healthMax }, '深海生命') : null,
      summary.tankAdded > 0 || summary.tankReplaced > 0 ? `鱼缸更新：新增${summary.tankAdded}条，替换${summary.tankReplaced}条` : null,
      summary.autoSellCoins > 0 ? `鱼缸替换自动售出：+${summary.autoSellCoins}鱼蛋` : null
    ].filter(Boolean);

    const groups = applyGroupThemes([
      {
        group: '本次结算',
        list: [
          { badge: '玩家', title: userDisplay, desc: `使用鱼竿：${rod.name}`, tone: 'active' },
          {
            badge: '抛竿',
            title: `${summary.casts} 竿`,
            desc: `上鱼 ${summary.catches} 条，空军 ${summary.misses} 竿`,
            meta: `今日次数：${getFishingLimitText(this.config, userData, getEquippedRod(userData), usageOptions)}`,
            tone: summary.catches > 0 ? 'positive' : 'warning'
          },
          {
            badge: '鱼蛋',
            title: `${summary.coinGain >= 0 ? '+' : ''}${summary.coinGain} 鱼蛋`,
            desc: `当前共有 ${userData.coins} 鱼蛋`,
            meta: extraLines.join(' | ') || '本次没有额外结算项',
            tone: summary.coinGain >= 0 ? 'positive' : 'warning',
            fullWidth: true
          }
        ]
      },
      ...(summary.mapName === '深海裂谷' ? [{
        group: '深海生存',
        list: [{
          badge: '命',
          title: this.formatHealthText({ current: summary.healthCurrent, max: summary.healthMax }),
          desc: '深海鱼影会带来不可预知的冲击；生命值耗尽后本日不能继续下潜。',
          meta: summary.healthCurrent <= 0 ? '今日深海航程已结束' : '本次深海冲击已记录',
          tone: summary.healthCurrent <= 0 ? 'warning' : 'positive',
          fullWidth: true
        }]
      }] : []),
      {
        group: '稀有度统计',
        list: rarityLines.length
          ? RARITY_ORDER
            .filter(rarity => summary.rarityCounts[rarity] > 0)
            .map(rarity => ({
              badge: rarityLabel(rarity),
              title: `${summary.rarityCounts[rarity]} 条`,
              desc: `${rarityLabel(rarity)} 鱼获`,
              tone: getRarityCardTone(rarity)
            }))
          : [{ badge: '无', title: '本次没有上鱼', desc: '空军统计见下方', tone: 'warning', fullWidth: true }]
      },
      {
        group: '主要鱼获',
        list: fishLines.length
          ? fishLines.map((line, index) => ({
            badge: `鱼${index + 1}`,
            title: line.split('，')[0] || line,
            desc: line.split('，').slice(1).join('，') || '本次入袋鱼获',
            tone: 'neutral'
          }))
          : [{ badge: '空', title: '本次没有鱼获', desc: '再来一竿试试手气', tone: 'warning', fullWidth: true }]
      },
      ...(notableLines.length ? [{
        group: '高稀有鱼获',
        list: notableLines.map((line, index) => ({
          badge: `高${index + 1}`,
          title: line.split(' ').slice(0, 2).join(' '),
          desc: line.split(' ').slice(2).join(' ') || line,
          tone: 'legendary'
        }))
      }] : []),
      ...(failLines.length ? [{
        group: '空军统计',
        list: failLines.map((line, index) => ({
          badge: `空${index + 1}`,
          title: line.split('：')[0] || line,
          desc: line.split('：').slice(1).join('：') || '本次失败记录',
          tone: 'warning'
        }))
      }] : []),
      ...(baitLines.length ? [{
        group: '鱼饵消耗',
        list: baitLines.map((line, index) => ({
          badge: `饵${index + 1}`,
          title: line.split('：')[0] || line,
          desc: line.split('：').slice(1).join('：') || '本次生效次数',
          tone: 'sky'
        }))
      }] : []),
      ...(specialEffectLines.length ? [{
        group: '航程记录',
        list: specialEffectLines.map((line, index) => ({
          badge: `竿${index + 1}`,
          title: line.split('：')[0] || line,
          desc: line.split('：').slice(1).join('：') || '本次航程触发',
          tone: 'gold'
        }))
      }] : []),
      ...(summary.achievements.size ? [{
        group: '成就变化',
        list: [...summary.achievements].slice(0, 8).map((line, index) => ({
          badge: `成${index + 1}`,
          title: line,
          desc: '本次极速钓鱼中触发',
          tone: 'positive'
        }))
      }] : [])
    ], ['lake', 'health', 'gold', 'sky', 'coral', 'amber', 'plum']);
    const sections = buildCardGridSections(groups, { badgePrefix: '结' });

    const fallback = [
      '钓鱼极速版结果',
      userDisplay,
      `当前航线：${summary.mapName || '初始鱼塘'}`,
      `鱼竿：${rod.name}`,
      `总抛竿：${summary.casts}竿，上鱼${summary.catches}条，空军${summary.misses}竿`,
      `今日次数：${getFishingLimitText(this.config, userData, getEquippedRod(userData), usageOptions)}`,
      `鱼蛋变化：${summary.coinGain >= 0 ? '+' : ''}${summary.coinGain}，当前${userData.coins}`,
      ...(summary.mapName === '深海裂谷' ? [this.formatHealthText({ current: summary.healthCurrent, max: summary.healthMax }, '深海生命'), '深海冲击：已记录'] : []),
      ...extraLines,
      '',
      '稀有度统计',
      ...(rarityLines.length ? rarityLines : ['本次没有上鱼']),
      '',
      '主要鱼获',
      ...(fishLines.length ? fishLines : ['本次没有鱼获']),
      ...(notableLines.length ? ['', '高稀有鱼获', ...notableLines] : []),
      ...(failLines.length ? ['', '空军统计', ...failLines] : []),
      ...(baitLines.length ? ['', '鱼饵消耗', ...baitLines] : []),
      ...(specialEffectLines.length ? ['', '航程记录', ...specialEffectLines] : []),
      ...(summary.achievements.size ? ['', '成就变化', ...[...summary.achievements].slice(0, 8)] : [])
    ].join('\n');

    return {
      panel: {
        key: `fast-fishing-${getNowTimestamp()}`,
        title: '钓鱼极速版结果',
        subtitle: `${summary.mapName || '初始鱼塘'} | 一次结算 ${summary.casts} 竿 | 上鱼 ${summary.catches} 条`,
        sections,
        footer: `当前鱼蛋：${userData.coins} | 当前鱼缸：${userData.fishTank.length}/${userData.tankCapacity}`
      },
      fallback
    };
  }

  async startFastFishing(e) {
    const { userId, text: userDisplay } = getUserDisplay(e);
    if (!await this.acquireFishingLock(userId, userDisplay)) return;

    try {
      const data = this.loadData();
      const baitData = loadBaitData();
      const lostItems = loadLostItems();
      const initialBait = structuredClone(baitData[userId]);
      const initialLost = structuredClone(lostItems[e.group_id]);
      const userData = this.getOrCreateUser(data, userId);
      if (userData.expedition?.run) return this.reply('正在远征，极速版不会替你选路。发 #远征 继续，或发 #远征 返航。');
      this.rememberMapActivityContext(userData, e, userDisplay);
      const mapContext = this.getUserMapContext(userData);
      let rod = getDeepSeaRodAttributes(getEquippedRod(userData), mapContext);
      const usageOptions = getFastFishingUsageOptions(this.config);
      const harborEffect = this.getFishingHarborEffect(e.group_id);
      const startingHealth = this.getUserHealthState(userData, e.group_id, harborEffect);

      if (shouldStopDeepSeaFishing(mapContext, startingHealth)) {
        await this.reply(`${userDisplay}\n你的生命值已经耗尽，今天不能继续在深海钓鱼，请等每日刷新后再出航。`);
        return;
      }

      if (!canFishToday(this.config, userData, rod, usageOptions)) {
        await this.reply(`${userDisplay}\n${getFishingLimitExhaustedText(this.config, userData, rod, usageOptions)}`);
        return;
      }

      const todayKey = getFishingDayKey(this.config);
      const duanwuGift = claimDailyDuanwuZongziGift(userData);
      const delivery = claimDailyBaitDelivery(userData, todayKey);
      const preCastTexts = [duanwuGift?.text, delivery?.text].filter(Boolean);
      const summary = this.createFastFishingSummary(rod);
      summary.specialEffects.push(...preCastTexts);
      summary.mapName = mapContext.name;
      summary.healthCurrent = startingHealth.current;
      summary.healthMax = startingHealth.max;
      const signal = this.getDailySignalForUser(userData);

      while (canFishToday(this.config, userData, rod, usageOptions)) {
        const coinsBeforeCast = Number(userData.coins || 0);
        userData.total += 1;
        const usage = registerCastUsage(this.config, userData, rod, usageOptions);
        if (!usage.registered) break;

        summary.casts += 1;
        if (usage.usedTicket) summary.ticketCasts += 1;

        const castMapContext = this.getUserMapContext(userData);
        const cast = beginFishingCast(userData, castMapContext.id);
        if (cast.running) summary.runCasts += 1;
        if (cast.effect) {
          summary.castEffect = cast.effect.name;
          summary.effectCasts = (summary.effectCasts || 0) + 1;
        }
        rod = getDeepSeaRodAttributes(getEquippedRod(userData), castMapContext);
        const bait = getEquippedBait(userData);
        const shopBait = this.consumeShopBait(userData, bait, rod);
        const shopBaitActive = bait.id !== 'plain' && (shopBait.bonus !== 0 || Object.keys(shopBait.rarityBias || {}).length > 0 || Object.keys(shopBait.bodyModifiers || {}).length > 0);
        if (shopBaitActive) {
          const baitName = getBaitDisplayName(bait);
          summary.baitUses[baitName] = (summary.baitUses[baitName] || 0) + 1;
        }

        const manualBait = this.consumeManualBait(userId, baitData, { persist: false });
        if (manualBait.message) summary.manualBaitCasts += 1;

        const easterEggEffect = getEasterEggEffects(userData);
        const releaseEchoEffect = getReleaseEchoEffect(userData);
        const mapEventBonus = castMapContext.isAlternate ? consumeMapEventBonus(userData, getNowTimestamp()) : 0;
        let hiddenPityBonus = 0;
        if (Number(userData?.stats?.consecutiveEmpty || 0) >= 9) {
          hiddenPityBonus = HIDDEN_PITY_CATCH_BONUS;
        }

        const externalEffectMultiplier = getExternalFishingModifierMultiplier(rod);
        const mergedBias = mergeRarityBias(
          rod.rarityBias,
          shopBait.rarityBias,
          scaleExternalRarityBias(rod, castMapContext.influence.rarityBias),
          scaleExternalRarityBias(rod, cast.effect?.rarityBias),
          scaleExternalRarityBias(rod, easterEggEffect.rarityBias),
          scaleExternalRarityBias(rod, releaseEchoEffect.rarityBias),
          scaleExternalRarityBias(rod, harborEffect.rarityBias)
        );
        const bodyModifiers = mergeFishBodyModifiers(rod, shopBait.bodyModifiers, scaleExternalFishBodyModifiers(rod, cast.effect));
        bodyModifiers.id = shopBait.baitId;
        const rodTarget = resolveRodTarget(userData, rod, {
          mapId: castMapContext.id,
          fishTypes: castMapContext.fishTypes
        });
        const targetCatchRateBonus = getGoldHumbleCatchRateBonus(rod, rodTarget);
        const rodCatchRateBonus = Number(rod.catchRateBonus || 0) + targetCatchRateBonus;
        const externalCatchBonus = scaleExternalFishingValue(rod, manualBait.bonus) + shopBait.bonus + scaleExternalFishingValue(rod, castMapContext.influence.catchRateBonus + mapEventBonus + cast.catchRateBonus) + scaleExternalFishingValue(rod, harborEffect.catchRateBonus);
        const catchRate = Math.max(0.05, getCatchRate(userData, externalCatchBonus + hiddenPityBonus, rodCatchRateBonus, { externalEffectMultiplier }) - FAST_FISHING_CATCH_RATE_PENALTY);
        const failRescueChance = Math.max(0, Math.min(0.45, Number(rod.failProtection || 0) + scaleExternalFishingValue(rod, easterEggEffect.failProtection)));
        const missedCatch = Math.random() >= catchRate;
        const duanwuEvent = !castMapContext.isAlternate && missedCatch && shouldTriggerDuanwuQuyuanEvent(shopBait)
          ? applyDuanwuQuyuanEvent(userData)
          : null;
        if (duanwuEvent) {
          summary.duanwuEvents += 1;
          summary.duanwuCoins += duanwuEvent.rewardCoins;
          summary.specialEffects.push(duanwuEvent.compactText);
          const duanwuGift = shouldTriggerDuanwuEasterEggGift(userData)
            ? this.applyDuanwuEasterEggGift(userData)
            : null;
          if (duanwuGift) {
            summary.catches += 1;
            this.recordFastFish(summary, duanwuGift.fishWithTimestamp);
            summary.specialEffects.push(duanwuGift.compactText);
            if (duanwuGift.tankResult?.added) summary.tankAdded += 1;
            if (duanwuGift.tankResult?.replaced) summary.tankReplaced += 1;
            if (duanwuGift.tankResult?.soldCoins > 0) summary.autoSellCoins += duanwuGift.tankResult.soldCoins;
            userData.stats.lastCatchRarity = duanwuGift.fishWithTimestamp.rarity;
          }
          resetEmptyCastStreak(userData);
          const unlocked = scanAchievements(userData, this.fishTypes);
          this.recordFastAchievementUnlocks(summary, unlocked);
          userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
          userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
          summary.coinGain += Number(userData.coins || 0) - coinsBeforeCast;
          rod = getDeepSeaRodAttributes(getEquippedRod(userData), castMapContext);
          continue;
        }

        const failResult = missedCatch ? this.getRandomFailResult(userId, e.group_id, e, null, { lostItemsData: lostItems, autoSaveLostItems: false, userData, mapContext: castMapContext }) : null;
        const rescuedCatch = failResult?.type === 'empty_hook' && Math.random() < failRescueChance;

        if (rescuedCatch) summary.rescued += 1;

        if (missedCatch && !rescuedCatch) {
          this.applyXianyuFailRecycleMessage(data, failResult, userId, e);
          const mapEventText = this.getMapEventSettlement(userData, failResult, castMapContext, e.group_id);
          const deepRodCost = this.applyDeepSeaRodCost(userData, castMapContext, rod, e.group_id, harborEffect);
          if (deepRodCost.message) summary.specialEffects.push(deepRodCost.message.trim());
          summary.healthDamage = (summary.healthDamage || 0) + deepRodCost.healthDamage;
          summary.healthCurrent = deepRodCost.health.current;
          summary.healthMax = deepRodCost.health.max;
          if (mapEventText) summary.specialEffects.push(mapEventText.trim());
          summary.misses += 1;
          summary.failTypes[failResult.type] = (summary.failTypes[failResult.type] || 0) + 1;
          recordEmptyCast(userData);
          const unlocked = scanAchievements(userData, this.fishTypes);
          this.recordFastAchievementUnlocks(summary, unlocked);
          userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
          userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
          summary.coinGain += Number(userData.coins || 0) - coinsBeforeCast;
          rod = getDeepSeaRodAttributes(getEquippedRod(userData), castMapContext);
          if (shouldStopDeepSeaFishing(castMapContext, deepRodCost.health)) break;
          continue;
        }

        const fish = this.catchFish(userData, mergedBias, bodyModifiers, castMapContext, rod, signal, cast.focus);
        const deepPreview = this.getDeepSeaCatchSettlementPreview(userData, fish, castMapContext, rod, e.group_id, harborEffect);
        if (deepPreview.insufficientHealth && !deepPreview.lastBreathCatchAvailable) {
          const deepEscapeSettlement = this.applyDeepSeaCatchSettlement(
            userData,
            fish,
            castMapContext,
            rod,
            e.group_id,
            harborEffect,
            deepPreview
          );
          summary.healthDamage = (summary.healthDamage || 0) + deepEscapeSettlement.healthDamage;
          summary.healthCurrent = deepEscapeSettlement.health.current;
          summary.healthMax = deepEscapeSettlement.health.max;
          summary.misses += 1;
          summary.failTypes.deep_sea_escape = (summary.failTypes.deep_sea_escape || 0) + 1;
          summary.specialEffects.push(this.formatDeepSeaEscapeSummary(fish, castMapContext));
          if (deepEscapeSettlement.message) summary.specialEffects.push(deepEscapeSettlement.message.trim());
          recordEmptyCast(userData);
          const unlocked = scanAchievements(userData, this.fishTypes);
          this.recordFastAchievementUnlocks(summary, unlocked);
          userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
          userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
          summary.coinGain += Number(userData.coins || 0) - coinsBeforeCast;
          rod = getDeepSeaRodAttributes(getEquippedRod(userData), castMapContext);
          if (shouldStopDeepSeaFishing(castMapContext, deepEscapeSettlement.health)) break;
          continue;
        }

        summary.catches += 1;
        const specialRodEffect = this.applySpecialRodCatchEffect(userData, fish, { compact: true });
        const { fishWithTimestamp, tankResult, seasonalResult } = this.addCaughtFishToUser(userData, fish, { dateKey: todayKey });
        // addCaughtFishToUser intentionally omits the internal special-rod marker
        // from persisted fish records. Settle with the freshly caught object so a
        // gold-humble target can also suppress deep-sea bonus eggs for this cast.
        const deepSettlement = this.applyDeepSeaCatchSettlement(userData, fish, castMapContext, rod, e.group_id, harborEffect, deepPreview);
        if (deepSettlement.message) summary.specialEffects.push(deepSettlement.message.trim());
        summary.healthDamage = (summary.healthDamage || 0) + deepSettlement.healthDamage;
        summary.healthCurrent = deepSettlement.health.current;
        summary.healthMax = deepSettlement.health.max;
        summary.fishballReward = (summary.fishballReward || 0) + deepSettlement.fishballReward;
        this.recordFastFish(summary, fishWithTimestamp);
        resetEmptyCastStreak(userData);
        userData.stats.lastCatchRarity = fishWithTimestamp.rarity;
        if (tankResult?.added) summary.tankAdded += 1;
        if (tankResult?.replaced) summary.tankReplaced += 1;
        if (tankResult?.soldCoins > 0) summary.autoSellCoins += tankResult.soldCoins;
        if (seasonalResult?.newFloat) summary.floatUnlocks.push(seasonalResult.newFloat.name);
        if (seasonalResult?.newlyCollected) {
          summary.specialEffects.push(`[赛季鱼] 首次收集 ${fishWithTimestamp.name}`);
        }
        if (seasonalResult?.rewardGranted?.lotteryFreeDraws) {
          summary.specialEffects.push(`[赛季潮约] 集齐 ${seasonalResult.season.name} 限定鱼，获得 1 次免费祈愿`);
        }
        if (fish.tideObserverEffect) {
          summary.specialEffects.push(`[潮汐观测] 锁定 ${fishWithTimestamp.name}，补全 ${fish.tideObserverEffect.seasonName} 图鉴。`);
        }

        if (specialRodEffect.message) {
          summary.specialEffects.push(specialRodEffect.message);
        }
        const suppressExtraCoinBonuses = specialRodEffect.suppressExtraCoinBonuses;
        const signalHit = settleSignalCatch(userData, signal, fishWithTimestamp, rod, harborEffect, releaseEchoEffect, suppressExtraCoinBonuses);
        if (signalHit) {
          summary.stamps += signalHit.stamps;
          summary.runStarted ||= signalHit.started;
          summary.signalHits += 1;
        }
        const rodCoinBonus = Number(rod?.catchCoinBonus || 0);
        if (!suppressExtraCoinBonuses && rodCoinBonus > 0) userData.coins += rodCoinBonus;
        const easterEggCoinBonus = scaleExternalCoinReward(rod, easterEggEffect.catchCoinBonus);
        const easterEggCoinBonusRate = scaleExternalFishingValue(rod, easterEggEffect.catchCoinBonusRate);
        if (!suppressExtraCoinBonuses && easterEggCoinBonus > 0) userData.coins += easterEggCoinBonus;
        if (!suppressExtraCoinBonuses && easterEggCoinBonusRate > 0) {
          userData.coins += Math.floor(getFishSellValue(fishWithTimestamp) * easterEggCoinBonusRate);
        }

        const unlocked = scanAchievements(userData, this.fishTypes);
        this.recordFastAchievementUnlocks(summary, unlocked);
        userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
        userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
        summary.coinGain += Number(userData.coins || 0) - coinsBeforeCast;
        rod = getDeepSeaRodAttributes(getEquippedRod(userData), castMapContext);
        if (shouldStopDeepSeaFishing(castMapContext, deepSettlement.health)) break;
      }

      if (todayKey !== getFishingDayKey(this.config) || !commitFastFishing({
        data, userId, baitData, lostItems, groupId: e.group_id, initialBait, initialLost
      })) {
        await this.reply(`${userDisplay}\n极速结算前检测到存档变化，本次未写入。次数、鱼饵和鱼获都没有变化，请重新发送 #钓鱼极速版。`);
        return;
      }

      const result = this.buildFastFishingResultPanel(userDisplay, summary, userData, rod, usageOptions);
      const replyResult = await replyWithPanel(this, result.panel, result.fallback);
      if (!replyResult?.ok) {
        await this.reply(`${userDisplay}\n极速钓鱼已经结算，但结果发送失败。可发送 #今日鱼获 查看记录。`);
      }
    } finally {
      this.releaseFishingLock(userId);
    }
  }

  async startFishing(e) {
    const { userId, text: userDisplay } = getUserDisplay(e);
    if (!await this.acquireFishingLock(userId, userDisplay)) return;

    try {
      const data = this.loadData();
      const userData = this.getOrCreateUser(data, userId);
      if (userData.expedition?.run) return this.reply('正在远征，发 #远征 继续，或发 #远征 返航 后再抛竿。');
      this.rememberMapActivityContext(userData, e, userDisplay);
      const initialMapContext = this.getUserMapContext(userData);
      const equippedRod = getEquippedRod(userData);
      const rod = getDeepSeaRodAttributes(equippedRod, initialMapContext);
      const usageOptions = getFishingUsageOptions(this.config);
      const initialHarborEffect = this.getFishingHarborEffect(e.group_id);
      const initialHealth = this.getUserHealthState(userData, e.group_id, initialHarborEffect);

      if (shouldStopDeepSeaFishing(initialMapContext, initialHealth)) {
        await this.reply(`${userDisplay}\n你的生命值已经耗尽，今天不能继续在深海钓鱼，请等每日刷新后再出航。`);
        return;
      }

      if (!canFishToday(this.config, userData, equippedRod, usageOptions)) {
        await this.reply(`${userDisplay}\n${getFishingLimitExhaustedText(this.config, userData, equippedRod, usageOptions)}`);
        return;
      }

      const todayKey = getFishingDayKey(this.config);
      const preview = beginFishingCast({ today: structuredClone(userData.today) }, initialMapContext.id);
      const bait = getEquippedBait(userData);
      const initialEasterEggEffect = getEasterEggEffects(userData);
      const float = getEquippedFloat(userData);
      const preCastText = [float && `[${float.name}] ${float.scene}`, preview.message]
        .filter(Boolean).map(text => `${text}\n`).join('');
      const mapIntroText = initialMapContext.isAlternate ? `\n${initialMapContext.castIntro}` : '';
      const healthLine = initialMapContext.isAlternate ? `\n${this.formatHealthText(initialHealth)}` : '';
      await this.reply(`${userDisplay}\n${preCastText}${initialMapContext.name} · 已抛竿\n${rod.name} / ${getBaitDisplayName(bait)}${mapIntroText}${healthLine}`);

      const minDelay = 1000;
      const maxDelay = 15000;
      const waitMultiplier = Math.max(0.35, (rod.waitMultiplier || 1) * scaleExternalFishingMultiplier(rod, initialEasterEggEffect.waitMultiplier));
      const scaledDelay = Math.max(minDelay, Math.floor((Math.random() * (maxDelay - minDelay) + minDelay) * waitMultiplier));
      await new Promise(resolve => setTimeout(resolve, scaledDelay));

      const settleData = this.loadData();
      const settleUser = this.getOrCreateUser(settleData, userId);
      const settleMapContext = this.getUserMapContext(settleUser);
      if (todayKey !== getFishingDayKey(this.config) || settleMapContext.id !== initialMapContext.id) {
        return this.reply(`${userDisplay}\n钓鱼日或水域已变，这竿没扣次数和鱼饵。请重新抛竿。`);
      }
      if (getEquippedRod(settleUser).id !== equippedRod.id || getEquippedBait(settleUser).id !== bait.id) {
        return this.reply(`${userDisplay}\n你换了鱼竿或鱼饵，这竿没扣次数和鱼饵。请重新抛竿。`);
      }
      if (!registerCastUsage(this.config, settleUser, equippedRod, usageOptions).registered) {
        return this.reply(getFishingLimitExhaustedText(this.config, settleUser, equippedRod, usageOptions));
      }
      settleUser.total += 1;
      const cast = beginFishingCast(settleUser, settleMapContext.id);
      const dailyDuanwuGift = claimDailyDuanwuZongziGift(settleUser, todayKey);
      const dailyDelivery = claimDailyBaitDelivery(settleUser, todayKey);
      const dailyGiftText = [dailyDuanwuGift?.text, dailyDelivery?.text].filter(Boolean).map(text => `\n${text}`).join('');
      const settleRod = getDeepSeaRodAttributes(getEquippedRod(settleUser), settleMapContext);
      const shopBait = this.consumeShopBait(settleUser, bait, settleRod);
      const easterEggEffect = getEasterEggEffects(settleUser);
      const releaseEchoEffect = getReleaseEchoEffect(settleUser);
      const baitData = loadBaitData();
      const manualBait = this.consumeManualBait(userId, baitData);

      let hiddenPityBonus = 0;
      if (Number(settleUser?.stats?.consecutiveEmpty || 0) >= 9) {
        hiddenPityBonus = HIDDEN_PITY_CATCH_BONUS;
      }

      const harborEffect = this.getFishingHarborEffect(e.group_id);
      const externalEffectMultiplier = getExternalFishingModifierMultiplier(settleRod);
      const mapEventBonus = settleMapContext.isAlternate ? consumeMapEventBonus(settleUser, getNowTimestamp()) : 0;
      const mergedBias = mergeRarityBias(
        settleRod.rarityBias,
        shopBait.rarityBias,
        scaleExternalRarityBias(settleRod, settleMapContext.influence.rarityBias),
        scaleExternalRarityBias(settleRod, cast.effect?.rarityBias),
        scaleExternalRarityBias(settleRod, easterEggEffect.rarityBias),
        scaleExternalRarityBias(settleRod, releaseEchoEffect.rarityBias),
        scaleExternalRarityBias(settleRod, harborEffect.rarityBias)
      );
      const bodyModifiers = mergeFishBodyModifiers(settleRod, shopBait.bodyModifiers, scaleExternalFishBodyModifiers(settleRod, cast.effect));
      bodyModifiers.id = shopBait.baitId;

      const settleRodTarget = resolveRodTarget(settleUser, settleRod, {
        mapId: settleMapContext.id,
        fishTypes: settleMapContext.fishTypes
      });
      const settleRodCatchRateBonus = Number(settleRod.catchRateBonus || 0) + getGoldHumbleCatchRateBonus(settleRod, settleRodTarget);
      const externalCatchBonus = scaleExternalFishingValue(settleRod, manualBait.bonus) + shopBait.bonus + scaleExternalFishingValue(settleRod, settleMapContext.influence.catchRateBonus + mapEventBonus + cast.catchRateBonus) + scaleExternalFishingValue(settleRod, harborEffect.catchRateBonus);
      const catchRate = getCatchRate(settleUser, externalCatchBonus + hiddenPityBonus, settleRodCatchRateBonus, { externalEffectMultiplier });
      const externalReductionText = externalEffectMultiplier < 1 ? '\n[金谦限制] 鱼饵、彩蛋、渔港等外部钓鱼加成仅生效一半。' : '';
      const easterEggMsg = easterEggEffect.descriptions.length ? `\n[彩蛋加成] ${easterEggEffect.descriptions.join('；')}${externalReductionText}` : externalReductionText;
      const failRescueChance = Math.max(0, Math.min(0.45, Number(settleRod.failProtection || 0) + scaleExternalFishingValue(settleRod, easterEggEffect.failProtection)));
      const missedCatch = Math.random() >= catchRate;
      const duanwuEvent = !settleMapContext.isAlternate && missedCatch && shouldTriggerDuanwuQuyuanEvent(shopBait)
        ? applyDuanwuQuyuanEvent(settleUser)
        : null;
      if (duanwuEvent) {
        const duanwuGift = shouldTriggerDuanwuEasterEggGift(settleUser)
          ? this.applyDuanwuEasterEggGift(settleUser)
          : null;
        if (duanwuGift) settleUser.stats.lastCatchRarity = duanwuGift.fishWithTimestamp.rarity;
        resetEmptyCastStreak(settleUser);
        const unlocked = scanAchievements(settleUser, this.fishTypes);
        settleUser.achievementCatchRateBonus = getAchievementCatchRateBonus(settleUser);
        settleUser.achievementDailyCastBonus = getAchievementDailyCastBonus(settleUser);
        saveFishData(settleData);
        await this.playDuanwuQuyuanPerformance();
        if (duanwuGift) await this.playDuanwuEasterEggGiftPerformance(duanwuGift.fish);
        const giftText = duanwuGift ? `\n${duanwuGift.resultText}` : '';
        await this.reply(`${userDisplay}${dailyGiftText}\n${duanwuEvent.resultText}${giftText}\n今日钓鱼次数：${getFishingLimitText(this.config, settleUser, getEquippedRod(settleUser), usageOptions)}${manualBait.message}${shopBait.message}${easterEggMsg}${this.formatAchievementUnlocks(unlocked)}`);
        await this.playRandomFishingStory(todayKey, settleMapContext, e.group_id, userDisplay, userId, e);
        return;
      }

      const failResult = missedCatch ? this.getRandomFailResult(userId, e.group_id, e, null, { userData: settleUser, mapContext: settleMapContext }) : null;
      const rescuedCatch = failResult?.type === 'empty_hook' && Math.random() < failRescueChance;
      const rescuedCatchFakeFailMessage = rescuedCatch
        ? failProtectionFakeFailMessages[Math.floor(Math.random() * failProtectionFakeFailMessages.length)]
        : '';
      if (missedCatch && !rescuedCatch) {
        this.applyXianyuFailRecycleMessage(settleData, failResult, userId, e);
        const mapEventText = this.getMapEventInteractionText(settleUser, failResult, settleMapContext, e.group_id);
        const deepRodCost = this.applyDeepSeaRodCost(settleUser, settleMapContext, settleRod, e.group_id, harborEffect);
        recordEmptyCast(settleUser);
        const unlocked = scanAchievements(settleUser, this.fishTypes);
        settleUser.achievementCatchRateBonus = getAchievementCatchRateBonus(settleUser);
        settleUser.achievementDailyCastBonus = getAchievementDailyCastBonus(settleUser);
        saveFishData(settleData);
        await this.reply(`${userDisplay}${dailyGiftText}\n${failResult.message}${mapEventText}${deepRodCost.message}\n${this.formatHealthText(deepRodCost.health)}\n今日钓鱼次数：${getFishingLimitText(this.config, settleUser, getEquippedRod(settleUser), usageOptions)}${manualBait.message}${shopBait.message}${easterEggMsg}${this.formatAchievementUnlocks(unlocked)}`);
        await this.playRandomFishingStory(todayKey, settleMapContext, e.group_id, userDisplay, userId, e);
        return;
      }

      const signal = this.getDailySignalForUser(settleUser);
      const fish = this.catchFish(settleUser, mergedBias, bodyModifiers, settleMapContext, settleRod, signal, cast.focus);
      const deepPreview = this.getDeepSeaCatchSettlementPreview(settleUser, fish, settleMapContext, settleRod, e.group_id, harborEffect);
      if (deepPreview.insufficientHealth && !deepPreview.lastBreathCatchAvailable) {
        const deepEscapeSettlement = this.applyDeepSeaCatchSettlement(
          settleUser,
          fish,
          settleMapContext,
          settleRod,
          e.group_id,
          harborEffect,
          deepPreview
        );
        recordEmptyCast(settleUser);
        const unlocked = scanAchievements(settleUser, this.fishTypes);
        settleUser.achievementCatchRateBonus = getAchievementCatchRateBonus(settleUser);
        settleUser.achievementDailyCastBonus = getAchievementDailyCastBonus(settleUser);
        saveFishData(settleData);
        await this.handleDeepSeaEscapePerformance(fish, settleMapContext);
        await this.reply(
          `${userDisplay}${dailyGiftText}\n` +
          `这条 ${fish.rarity} 鱼：${fish.name} 已经逃回深海，未能收入鱼缸。` +
          `${deepEscapeSettlement.message}\n${this.formatHealthText(deepEscapeSettlement.health)}\n` +
          `今日钓鱼次数：${getFishingLimitText(this.config, settleUser, getEquippedRod(settleUser), usageOptions)}` +
          `${manualBait.message}${shopBait.message}${easterEggMsg}${this.formatAchievementUnlocks(unlocked)}`
        );
        await this.playRandomFishingStory(todayKey, settleMapContext, e.group_id, userDisplay, userId, e);
        return;
      }
      const specialRodEffect = this.applySpecialRodCatchEffect(settleUser, fish);
      const suppressExtraCoinBonuses = specialRodEffect.suppressExtraCoinBonuses;
      const { fishWithTimestamp, tankUpdateMsg, seasonalResult } = this.addCaughtFishToUser(settleUser, fish, { dateKey: getFishingDayKey(this.config) });
      // Keep the one-cast-only special-rod marker out of the fish record while
      // still applying its settlement rule to the current catch.
      const deepSettlement = this.applyDeepSeaCatchSettlement(settleUser, fish, settleMapContext, settleRod, e.group_id, harborEffect, deepPreview);
      resetEmptyCastStreak(settleUser);
      settleUser.stats.lastCatchRarity = fishWithTimestamp.rarity;

      const resultIntroMsg = rescuedCatch
        ? '再一收线，鱼还在钩上！\n'
        : '';
      let signalMsg = '';
      if (seasonalResult?.newFloat) {
        signalMsg += `\n[赛季圆满] 永久浮漂「${seasonalResult.newFloat.name}」已入藏，发送 #浮漂 查看。`;
      }
      if (seasonalResult?.newlyCollected) {
        signalMsg += `\n[赛季鱼] 首次收集 ${fishWithTimestamp.name}，已计入赛季图鉴。`;
      }
      if (seasonalResult?.rewardGranted?.lotteryFreeDraws) {
        signalMsg += `\n[赛季潮约] 集齐 ${seasonalResult.season.name} 限定鱼，获得 1 次免费祈愿。`;
      }
      if (fish.tideObserverEffect) {
        signalMsg += `\n[潮汐观测] 已锁定未收集的 ${fishWithTimestamp.name}，并完成一次高质量记录。`;
      }
      const signalHit = settleSignalCatch(settleUser, signal, fishWithTimestamp, settleRod, harborEffect, releaseEchoEffect, suppressExtraCoinBonuses);
      if (signalHit) {
        signalMsg += `\n[鱼讯] ${suppressExtraCoinBonuses ? '金谦限制，鱼蛋不叠加' : `鱼蛋 +${signalHit.bonusCoins}`}，潮印 +${signalHit.stamps}（共 ${settleUser.tideStamps}，可用于 #赛季复刻）。`;
        if (signalHit.stamps === 2 && signalHit.progress.names.length === 1) signalMsg += '\n[追汛] 水下拖出一道银线，今天在这里更容易遇到鱼汛目标。再找到一种就能引来涌动！';
        if (signalHit.started) signalMsg += `\n[鱼群涌动] 两群鱼汇到船边！本水域接下来 ${SIGNAL_RUN_CASTS} 竿更容易上鱼、命中鱼讯。`;
        else if (signalHit.progress.names.length === 1) signalMsg += '\n再命中另一种鱼讯目标即可引来鱼群。';
      }
      const rodCoinBonus = Number(settleRod?.catchCoinBonus || 0);
      if (!suppressExtraCoinBonuses && rodCoinBonus > 0) {
        settleUser.coins += rodCoinBonus;
        signalMsg += `\n[鱼竿效果] 本次额外收获 ${rodCoinBonus} 鱼蛋。`;
      }
      const easterEggCoinBonus = scaleExternalCoinReward(settleRod, easterEggEffect.catchCoinBonus);
      const easterEggCoinBonusRate = scaleExternalFishingValue(settleRod, easterEggEffect.catchCoinBonusRate);
      if (!suppressExtraCoinBonuses && easterEggCoinBonus > 0) {
        settleUser.coins += easterEggCoinBonus;
        signalMsg += '\n[彩蛋加成] 本次额外鱼蛋已结算。';
      }
      if (!suppressExtraCoinBonuses && easterEggCoinBonusRate > 0) {
        settleUser.coins += Math.floor(getFishSellValue(fishWithTimestamp) * easterEggCoinBonusRate);
        signalMsg += '\n[彩蛋加成] 本次额外鱼蛋已结算。';
      }
      if (specialRodEffect.message) {
        signalMsg += specialRodEffect.message;
        if (suppressExtraCoinBonuses) signalMsg += '\n[金谦限制] 本次已命中指定目标，其它额外鱼蛋收益不再叠加。';
      }
      const unlocked = scanAchievements(settleUser, this.fishTypes);
      settleUser.achievementCatchRateBonus = getAchievementCatchRateBonus(settleUser);
      settleUser.achievementDailyCastBonus = getAchievementDailyCastBonus(settleUser);
      saveFishData(settleData);
      if (rescuedCatch) await this.reply(`${userDisplay}\n${rescuedCatchFakeFailMessage}`);
      await this.handleSpecialFishEvent(fish, settleMapContext);
      await this.reply(
        `${userDisplay}${dailyGiftText}\n` +
        resultIntroMsg +
        `钓到 ${rarityLabel(fishWithTimestamp.rarity)}鱼：${fishWithTimestamp.name}\n` +
        `长度：${fishWithTimestamp.length}cm，重量：${fishWithTimestamp.weight}kg${tankUpdateMsg}\n` +
        `${deepSettlement.message}\n${this.formatHealthText(deepSettlement.health)}\n今日钓鱼次数：${getFishingLimitText(this.config, settleUser, getEquippedRod(settleUser), usageOptions)}${manualBait.message}${shopBait.message}${easterEggMsg}${signalMsg}${this.formatAchievementUnlocks(unlocked)}`
      );
      await this.playRandomFishingStory(todayKey, settleMapContext, e.group_id, userDisplay, userId, e);
    } finally {
      this.releaseFishingLock(userId);
    }
  }

  refreshAchievements(data, userId) {
    const userData = this.getOrCreateUser(data, userId);
    const unlocked = scanAchievements(userData, this.fishTypes);
    userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
    userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
    saveFishData(data);
    return unlocked;
  }

  formatAchievementUnlocks(unlocked) {
    if (!unlocked || unlocked.length === 0) return '';
    return `\n[钓鱼成就] ${unlocked.map(item => {
      const tags = [];
      if (item.newlyUnlocked) tags.push(`解锁 ${item.name}`);
      if (item.rewardDelivered) {
        const label = item.newlyUnlocked ? '奖励' : `补发「${item.name}」`;
        tags.push(`${label} ${item.rewardText}`);
      }
      return tags.join('，');
    }).join('；')}`;
  }

  getTankUpgradeProgressText(userData) {
    const currentLevel = Number(userData?.tankLevel || 0);
    if (currentLevel >= MAX_TANK_LEVEL) return `${MAX_TANK_LEVEL}/${MAX_TANK_LEVEL}级，已满级`;
    const progress = userData?.tankUpgradeProgress;
    const { targetLevel, requiredPoints } = getTankUpgradeRequiredPoints(currentLevel);
    const activeTargetLevel = Number(progress?.targetLevel || targetLevel);
    const activeRequiredPoints = Number(progress?.requiredPoints || requiredPoints);
    const submittedPoints = Math.max(0, Math.min(activeRequiredPoints, Number(progress?.submittedPoints || 0)));
    return `${currentLevel} -> ${activeTargetLevel}级，${submittedPoints}/${activeRequiredPoints}点（legendary=3，epic=1）`;
  }

  async upgradeFishTank(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = data[userId];
    if (!userData) {
      await this.reply(`${userDisplay}\n你还没有鱼缸数据，先去钓鱼吧。`);
      return;
    }
    normalizeUserData(userData);
    if (!userData.fishTank || userData.fishTank.length === 0) {
      await this.reply(`${userDisplay}\n你的鱼缸是空的，不能提交升级材料。`);
      return;
    }

    const currentLevel = Number(userData.tankLevel || 0);
    if (currentLevel >= MAX_TANK_LEVEL) {
      await this.reply(`${userDisplay}\n你的鱼缸已经达到最高等级 ${MAX_TANK_LEVEL} 级（容量 ${userData.tankCapacity} 格），不能继续升级。`);
      return;
    }
    const costType = e.msg.match(/#升级鱼缸\s+(legendary|epic)/)?.[1];
    if (!costType) {
      await this.reply(`${userDisplay}\n升级消耗类型不正确，请使用 legendary 或 epic。`);
      return;
    }
    const { targetLevel, requiredPoints } = getTankUpgradeRequiredPoints(currentLevel);
    if (!userData.tankUpgradeProgress || Number(userData.tankUpgradeProgress.targetLevel) !== targetLevel) {
      userData.tankUpgradeProgress = {
        targetLevel,
        requiredPoints,
        submittedPoints: 0
      };
    }

    const displayIndexes = parseTankIndexes(e.msg);
    const uniqueDisplayIndexes = [...new Set(displayIndexes)];
    if (uniqueDisplayIndexes.length === 0) {
      await this.reply(`${userDisplay}\n请带上鱼缸序号提交升级材料，例如：#升级鱼缸 epic 1 2 3`);
      return;
    }

    const sortedTank = getSortedTankWithIndex(userData.fishTank);
    const selected = uniqueDisplayIndexes.map(index => sortedTank[index]).filter(Boolean);
    if (selected.length !== uniqueDisplayIndexes.length) {
      await this.reply(`${userDisplay}\n鱼缸序号不存在，请先用 #查看鱼缸 确认序号。`);
      return;
    }
    const consumedFish = selected.map(item => item.fish);
    const lockedFish = consumedFish.find(fish => isFishLocked(userData, fish));
    if (lockedFish) {
      await this.reply(`${userDisplay}\n${this.getLockedFishMessage(lockedFish, '作为升级材料提交')}`);
      return;
    }
    const invalidFish = consumedFish.find(fish => getFishUpgradePoints(fish) <= 0);
    if (invalidFish) {
      await this.reply(`${userDisplay}\n只能提交 epic 或 legendary 鱼作为升级材料。`);
      return;
    }

    const invalidByMode = consumedFish.find(fish => fish?.rarity !== costType);
    if (invalidByMode) {
      const modeLabel = costType === 'epic' ? 'epic' : 'legendary';
      const invalidSummary = consumedFish
        .map((fish, idx) => `${uniqueDisplayIndexes[idx] + 1}:${fish.name}(${fish.rarity})`)
        .join('、');
      await this.reply(
        `${userDisplay}\n当前是 ${modeLabel} 升级模式，只能提交 ${modeLabel} 鱼。\n` +
        `你选中的材料：${invalidSummary}\n` +
        `请按 #查看鱼缸 里的展示序号重新选择，避免把别的稀有度鱼误提交。`
      );
      return;
    }

    const submittedPoints = consumedFish.reduce((sum, fish) => sum + getFishUpgradePoints(fish), 0);
    const progress = userData.tankUpgradeProgress;
    const remainingPoints = Math.max(0, Number(progress.requiredPoints || 0) - Number(progress.submittedPoints || 0));
    if (submittedPoints > remainingPoints) {
      await this.reply(`${userDisplay}\n当前只差 ${remainingPoints} 点升级，所选鱼会超额提交，请换一组材料。`);
      return;
    }

    removeOwnedFish(userData, consumedFish, { today: true, tank: true });
    progress.submittedPoints = Math.min(progress.requiredPoints, Number(progress.submittedPoints || 0) + submittedPoints);
    const fishSummary = consumedFish.map(fish => `${fish.name}(${fish.rarity})`).join('、');

    if (progress.submittedPoints >= progress.requiredPoints) {
      applyTankUpgrade(userData);
      const unlocked = scanAchievements(userData, this.fishTypes);
      userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
      userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
      saveFishData(data);

      await this.reply(
        `${userDisplay}\n已提交升级材料：${fishSummary}\n` +
        `升级进度已完成，鱼缸升级成功。\n` +
        `等级：${currentLevel} -> ${userData.tankLevel}\n` +
        `容量：${userData.fishTank.length}/${userData.tankCapacity}\n` +
        `每日钓鱼次数：${getDailyLimit(this.config, userData, getEquippedRod(userData))}次（本次升级+${TANK_UPGRADE_EXTRA_CASTS}竿）${this.formatAchievementUnlocks(unlocked)}`
      );
      return;
    }

    saveFishData(data);
    await this.reply(
      `${userDisplay}\n已提交升级材料：${fishSummary}\n` +
      `本次提交 ${submittedPoints} 点，当前升级进度：${this.getTankUpgradeProgressText(userData)}`
    );
  }

  async releaseFish(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = data[userId];
    if (!userData || !userData.fishTank || userData.fishTank.length === 0) {
      await this.reply(`${userDisplay}\n你的鱼缸是空的，没有可以放生的鱼。`);
      return;
    }
    normalizeUserData(userData);

    const displayIndexes = [...new Set(parseTankIndexes(e.msg))];
    if (displayIndexes.length === 0) {
      await this.reply(`${userDisplay}\n请带上鱼缸序号放生，例如：#放生鱼 1，多个序号可一起放生。`);
      return;
    }

    const sortedTank = getSortedTankWithIndex(userData.fishTank);
    const selectedEntries = displayIndexes.map(index => sortedTank[index]).filter(Boolean);
    if (selectedEntries.length !== displayIndexes.length) {
      await this.reply(`${userDisplay}\n鱼缸序号不存在，请先用 #查看鱼缸 确认序号。`);
      return;
    }

    const lockedFish = selectedEntries.find(item => isFishLocked(userData, item.fish));
    if (lockedFish) {
      await this.reply(`${userDisplay}\n${this.getLockedFishMessage(lockedFish.fish, '放生')}`);
      return;
    }

    const releasedFish = selectedEntries.map(item => item.fish);
    for (const { originalIndex } of [...selectedEntries].sort((left, right) => right.originalIndex - left.originalIndex)) {
      userData.fishTank.splice(originalIndex, 1);
    }
    removeOwnedFish(userData, releasedFish, { today: true, tank: false });
    const echoResult = applyReleaseEcho(userData, releasedFish);
    const gifts = grantReleaseEchoGifts(userData, echoResult?.promotedTiers || [], echoResult?.repeatGifts || []);
    const namesText = releasedFish.length <= 3
      ? releasedFish.map(fish => fish.name).join('、')
      : `${releasedFish.slice(0, 3).map(fish => fish.name).join('、')} 等 ${releasedFish.length} 条鱼`;
    const promotionText = echoResult?.promotedTiers?.length
      ? `\n水域回响晋阶：${echoResult.tierBefore.name} -> ${echoResult.tierAfter.name}。${echoResult.tierAfter.description}`
      : `\n水域回响：${echoResult?.tierAfter?.name || '静水'}。${echoResult?.tierAfter?.description || ''}`;
    const giftText = gifts.length ? `\n${gifts.join('；')}。` : '';
    saveFishData(data);
    await this.reply(`${userDisplay}\n已放生 ${namesText}。${promotionText}${giftText}\n可用 #放生回响 查看当前效果。`);
  }

  async showReleaseEcho(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    normalizeUserData(userData);
    const status = getReleaseEchoStatus(userData);
    const effect = getReleaseEchoEffect(userData);
    const nextText = status.nextTier
      ? `下一阶段：${status.nextTier.name}`
      : '已到最高阶段，后续放生仍会按周期获得奖励。';
    const recentText = status.lastRarity
      ? `最近一次放生的是${rarityLabel(status.lastRarity)}鱼。`
      : '还没有最近的放生记录。';
    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '水域回响',
        list: [
          {
            badge: '潮',
            title: status.tier.name,
            desc: status.tier.description,
            meta: effect.summary,
            tone: status.tier.level > 0 ? 'active' : 'note',
            fullWidth: true
          },
          {
            badge: '远',
            title: nextText,
            desc: describeReleaseEchoMemory(status.releasedCount),
            meta: recentText,
            tone: status.nextTier ? 'sky' : 'gold',
            fullWidth: true
          }
        ]
      },
      {
        group: '当前效果',
        list: [
          {
            badge: '鱼群',
            title: '放生效果已生效',
            desc: '水域亲和会在抛竿时持续生效，不需要额外装备。',
            tone: status.tier.level >= 1 ? 'positive' : 'neutral'
          },
          {
            badge: '潮礼',
            title: status.nextTier ? '阶段提升会发放奖励' : '最高阶段仍有周期奖励',
            desc: '奖励会自动加入钓鱼券或鱼饵库存。',
            meta: '不占鱼缸，也不会打断正常钓鱼。',
            tone: 'amber'
          }
        ]
      },
      {
        group: '继续探索',
        list: [
          {
            badge: '放',
            title: '#放生鱼 1 2 3',
            desc: '按 #查看鱼缸 的展示序号一次放生多条鱼；锁定鱼会被保护。',
            tone: 'lake',
            fullWidth: true
          },
          {
            badge: '听',
            title: '放生规则',
            desc: '不同稀有度提供不同进度，具体门槛不在面板展示。',
            tone: 'note',
            fullWidth: true
          }
        ]
      }
    ], ['lake', 'amber', 'sky']), { badgePrefix: '潮' });
    const fallback = [
      `${userDisplay}的放生回响`,
      `当前水域：${status.tier.name}`,
      status.tier.description,
      effect.summary,
      nextText,
      describeReleaseEchoMemory(status.releasedCount),
      recentText,
      '',
      '玩法：#放生鱼 1 2 3',
      '放生会累积水域亲和。阶段提升与后续周期奖励会自动结算。'
    ].join('\n');
    saveFishData(data);
    await replyWithPanel(this, {
      key: `release-echo-${userId}`,
      title: '放生回响',
      subtitle: `${status.tier.name} | ${status.tier.description}`,
      sections,
      footer: '使用 #放生鱼 继续累积放生进度。'
    }, fallback);
  }

  async giftFish(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const parsed = this.parseGiftFishCommand(e);
    if (parsed.error) {
      await this.reply(`${userDisplay}\n${parsed.error}`);
      return;
    }
    const { targetUserId, selector } = parsed;
    if (targetUserId === userId) {
      await this.reply(`${userDisplay}\n不能把鱼赠送给自己。`);
      return;
    }

    const userData = data[userId];
    if (!userData || !userData.fishTank || userData.fishTank.length === 0) {
      await this.reply(`${userDisplay}\n你的鱼缸是空的，没有可以赠送的鱼。`);
      return;
    }
    normalizeUserData(userData);
    const targetData = this.getOrCreateUser(data, targetUserId);

    const resolved = this.resolveTankFishSelection(userData, selector);
    if (resolved.error) {
      await this.reply(`${userDisplay}\n${resolved.error}`);
      return;
    }
    if (targetData.fishTank.length >= targetData.tankCapacity) {
      await this.reply(`${userDisplay}\n对方鱼缸已满，无法接收赠送。`);
      return;
    }

    const giftedFish = userData.fishTank[resolved.originalIndex];
    if (isFishLocked(userData, giftedFish)) {
      await this.reply(`${userDisplay}\n${this.getLockedFishMessage(giftedFish, '赠送')}`);
      return;
    }
    userData.fishTank.splice(resolved.originalIndex, 1);
    unlockFishById(userData, giftedFish.fishId);
    giftedFish.giftedFrom = userId;
    giftedFish.giftedAt = getNowTimestamp();
    removeOwnedFish(userData, giftedFish, { today: true, tank: false });
    targetData.fishTank.push(giftedFish);
    const seasonal = recordSeasonalFishCatch(targetData, giftedFish, { dateKey: getFishingDayKey(this.config), fishTypesMap: this.fishTypes });
    addFishHistory(targetData, giftedFish);
    const targetUnlocked = scanAchievements(targetData, this.fishTypes);
    targetData.achievementCatchRateBonus = getAchievementCatchRateBonus(targetData);
    targetData.achievementDailyCastBonus = getAchievementDailyCastBonus(targetData);
    saveFishData(data);
    const targetDisplay = getDisplayNameForUser(e, targetUserId);
    const targetAchievementText = this.formatAchievementUnlocks(targetUnlocked)
      .replace(/^\n\[钓鱼成就\]\s*/, '');
    await this.reply(
      `${userDisplay}\n已将 ${giftedFish.name}（${giftedFish.rarity}）赠送给 ${targetDisplay}。` +
      `\n鱼缸序号 ${resolved.displayIndex + 1} 已转出，对方会在鱼缸里收到这条鱼。` +
      (seasonal.newFloat ? `\n对方集齐赛季图鉴，永久解锁「${seasonal.newFloat.name}」。` : '') +
      (seasonal.rewardGranted ? '\n对方已获赛季免费祈愿。' : '') +
      (targetAchievementText ? `\n对方成就已结算：${targetAchievementText}` : '')
    );
  }

  async syncAllFishTanks(e) {
    if (!e.isMaster) {
      await this.reply('只有机器人主人才能使用此命令。');
      return;
    }

    const data = this.loadData();
    let syncCount = 0;
    let addedCount = 0;
    let replacedCount = 0;
    for (const userId in data) {
      const userData = data[userId];
      normalizeUserData(userData);
      if (!userData.today?.fish?.length) continue;

      let changed = false;
      for (const fish of userData.today.fish) {
        ensureFishId(fish);
        if (fish?.rarity === EASTER_EGG_RARITY) continue;
        const exists = userData.fishTank.some(item => isSameFish(item, fish));
        if (exists) continue;

        const tankResult = addFishToTank(userData, fish);
        if (tankResult.changed) {
          changed = true;
          if (tankResult.replaced) replacedCount++;
          if (tankResult.added) addedCount++;
        }
      }
      if (changed) syncCount++;
    }
    saveFishData(data);

    await this.reply(`鱼缸同步完成\n涉及用户数：${syncCount} 人\n新增鱼数量：${addedCount} 条\n替换鱼数量：${replacedCount} 条`);
  }

  async repairFishData(e) {
    if (!e.isMaster) {
      await this.reply('只有机器人主人才能使用此命令。');
      return;
    }

    const data = this.loadData();
    const summary = repairAllUsersFishData(data);
    if (summary.changed) {
      saveFishData(data);
    }

    await this.reply(
      `鱼数据修复完成\n` +
      `扫描用户：${summary.usersScanned} 人\n` +
      `修复用户：${summary.usersChanged} 人\n` +
      `补充 fishId：${summary.fishIdsAssigned} 条\n` +
      `清理今日重复鱼：${summary.todayDuplicatesRemoved} 条\n` +
      `清理鱼缸重复鱼：${summary.tankDuplicatesRemoved} 条\n` +
      `清理历史重复记录：${summary.historyDuplicatesRemoved} 条`
    );
  }

  async checkTodayFishRecord(e) {
    const data = this.loadData();
    const userData = data[String(e.user_id)] || null;
    if (userData) normalizeUserData(userData);
    const result = buildTodayFishRecordPanel(this.config, userData, '你', {
      isSelf: true,
      userId: String(e.user_id)
    });
    await replyWithPanel(this, result.panel, result.fallback);
  }

  async checkOthersFishRecord(e) {
    const targetUserId = getTargetUserId(e);
    if (!targetUserId) {
      await this.reply('请@某人或输入QQ号来查看鱼获。\n例如：#查看鱼获 @某人\n或：#查看鱼获 123456789');
      return;
    }

    const data = this.loadData();
    const userFish = data[targetUserId];
    if (userFish) normalizeUserData(userFish);
    const targetDisplay = await getSafeGroupMemberDisplayNameAsync(e, targetUserId, '某位钓友');
    const result = buildTodayFishRecordPanel(this.config, userFish || null, targetDisplay, {
      isSelf: String(e.user_id) === targetUserId,
      userId: targetUserId,
      key: `today-fish-${targetUserId}`
    });
    await replyWithPanel(this, result.panel, result.fallback);
  }

  async checkFishCollection(e) {
    const data = this.loadData();
    const userId = String(e.user_id);
    const userData = data[userId];
    if (!userData) {
      await this.reply('你还没有任何钓鱼记录，先去甩一竿吧。');
      return;
    }
    const unlocked = this.refreshAchievements(data, userId);
    const result = this.buildCollectionPanel(userData);
    const rewards = this.formatAchievementUnlocks(unlocked);
    result.panel.footer += rewards;
    result.fallback += rewards;
    await replyWithPanel(this, result.panel, result.fallback);
  }

  redeemSeasonFish(user, name, dateKey) {
    const choice = getRerunChoices(user, dateKey, this.fishTypes).find(item => item.fish.name === name);
    if (!choice) return '只能兑换自己还没集齐的往季鱼种。发送 #赛季复刻 查看可选鱼名。';
    const { fish, cost, season } = choice;
    if (user.tideStamps < cost) return `需要 ${cost} 潮印，目前有 ${user.tideStamps}。钓中 #鱼汛 目标即可获得。`;
    const egg = fish.rarity === EASTER_EGG_RARITY;
    if (!egg && user.fishTank.length >= user.tankCapacity) return '请先腾出一个鱼缸空位，本次未扣潮印。';

    const item = { ...createFishFromTemplate(fish, fish.rarity), mapId: 'pond', timestamp: getNowTimestamp() };
    ensureFishId(item);
    if (egg) {
      if (!unlockEasterEgg(user, name).added) return '无法重复收藏这条彩蛋鱼，本次未扣潮印。';
      user.hasEasterEgg = user.everCaughtEasterEgg = true;
    } else {
      addFishToTank(user, item);
    }
    user.tideStamps -= cost;
    const result = recordSeasonalFishCatch(user, item, { dateKey, fishTypesMap: this.fishTypes });
    // allTimeFish drives weekly and monthly catch rankings. A redemption isn't a cast.
    return [
      `「${season.name}」${name} 已加入${egg ? '彩蛋收藏' : '鱼缸'}，进度 ${result.progress.ownedCount}/${result.progress.totalCount}。`,
      `潮印 -${cost}，剩余 ${user.tideStamps}。`,
      result.newFloat ? `集齐图鉴，永久解锁「${result.newFloat.name}」！发送 #浮漂 查看。` : ''
    ].filter(Boolean).join('\n');
  }

  async handleSeasonRerun(e) {
    const id = String(e.user_id);
    if (activeFishingUsers.has(id)) return this.reply(FISHING_BUSY_MESSAGE);
    const data = this.loadData();
    const user = this.getOrCreateUser(data, id);
    const date = getFishingDayKey(this.config);
    const name = e.msg.replace(/^#赛季复刻/, '').trim();
    if (name) {
      const message = this.redeemSeasonFish(user, name, date);
      saveFishData(data);
      return this.reply(message);
    }
    const groups = new Map();
    for (const { season, fish, cost } of getRerunChoices(user, date, this.fishTypes)) {
      if (!groups.has(season.name)) groups.set(season.name, []);
      groups.get(season.name).push(`${fish.name}(${cost})`);
    }
    return this.reply([
      `赛季复刻 · 持有 ${user.tideStamps} 潮印`,
      '钓中 #鱼汛 目标积攒潮印，括号内为价格。',
      ...Array.from(groups, ([season, names]) => `${season}｜${names.join('、')}`),
      groups.size ? '发送 #赛季复刻 鱼名 直接兑换。除彩蛋鱼外需一个鱼缸空位。' : '往季图鉴已无缺鱼。',
      '集齐可得永久浮漂，往季不补发免费祈愿。'
    ].join('\n'));
  }

  async handleSeasonFloat(e) {
    const id = String(e.user_id);
    if (activeFishingUsers.has(id)) return this.reply(FISHING_BUSY_MESSAGE);
    const data = this.loadData();
    const user = this.getOrCreateUser(data, id);
    const key = e.msg.replace(/^#(?:赛季浮漂|浮漂|换漂)/, '').trim();
    const owned = user.seasonFloats;
    if (key === '卸下') {
      delete user.equippedFloat;
    } else if (key) {
      const target = owned.find((season, i) => key === String(i + 1) || key === SEASON_FLOATS[season].name);
      if (!target) return this.reply('没有找到已拥有的浮漂，请发送 #浮漂 查看编号。');
      user.equippedFloat = target;
    }
    saveFishData(data);
    const equipped = getEquippedFloat(user);
    if (key) return this.reply(equipped ? `已装备「${equipped.name}」。\n${equipped.scene}` : '已卸下浮漂。');
    return this.reply([
      '浮漂收藏 · 每季图鉴集齐后永久持有',
      ...owned.map((season, i) => `${i + 1}. ${SEASON_FLOATS[season].name} · ${SEASON_CATALOG[season].name}${user.equippedFloat === season ? '（使用中）' : ''}`),
      owned.length ? '发送 #换漂 编号或名称 查看专属手动抛竿演出，#换漂 卸下 可恢复默认。' : '用 #赛季鱼 查看进度，#赛季复刻 也可补齐往季。'
    ].join('\n'));
  }

  async showSeasonalFish(e) {
    const data = this.loadData();
    const userId = String(e.user_id);
    const userData = this.getOrCreateUser(data, userId);
    const todayKey = getFishingDayKey(this.config);
    const draws = settleActiveSeasonRewards(userData, todayKey, this.fishTypes);
    const result = this.buildSeasonalFishPanel(userData, todayKey);
    if (draws) {
      result.panel.footer += ` ｜ 补发免费祈愿 ×${draws}`;
      result.fallback += `\n补发免费祈愿 ×${draws}`;
    }
    saveFishData(data);
    await replyWithPanel(this, result.panel, result.fallback);
  }

  async showHistoricalSeasonalFish(e) {
    const data = this.loadData();
    const userId = String(e.user_id);
    const userData = this.getOrCreateUser(data, userId);
    const result = this.buildHistoricalSeasonalFishPanel(userData, getFishingDayKey(this.config));
    saveFishData(data);
    await replyWithPanel(this, result.panel, result.fallback);
  }

  async showHarbor(e) {
    if (!e.group_id) {
      await this.reply('渔港建设只能在群聊中进行。');
      return;
    }
    const world = this.ensureWorldState();
    const result = this.buildHarborPanel(e, world, e.group_id);
    saveWorldState(world);
    await replyWithPanel(this, result.panel, result.fallback);
  }

  async donateHarborCoins(e) {
    if (!e.group_id) {
      await this.reply('渔港建设只能在群聊中进行。');
      return;
    }
    const amount = Math.floor(Number(String(e.msg).match(/(\d+)$/)?.[1] || 0));
    const { userId, text: userDisplay } = getUserDisplay(e);
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, userId);
    if (!Number.isSafeInteger(amount) || amount <= 0 || userData.coins < amount) {
      await this.reply(`${userDisplay}\n请输入不超过当前鱼蛋的正整数，例如：#渔港建设 500。少于 ${HARBOR_BUFF_DONATION_THRESHOLD} 鱼蛋也可建设，但不会延长繁荣时间。当前鱼蛋：${userData.coins}`);
      return;
    }
    const world = this.ensureWorldState();
    const transaction = prepareHarborCoinDonation(world, {
      groupId: e.group_id,
      userId,
      amount,
      balanceBefore: userData.coins
    });
    if (!transaction) {
      await this.reply(`${userDisplay}\n渔港建设结算失败，本次没有扣除鱼蛋。`);
      return;
    }
    saveWorldState(world);
    userData.coins -= amount;
    markHarborDonationResourceSaved(userData, transaction.id);
    saveFishData(data);
    const committed = commitHarborDonation(world, transaction.id);
    if (!committed) {
      await this.reply(`${userDisplay}\n渔港建设进入待恢复状态，请勿重复捐赠。插件会自动恢复这笔结算。`);
      return;
    }
    const { result } = committed;
    saveWorldState(world);
    clearHarborDonationResourceSaved(userData, transaction.id);
    saveFishData(data);
    const levelText = result.levelAfter > result.levelBefore ? `\n渔港升级：Lv.${result.levelBefore} -> Lv.${result.levelAfter}` : '';
    const buffText = result.buffExtensionUnits > 0
      ? result.buffExtendedMs > 0
        ? `繁荣 Buff 已续期，${formatHarborBuffRemaining(result.harbor)}。`
        : '繁荣 Buff 已达到未来 30 天上限。'
      : `本次未满 ${HARBOR_BUFF_DONATION_THRESHOLD} 鱼蛋，不增加繁荣时间。`;
    const notice = `${userDisplay} 已捐赠 ${amount} 鱼蛋，获得 ${result.points} 建设值。${levelText} ${buffText} 当前鱼蛋：${userData.coins}`;
    const panel = this.buildHarborPanel(e, world, e.group_id, { notice });
    await replyWithPanel(this, panel.panel, panel.fallback);
  }

  async donateHarborFish(e) {
    if (!e.group_id) {
      await this.reply('渔港建设只能在群聊中进行。');
      return;
    }
    const { userId, text: userDisplay } = getUserDisplay(e);
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, userId);
    const selectorText = String(e.msg).replace(/^#渔港(?:捐鱼|贡献鱼)\s*/u, '').trim();
    const resolved = this.resolveTankFishSelection(userData, this.parseTankFishSelector(selectorText));
    if (resolved.error) {
      await this.reply(`${userDisplay}\n${resolved.error}`);
      return;
    }
    const fish = resolved.fish;
    const points = getHarborFishPoints(fish);
    if (points <= 0) {
      await this.reply(`${userDisplay}\n只有 common 到 legendary 鱼可以捐给渔港，彩蛋鱼不能捐赠。`);
      return;
    }
    if (isFishLocked(userData, fish)) {
      await this.reply(`${userDisplay}\n${this.getLockedFishMessage(fish, '捐给渔港')}`);
      return;
    }
    const fishId = String(fish.fishId || '').trim();
    if (!fishId) {
      await this.reply(`${userDisplay}\n这条鱼缺少唯一编号，请先使用 #修复鱼数据 后再捐赠。`);
      return;
    }
    const world = this.ensureWorldState();
    const transaction = prepareHarborFishDonation(world, {
      groupId: e.group_id,
      userId,
      points,
      fishId
    });
    if (!transaction) {
      await this.reply(`${userDisplay}\n渔港捐鱼结算失败，这条鱼没有被消耗。`);
      return;
    }
    saveWorldState(world);
    const [removedFish] = userData.fishTank.splice(resolved.originalIndex, 1);
    if (!removedFish || !isSameFish(removedFish, fish)) {
      if (removedFish) userData.fishTank.splice(resolved.originalIndex, 0, removedFish);
      cancelHarborDonation(world, transaction.id);
      saveWorldState(world);
      await this.reply(`${userDisplay}\n渔港捐鱼失败：鱼缸数据发生变化，请重新打开 #查看鱼缸 后再试。`);
      return;
    }
    removeOwnedFish(userData, fish, { today: true, tank: false });
    markHarborDonationResourceSaved(userData, transaction.id);
    saveFishData(data);
    const committed = commitHarborDonation(world, transaction.id);
    if (!committed) {
      await this.reply(`${userDisplay}\n渔港捐鱼进入待恢复状态，请勿重复操作。插件会自动恢复这笔结算。`);
      return;
    }
    const { result } = committed;
    saveWorldState(world);
    clearHarborDonationResourceSaved(userData, transaction.id);
    saveFishData(data);
    const levelText = result.levelAfter > result.levelBefore ? `\n渔港升级：Lv.${result.levelBefore} -> Lv.${result.levelAfter}` : '';
    const notice = `${userDisplay} 已将 ${fish.name}（${fish.rarity}）捐给渔港，获得 ${points} 建设值。${levelText} 捐鱼不增加繁荣 Buff 时间。`;
    const panel = this.buildHarborPanel(e, world, e.group_id, { notice });
    await replyWithPanel(this, panel.panel, panel.fallback);
  }

  async checkFishingRank(e) {
    const data = this.loadData();
    const rankList = Object.entries(data)
      .map(([userId, userData]) => {
        normalizeUserData(userData);
        return {
          userId,
          total: userData.total || 0,
          tankSize: userData.fishTank.length
        };
      })
      .filter(item => item.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    if (rankList.length === 0) {
      await this.reply('还没有可显示的钓鱼排行。');
      return;
    }

    let replyMsg = '钓鱼排行（总钓鱼次数）\n\n';
    rankList.forEach((item, index) => {
      const displayName = getDisplayNameForUser(e, item.userId);
      replyMsg += `${index + 1}. ${displayName} - ${item.total}次，鱼缸${item.tankSize}条\n`;
    });
    await this.reply(replyMsg.trim());
  }

  buildPeriodFishingRank(data, period = 'week') {
    const range = period === 'month' ? getMonthDateRange() : getWeekDateRange();
    return Object.entries(data)
      .map(([userId, userData]) => {
        normalizeUserData(userData);
        const casts = countHistoryItemsInDateRange(userData.castHistory, range);
        const catches = countHistoryItemsInDateRange(userData.allTimeFish, range);
        return {
          userId,
          casts,
          catches,
          tankSize: userData.fishTank.length,
          total: userData.total || 0
        };
      })
      .filter(item => item.casts > 0)
      .sort((a, b) => b.casts - a.casts || b.catches - a.catches || b.total - a.total)
      .slice(0, 10)
      .map(item => ({ ...item, range }));
  }

  async checkPeriodFishingRank(e, period = 'week') {
    const data = this.loadData();
    const rankList = this.buildPeriodFishingRank(data, period);
    const isMonth = period === 'month';
    const title = isMonth ? '每月钓鱼榜' : '每周钓鱼榜';
    const range = rankList[0]?.range || (isMonth ? getMonthDateRange() : getWeekDateRange());
    if (rankList.length === 0) {
      await this.reply(`${title}（${range.label}）\n\n本期还没有可显示的钓鱼记录。`);
      return;
    }

    let replyMsg = `${title}（${range.label}）\n\n`;
    rankList.forEach((item, index) => {
      const displayName = getDisplayNameForUser(e, item.userId);
      replyMsg += `${index + 1}. ${displayName} - ${item.casts}竿，上鱼${item.catches}条，鱼缸${item.tankSize}条\n`;
    });
    await this.reply(replyMsg.trim());
  }

  async checkWeeklyFishingRank(e) {
    await this.checkPeriodFishingRank(e, 'week');
  }

  async checkMonthlyFishingRank(e) {
    await this.checkPeriodFishingRank(e, 'month');
  }

  async checkFishKingRank(e) {
    const data = this.loadData();

    const rankList = Object.entries(data)
      .map(([userId, userData]) => {
        normalizeUserData(userData);
        const sortedTank = getSortedTankWithIndex(userData.fishTank).map(item => item.fish).slice(0, 5);
        const weights = [1.0, 0.7, 0.5, 0.35, 0.25];
        const score = sortedTank.reduce((sum, fish, index) => sum + this.getFishKingScore(fish) * (weights[index] || 0.2), 0);
        return {
          userId,
          score: Number(score.toFixed(2)),
          topFish: sortedTank[0]
        };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    if (rankList.length === 0) {
      await this.reply('还没有可显示的鱼王榜。');
      return;
    }

    let replyMsg = '鱼王榜（按鱼缸综合质量）\n\n';
    rankList.forEach((item, index) => {
      const topFishMsg = item.topFish ? `，镇缸鱼：${item.topFish.name}(${item.topFish.rarity})` : '';
      const displayName = getDisplayNameForUser(e, item.userId);
      replyMsg += `${index + 1}. ${displayName} - ${item.score}分${topFishMsg}\n`;
    });
    await this.reply(replyMsg.trim());
  }

async checkEasterEggCollection(e) {
    const data = this.loadData();
    const { text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, String(e.user_id));
    normalizeUserData(userData);
    // 读取收藏时顺手持久化旧存档迁移，深海彩蛋不会只在本次面板里短暂出现。
    saveFishData(data);
    const status = getEasterEggStatusSummary(userData);
    const ownedText = status.owned.length
      ? status.owned.map((name, index) => `彩蛋${index + 1}：${name}`).join('、')
      : '暂无';
    const pendingText = status.pendingName ? `${status.pendingName}（明日生效）` : '无';
    const hiddenCount = Math.max(0, Object.keys(EASTER_EGG_EFFECTS).length - status.owned.length);
    const effectItems = status.owned.map((name, index) => {
      const effect = EASTER_EGG_EFFECTS[name] || {};
      const isActive = status.activeName === name;
      const isPending = status.pendingName === name;
      const badges = [
        `第${index + 1}条`,
        '已收集',
        isActive ? '当前生效' : null,
        isPending ? '待切换' : null
      ].filter(Boolean).join(' | ');
      const sourceText = effect.sourceMap ? `来源：${effect.sourceMap}` : '';
      return {
        badge: `彩${index + 1}`,
        title: name,
        desc: effect.description || '效果已记录',
        meta: [badges, sourceText].filter(Boolean).join(' | '),
        tone: isActive ? 'active' : isPending ? 'warning' : 'positive'
      };
    });
    const statusGroups = [{
      group: '彩蛋状态',
      list: [
        { badge: '已收', title: `已收集 ${status.owned.length} 条`, desc: ownedText, tone: 'positive' },
        { badge: '生效', title: status.activeName || '当前无生效彩蛋', desc: status.activeDescription || '暂无效果', tone: status.activeName ? 'active' : 'neutral' },
        { badge: '待切', title: status.pendingName || '暂无待切换彩蛋', desc: pendingText, tone: status.pendingName ? 'warning' : 'neutral' },
        { badge: '切换', title: '#切换彩蛋 编号 / #装备彩蛋 编号', desc: '也可直接填写彩蛋名称；每天只能安排一次，次日生效。', tone: 'note' }
      ]
    }, {
      group: '彩蛋条目',
      list: [
        ...(effectItems.length ? effectItems : [{
          badge: '暂无',
          title: '还没有收集到彩蛋',
          desc: '继续钓鱼，特别的鱼影会在遇见后记录到这里。',
          tone: 'neutral',
          fullWidth: true
        }]),
        ...(hiddenCount > 0 ? [{
          badge: '未揭',
          title: `还有 ${hiddenCount} 条彩蛋未揭晓`,
          desc: '未遇见前不会提前显示名称和效果。',
          tone: 'neutral',
          fullWidth: true
        }] : [])
      ]
    }];
    const fallback = [
      '彩蛋收藏',
      `已收集：${status.owned.length} 条`,
      `当前生效：${status.activeDescription}`,
      `待切换：${pendingText}`,
      `收藏列表：${ownedText}`,
      '切换方式：#切换彩蛋 编号 / #装备彩蛋 编号，也可填写彩蛋名称'
    ].join('\n');

    await replyWithPanel(this, {
      key: `easter-egg-${e.user_id}`,
      title: '彩蛋收藏',
      subtitle: `${userDisplay} 的彩蛋生效状态`,
      sections: buildCardGridSections(statusGroups, { badgePrefix: '彩' }),
      footer: status.activeName ? `当前生效：${status.activeName}` : '当前未启用彩蛋效果'
    }, fallback);
  }

  async scheduleActiveEasterEgg(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    normalizeUserData(userData);

    const targetName = String(e.msg || '').replace(/^#(?:切换|装备|启用|使用)彩蛋\s*/, '').trim();
    if (!targetName) {
      await this.reply(`${userDisplay}\n请填写彩蛋收藏序号或名称，例如：#切换彩蛋 1 / #装备彩蛋 愿望锦鲤`);
      return;
    }

    const result = scheduleEasterEggSwitch(userData, targetName, getFishingDayKey(this.config));
    const resolvedName = result.pendingName || result.name || targetName;
    if (!result.ok) {
      if (result.reason === 'not_owned') {
        await this.reply(`${userDisplay}\n你还没有收集到 ${targetName}。可先用 #彩蛋收藏 查看已收集列表。`);
        return;
      }
      if (result.reason === 'already_active') {
        await this.reply(`${userDisplay}\n${resolvedName} 当前已经在生效。`);
        return;
      }
      if (result.reason === 'already_pending') {
        await this.reply(`${userDisplay}\n${resolvedName} 已经安排为明日生效。`);
        return;
      }
      if (result.reason === 'already_scheduled_today') {
        await this.reply(`${userDisplay}\n你今天已经安排过一次彩蛋切换了，请明天再改。`);
        return;
      }
      await this.reply(`${userDisplay}\n彩蛋切换安排失败。`);
      return;
    }

    saveFishData(data);
    const currentText = describeEasterEggEffects(userData);
    const nextText = getEasterEggStatusSummary(userData).pendingDescription;
    await this.reply(`${userDisplay}\n已安排明天切换为 ${resolvedName}。\n当前生效：${currentText}\n明日生效后将改为：${nextText}`);
  }

  parseGoldHumbleTargetCommand(msg = '', fishTypesMap = this.fishTypes) {
    const body = String(msg || '').replace(/^#(?:金谦指定|金谦目标)\s*/i, '').trim();
    if (!body) {
      return { empty: true };
    }
    if (/^(?:取消|清除|重置|无|none)$/i.test(body)) {
      return { clearPrompt: true };
    }
    if (/^(?:确认清除|确认取消|确认重置|确定清除|确定取消|确定重置|clear-confirm|confirm-clear)$/i.test(body)) {
      return { clear: true };
    }
    const rarityOnly = normalizeRarityKeyword(body);
    if (rarityOnly) {
      return { targetType: 'rarity', rarity: rarityOnly };
    }
    const tokens = body.split(/\s+/).filter(Boolean);
    let rarity = null;
    let fishName = body;
    if (tokens.length >= 2) {
      const parsedRarity = normalizeRarityKeyword(tokens[0]);
      if (parsedRarity) {
        rarity = parsedRarity;
        fishName = tokens.slice(1).join(' ');
      }
    }
    fishName = normalizeFishTemplateName(fishName);
    const candidates = findFishTemplatesByName(fishName, fishTypesMap);
    if (!candidates.length) {
      return { error: `鱼池里没有找到 ${fishName || body}。示例：#金谦指定 虹鳟 / #金谦目标 rare 金龙鱼 / #金谦指定 rare` };
    }
    if (!rarity) {
      if (candidates.length === 1) {
        rarity = candidates[0].rarity;
      } else {
        return { error: `${fishName} 有多个稀有度版本，请补充 common / rare 等稀有度。` };
      }
    }
    const template = getActiveFishPool(fishTypesMap, rarity).find(item => item.name === fishName);
    if (!template) {
      const inactiveTemplate = (fishTypesMap?.[rarity] || []).find(item => item.name === fishName);
      if (inactiveTemplate?.seasonal) return { error: `${fishName} 是限时鱼，当前活动期外暂时不能指定。` };
      return { error: `${fishName} 不属于 ${rarity}，可用稀有度：${candidates.map(item => item.rarity).join(' / ')}` };
    }
    return { targetType: 'fish', name: fishName, rarity, template };
  }

  async setGoldHumbleRodTarget(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const mapContext = this.getUserMapContext(userData);
    const targetMapId = mapContext.id;
    const targetFishTypes = mapContext.fishTypes || this.fishTypes;
    const rod = Object.values(ROD_CATALOG).find(item => item.targetFishEffect?.type === 'gold_humble');
    if (!rod || !userData.rodsOwned?.includes(rod.id)) {
      await this.reply(`${userDisplay}\n你还没有金满而谦虚之竿，无法指定目标鱼。`);
      return;
    }

    const parsed = this.parseGoldHumbleTargetCommand(e.msg, targetFishTypes);
    if (parsed.error) {
      await this.reply(`${userDisplay}\n${parsed.error}`);
      return;
    }
    if (!userData.rodTargets || typeof userData.rodTargets !== 'object') userData.rodTargets = {};
    if (!userData.rodTargetChangeDates || typeof userData.rodTargetChangeDates !== 'object') userData.rodTargetChangeDates = {};
    const todayKey = getFishingDayKey(this.config);
    const lastChangeDate = getRodTargetChangeDateForMap(userData, rod.id, targetMapId);
    const currentTarget = resolveRodTarget(userData, rod, {
      mapId: targetMapId,
      fishTypes: targetFishTypes
    });
    if (parsed.empty || parsed.clearPrompt) {
      const currentText = getGoldHumbleTargetDisplayName(currentTarget);
      const actionText = parsed.clearPrompt ? '已收到清除请求，但还没有修改目标。' : '没有填写指定鱼，本次不会修改目标。';
      await this.reply(
        `${userDisplay}\n${actionText}\n` +
        `当前目标：${currentText}\n` +
        `要指定单条鱼，请发送：#金谦指定 鱼名\n` +
        `要指定整个稀有度，请发送：#金谦指定 rare\n` +
        `要清除目标，请确认发送：#金谦指定 确认清除`
      );
      return;
    }
    const isNoopClear = parsed.clear && !currentTarget;
    if (!isNoopClear && lastChangeDate === todayKey) {
      await this.reply(
        `${userDisplay}\n${rod.name} 每天最多调整 1 次目标。你今天已经调整过了，请明天再改。\n` +
        `当前目标：${getGoldHumbleTargetDisplayName(currentTarget)}`
      );
      return;
    }
    if (parsed.clear) {
      clearRodTargetForMap(userData, rod.id, targetMapId);
      if (!isNoopClear) setRodTargetChangeDateForMap(userData, rod.id, targetMapId, todayKey);
      saveFishData(data);
      await this.reply(`${userDisplay}\n已清除${mapContext.name}中 ${rod.name} 的指定目标。`);
      return;
    }

    if (parsed.targetType === 'rarity') {
      const rawPool = getActiveFishPool(targetFishTypes, parsed.rarity);
      if (!rawPool.length) {
        await this.reply(`${userDisplay}\n鱼池里还没有 ${rarityLabel(parsed.rarity)} 鱼，暂时不能指定这个稀有度。`);
        return;
      }
      if (parsed.rarity === EASTER_EGG_RARITY) {
        const ownedEggs = new Set(getOwnedEasterEggCollection(userData));
        const availableEggs = rawPool.filter(item => !ownedEggs.has(item.name));
        if (!availableEggs.length) {
          await this.reply(`${userDisplay}\n彩蛋鱼已经全部收集过了，彩蛋鱼不会重复钓起。建议指定其他稀有度或具体鱼。`);
          return;
        }
      }
      const profile = getGoldHumbleTargetProfile(rod.targetFishEffect, parsed.rarity, parsed);
      setRodTargetForMap(userData, rod.id, targetMapId, {
        type: 'rarity',
        rarity: parsed.rarity,
        updatedAt: getNowTimestamp(),
        updatedDate: todayKey
      });
      setRodTargetChangeDateForMap(userData, rod.id, targetMapId, todayKey);
      saveFishData(data);
      await this.reply(
        `${userDisplay}\n${rod.name} 已在${mapContext.name}指定目标：${rarityLabel(parsed.rarity)} 稀有度。\n` +
        `金线会追踪这一整档鱼影；钓到 ${rarityLabel(parsed.rarity)} 鱼时都会判定命中目标。\n` +
        `整稀有度目标范围更宽，命中奖励降低为 +${profile.rewardCoins} 鱼蛋；今天的目标调整次数已用完。`
      );
      return;
    }

    if (parsed.rarity === EASTER_EGG_RARITY && getOwnedEasterEggCollection(userData).includes(parsed.name)) {
      await this.reply(`${userDisplay}\n${parsed.name} 已经收集过，彩蛋鱼不会重复钓起。建议指定还没收集到的彩蛋鱼。`);
      return;
    }

    const ownedEggs = new Set(getOwnedEasterEggCollection(userData));
    const rawPool = getActiveFishPool(targetFishTypes, parsed.rarity);
    const distractorPool = parsed.rarity === EASTER_EGG_RARITY
      ? rawPool.filter(item => item.name === parsed.name || !ownedEggs.has(item.name))
      : rawPool;
    const profile = getGoldHumbleTargetProfile(rod.targetFishEffect, parsed.rarity, parsed, distractorPool.length);
    const distractors = pickGoldHumbleDistractors(distractorPool, parsed.name, profile.distractorCount);
    setRodTargetForMap(userData, rod.id, targetMapId, {
      type: 'fish',
      name: parsed.name,
      rarity: parsed.rarity,
      distractors,
      updatedAt: getNowTimestamp(),
      updatedDate: todayKey
    });
    setRodTargetChangeDateForMap(userData, rod.id, targetMapId, todayKey);
    saveFishData(data);
    const intruderText = distractors.length > 1
      ? '几道同稀有度的鱼影也趁乱闯了进去'
      : distractors.length === 1
        ? '一道同稀有度的鱼影也不小心闯了进去'
        : '这次倒是没有别的鱼影挤进来';
    await this.reply(
      `${userDisplay}\n${rod.name} 已在${mapContext.name}指定目标：${parsed.name}（${parsed.rarity}）。\n` +
      `金线已锁定该鱼种，${intruderText}。\n` +
      `接下来钓到 ${parsed.rarity} 鱼时，${parsed.name} 在同稀有度里的出现感会大大增加；命中真正目标奖励 +${profile.rewardCoins} 鱼蛋；今天的目标调整次数已用完。`
    );
  }

  async checkFishTank(e) {
    const data = this.loadData();
    const selfUserId = String(e.user_id);
    const targetUserId = getTargetUserId(e) || selfUserId;
    const isSelf = targetUserId === selfUserId;
    const userData = this.getOrCreateUser(data, targetUserId);
    normalizeUserData(userData);
    const ownerDisplay = isSelf
      ? '你'
      : await getSafeGroupMemberDisplayNameAsync(e, targetUserId, '某位钓友');
    const ownerTitle = isSelf ? '你的鱼缸' : `${ownerDisplay}的鱼缸`;
    const sortedEntries = getSortedTankEntries(userData);
    const sortedFish = sortedEntries.map(item => annotateFishLock(userData, item.fish));
    const rod = getEquippedRod(userData);
    const harborEffect = this.getFishingHarborEffect(e.group_id);
    const health = this.getUserHealthState(userData, e.group_id, harborEffect);
    const rescueAvailable = hasDeepSeaRescueGuarantee(userData)
      ? getAvailableDeepSeaRescueFish(userData, getFishingDayKey(this.config))
      : [];
    const progressText = this.getTankUpgradeProgressText(userData);
    const easterEggStatus = getEasterEggStatusSummary(userData);
    const releaseEchoStatus = getReleaseEchoStatus(userData);
    const releaseEchoEffect = getReleaseEchoEffect(userData);
    const easterEggOwnedText = easterEggStatus.owned.length ? easterEggStatus.owned.join('、') : '暂无';
    const easterEggPendingText = easterEggStatus.pendingName ? `${easterEggStatus.pendingName}（明日生效）` : '无';
    const baitInventoryText = getOwnedBaitsDisplaySummary(userData) || '无';
    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '鱼缸状态',
        list: [
          {
            badge: '生命',
            title: this.formatHealthText(health),
            desc: '深海专属生存状态，每日刷新；鱼缸和渔港等级会扩大上限。',
            meta: health.current <= 0 ? '今日无法继续深海钓鱼' : '可用 #地图 深海裂谷 下潜',
            tone: health.current <= 0 ? 'warning' : 'positive',
            fullWidth: true
          },
          {
            badge: '容量',
            title: `${userData.fishTank.length}/${userData.tankCapacity}`,
            desc: `鱼缸等级 ${userData.tankLevel || 0}`,
            meta: `升级进度：${progressText} | 已锁定 ${getLockedFishIds(userData).length} 条`,
            tone: 'active'
          },
          {
            badge: '次数',
            title: getFishingLimitText(this.config, userData, rod, getFishingUsageOptions(this.config)),
            desc: `鱼蛋 ${userData.coins} | 钓鱼券 ${userData.tickets}`,
            meta: `${getSegmentedCastReturnStatusText(this.config, getDailyLimit(this.config, userData, rod), getFishingUsageOptions(this.config))} | 总钓鱼次数 ${userData.total || 0}`,
            tone: 'positive'
          }
        ]
      },
      ...(hasDeepSeaRescueGuarantee(userData) ? [{
        group: '深海逃鱼',
        list: [{
          badge: '保底',
          title: rescueAvailable.length ? `今日有 ${rescueAvailable.length} 条逃脱鱼待处理` : '今天没有逃脱鱼记录',
          desc: '血条不足而逃走的鱼会在次日短暂留下，可选择付费收回或放生。',
          meta: rescueAvailable.length ? '使用 #深海保底 查看列表' : '生命值不足时会自动记录',
          tone: rescueAvailable.length ? 'warning' : 'neutral',
          fullWidth: true
        }]
      }] : []),
      {
        group: '装备与库存',
        list: [
          {
            badge: '鱼竿',
            title: rod.name,
            desc: `鱼竿库存：${getOwnedRodsSummary(userData) || '无'}`,
            tone: 'plum'
          },
          {
            badge: '鱼饵',
            title: getBaitDisplayName(getEquippedBait(userData)),
            desc: `鱼饵库存：${baitInventoryText}`,
            tone: 'sky'
          }
        ]
      },
      {
        group: '彩蛋状态',
        list: [
          {
            badge: '收藏',
            title: `已收集 ${easterEggStatus.owned.length} 条`,
            desc: easterEggOwnedText,
            tone: 'positive'
          },
          {
            badge: '生效',
            title: easterEggStatus.activeDescription,
            desc: `待切换：${easterEggPendingText}`,
            tone: easterEggStatus.pendingName ? 'warning' : 'active'
          }
        ]
      },
      {
        group: '水域回响',
        list: [{
          badge: '潮',
          title: releaseEchoStatus.tier.name,
          desc: releaseEchoEffect.summary,
          meta: releaseEchoStatus.nextTier
            ? `下一阶段：${releaseEchoStatus.nextTier.name} | 使用 #放生回响 查看详情`
            : '后续放生会按周期获得奖励 | 使用 #放生回响 查看详情',
          tone: releaseEchoStatus.tier.level > 0 ? 'sky' : 'note',
          fullWidth: true
        }]
      },
      {
        group: '鱼缸鱼获',
        list: sortedEntries.length
          ? [
            ...sortedEntries.slice(0, 16).map(item => ({
              badge: `${item.displayIndex + 1}`,
              badgeOverlay: item.locked ? '锁定' : '',
              title: `${item.fish.name} (${rarityLabel(item.fish.rarity)})${item.locked ? ' · 已锁定' : ''}`,
              desc: `${item.fish.length}cm / ${item.fish.weight}kg`,
              meta: item.locked ? `鱼缸序号 ${item.displayIndex + 1} | 已锁定，解锁前不能操作` : `鱼缸序号 ${item.displayIndex + 1}`,
              tone: getFishCardTone(item.fish, item.locked)
            })),
            ...(sortedEntries.length > 16 ? [{
              badge: '余量',
              title: `还有 ${sortedEntries.length - 16} 条未展示`,
              desc: '当前面板只展示前 16 条排序后的鱼获',
              tone: 'neutral',
              fullWidth: true
            }] : [])
          ]
          : [{
            badge: '空',
            title: '鱼缸里还没有鱼',
            desc: '先去 #钓鱼 或 #钓鱼极速版 甩几竿吧',
            tone: 'warning',
            fullWidth: true
          }]
      }
    ], ['health', 'plum', 'amber', 'sky', 'sky']), { badgePrefix: '缸' });

    const fallbackText = [
      ownerTitle,
      `当前收藏 ${sortedFish.length} 条鱼`,
      ...sortedFish.map((fish, index) => formatFishLine(fish, index)),
      `鱼缸容量：${userData.fishTank.length}/${userData.tankCapacity}`,
      this.formatHealthText(health),
      ...(hasDeepSeaRescueGuarantee(userData) ? [`深海逃脱鱼记录：${rescueAvailable.length} 条（使用 #深海保底 查看）`] : []),
      `鱼缸等级：${userData.tankLevel || 0}/${MAX_TANK_LEVEL}`,
      `升级进度：${progressText}`,
      `今日钓鱼次数：${getFishingLimitText(this.config, userData, rod, getFishingUsageOptions(this.config))}`,
      `鱼竿库存：${getOwnedRodsSummary(userData) || '无'}`,
      `彩蛋加成：${describeEasterEggEffects(userData)}`,
      `彩蛋收藏：${easterEggOwnedText}`,
      `水域回响：${releaseEchoStatus.tier.name}（${releaseEchoEffect.summary}）`,
      `待切换：${easterEggPendingText}`,
      `总共钓鱼次数：${userData.total || 0}`
    ].join('\n');

    await replyWithPanel(this, {
      key: `tank-${targetUserId}`,
      title: ownerTitle,
      subtitle: `当前鱼竿：${rod.name} | 当前鱼饵：${getBaitDisplayName(getEquippedBait(userData))} | 鱼蛋 ${userData.coins}`,
      sections,
      footer: `总钓鱼次数：${userData.total || 0} | 彩蛋加成：${describeEasterEggEffects(userData)} | #放生回响 查看当前效果`
    }, fallbackText);
  }

  async checkEmptyHandsList(e) {
    const data = this.loadData();
    const emptyHandsList = [];
    for (const userId in data) {
      const userData = data[userId];
      if (userData.today.count > 0 && Number(userData.today.catches || 0) === 0) {
        emptyHandsList.push({ userId, count: userData.today.count });
      }
    }
    if (emptyHandsList.length === 0) {
      await this.reply('今天还没有人空军。');
      return;
    }
    emptyHandsList.sort((a, b) => b.count - a.count);
    let replyMsg = '今日空军榜（钓了鱼但一条鱼都没钓到）：\n\n';
    for (let i = 0; i < emptyHandsList.length; i++) {
      const user = emptyHandsList[i];
      const displayName = getDisplayNameForUser(e, user.userId);
      replyMsg += `${i + 1}. ${displayName} - 钓了${user.count}次，全军覆没\n`;
    }
    await this.reply(replyMsg.trim());
  }

  async handleMarketCommand(e) {
    const command = parseMarketCommand(e.msg);
    if (!command) return;

    if (command.action === 'show') {
      await this.showMarket(e);
      return;
    }

    if (command.action === 'buy') {
      await this.buyMarketItem(e, command.keyword);
      return;
    }

    if (command.action === 'recycle') {
      await this.recycleMarketItem(e, command.keyword);
      return;
    }

    if (command.action !== 'sell') return;

    if (!command.keyword) {
      const { text: userDisplay } = getUserDisplay(e);
      await this.reply(`${userDisplay}\n请指定要出售的鱼，例如：#售鱼 1 / #售鱼 common / #售鱼 鱼缸虹鳟 / #售鱼 全部。`);
      return;
    }

    await this.sellFish(e, command.keyword);
  }

  async showMarket(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const tank = getSortedTankWithIndex(userData.fishTank).map(item => item.fish);
    const commonPreview = tank.filter(fish => fish.rarity === 'common').slice(0, 3);
    const previewCoins = commonPreview.reduce((sum, fish) => sum + getFishSellValue(fish), 0);
    const baitList = getBuiltinBuyableBaitList();
    const rodList = getBuyableRodList();
    const utilityItems = Object.values(SHOP_ITEMS).filter(item => item.type === 'ticket' || item.type === 'custom_bait');

    const groups = applyGroupThemes([
      {
        group: '摊位总览',
        list: [
          buildEquipCardItem({
            badge: '鱼蛋',
            title: `${userData.coins} 鱼蛋`,
            desc: `钓鱼券 ${userData.tickets} 张`,
            meta: `示例预估：卖出 ${commonPreview.length} 条 common 约得 ${previewCoins} 鱼蛋`,
            tone: 'active'
          }),
          buildEquipCardItem({
            badge: '装备',
            title: getEquippedRod(userData).name,
            desc: `当前鱼饵：${getBaitDisplayName(getEquippedBait(userData))}`,
            meta: `鱼缸现有 ${tank.length} 条鱼`,
            tone: 'positive'
          })
        ]
      },
      {
        group: '交易说明',
        list: [
          {
            badge: '售鱼',
            title: '#售鱼 1 / #售鱼 鱼缸8 / #售鱼 鱼缸虹鳟 / #售鱼 鱼缸 uncommon',
            desc: '支持按今日鱼获编号、鱼缸序号、同名鱼顺序、稀有度或全部出售。',
            meta: '#售鱼 1 对应 #今日鱼获 里显示的第 1 条；已锁定的鱼不会被出售。',
            tone: 'amber'
          },
          {
            badge: '回收',
            title: '#鱼市回收 鱼竿 / #鱼市回收 鱼竿1',
            desc: '可以按回收列表序号或鱼竿名回收，不一定等于鱼竿面板里的序号。',
            meta: '回收前需要先卸下当前装备中的鱼竿。',
            tone: 'coral'
          }
        ]
      },
      {
        group: '鱼饵区',
        list: baitList.map((bait, index) => ({
          badge: `饵${index + 1}`,
          title: getBaitDisplayName(bait),
          desc: getBaitDisplayDescription(bait),
          meta: getBaitPackText(bait),
          tone: userData.baitInventory?.[bait.id] > 0 ? 'positive' : 'sky'
        }))
      },
      {
        group: '鱼竿区',
        list: rodList.map((rod, index) => ({
          badge: `竿${index + 1}`,
          title: rod.name,
          desc: rod.description,
          meta: `${rod.price}鱼蛋`,
          tone: userData.rodsOwned?.includes(rod.id) ? 'positive' : 'plum'
        }))
      },
      {
        group: '功能区',
        list: utilityItems.map((item, index) => ({
          badge: `功${index + 1}`,
          title: item.name,
          desc: item.description,
          meta: `${item.price}鱼蛋`,
          tone: 'gold'
        }))
      }
    ], ['lake', 'slate', 'sky', 'plum', 'amber']);
    const sections = buildCardGridSections(groups, { badgePrefix: '市' });

    const fallback = [
      '鱼市',
      `鱼蛋：${userData.coins} | 钓鱼券：${userData.tickets}`,
      `当前鱼竿：${getEquippedRod(userData).name}`,
      `当前鱼饵：${getBaitDisplayName(getEquippedBait(userData))}`,
      '',
      '鱼饵区：',
      ...baitList.map((bait, index) => `鱼饵${index + 1} | ${getBaitDisplayName(bait)} - ${getBaitPackText(bait)} - ${getBaitDisplayDescription(bait)}`),
      '',
      '鱼竿区：',
      ...rodList.map((rod, index) => `鱼竿${index + 1} | ${rod.name} - ${rod.price}鱼蛋 - ${rod.description}`),
      '',
      '功能区：',
      ...utilityItems.map(item => `${item.name} - ${item.price}鱼蛋 - ${item.description}`)
    ].join('\n');

    await replyWithPanel(this, {
      key: `market-${e.user_id}`,
      title: '鱼市',
      subtitle: '卖多余鱼换鱼蛋，再购入鱼饵、额外钓鱼券和鱼竿。',
      sections,
      footer: '购买格式：#鱼市购买 鱼饵1 / #鱼市购买 鱼饵1*5 / #鱼市购买 鱼竿1 / #鱼市 自定义鱼饵 仙桃；回收格式：#鱼市回收 鱼竿1；炼竿预览：#炼竿预览 1'
    }, fallback);
  }

  buildLotteryResultPanel(userDisplay, userData, result) {
    const grandCount = result.results.filter(item => item.isGrandPrize).length;
    const grandName = result.grandPlugin?.name || '限定愿品';
    const grandStatus = result.grandAvailableAfter
      ? `大奖进度 ${result.pityAfter}/${result.pityLimit || 100}`
      : '当前限定愿品已获得，保底进度不再累计。';
    const rewardLines = result.results.map((item, index) => {
      const reward = item.reward || {};
      const prefix = item.isGrandPrize ? (item.pityHit ? '保底牵引' : '限定愿品') : `愿${index + 1}`;
      return `${prefix} | ${reward.title || reward.type} | ${reward.desc || ''} | ${getLotteryRewardResultMetaText(reward, item)}`;
    });
    const groups = applyGroupThemes([
      {
        group: '祈愿结算',
        list: [
          {
            badge: '次数',
            title: `${result.drawCount} 连`,
            desc: `付费 ${result.paidDraws} 次，免费 ${result.freeUsed} 次，消耗 ${result.totalCost} 鱼蛋`,
            meta: `${userDisplay} 当前鱼蛋 ${userData.coins} | 免费祈愿 ${result.freeDrawsAfter}`,
            tone: 'active'
          },
          {
            badge: '限定',
            title: grandCount > 0 ? `获得 ${grandCount} 次` : '本次未获得限定愿品',
            desc: grandName,
            meta: grandStatus,
            tone: grandCount > 0 ? 'legendary' : 'neutral'
          }
        ]
      },
      {
        group: '愿品明细',
        list: result.results.map((item, index) => {
          const reward = item.reward || {};
          return {
            badge: item.isGrandPrize ? (item.pityHit ? '保底' : '限定') : `愿${index + 1}`,
            title: reward.title || reward.type,
            desc: reward.desc || '已发放到背包',
            meta: getLotteryRewardResultMetaText(reward, item),
            tone: item.isGrandPrize ? 'legendary' : reward.type === 'coins' ? 'gold' : reward.type === 'bait' ? 'sky' : reward.type === 'lottery_free_draw' ? 'active' : 'positive'
          };
        })
      }
    ], ['gold', 'lake']);
    const fallback = [
      '钓鱼祈愿结果',
      `${userDisplay} 祈愿 ${result.drawCount} 次，付费 ${result.paidDraws} 次，免费 ${result.freeUsed} 次，消耗 ${result.totalCost} 鱼蛋。`,
      ...rewardLines,
      grandStatus,
      `免费祈愿剩余：${result.freeDrawsAfter}`,
      `当前鱼蛋：${userData.coins}`
    ].join('\n');
    return {
      panel: {
        key: `fish-lottery-${getNowTimestamp()}`,
        title: '钓鱼祈愿结果',
        subtitle: grandCount > 0 ? `${grandName} 已加入库存` : '本次未获得限定愿品',
        sections: buildCardGridSections(groups, { badgePrefix: '愿' }),
        footer: '继续使用：#钓鱼祈愿 / #钓鱼祈愿10 / #钓鱼十连 / #钓鱼祈愿清单 / #钓鱼祈愿大奖 大奖名'
      },
      fallback
    };
  }

  async showFishingLotteryPool(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const grandPlugin = getPreferredLotteryGrandPrizePlugin(userData);
    const grandAvailable = isLotteryGrandPrizeAvailable(userData, grandPlugin);
    const pool = getLotteryPoolSummary({ grandAvailable, grandPluginId: grandPlugin?.id });
    const pityNow = Number(userData.lotteryPity || 0);
    const pityLimit = Math.max(1, Number(pool.config.grandPrize.pityDraws || 100));
    const grandStatusText = grandAvailable
      ? `大奖进度 ${pityNow}/${pityLimit}`
      : '当前限定愿品已获得，保底进度不再累计。';
    const grandRate = grandAvailable ? Number(pool.config.grandPrize.rate || 0) : 0;
    const regularRateTotal = grandAvailable ? Math.max(0, 1 - grandRate) : 1;
    const regularWeightTotal = pool.regularRewards
      .reduce((sum, item) => sum + Math.max(0, Number(item.weight || 0)), 0);
    const getRegularProbability = reward => regularWeightTotal > 0
      ? Math.max(0, Number(reward.weight || 0)) / regularWeightTotal * regularRateTotal
      : 0;
    const regularRewards = pool.regularRewards.map(reward => {
      const probability = getRegularProbability(reward);
      return {
        badge: reward.type === 'coins' ? '丸' : reward.type === 'bait' ? '饵' : reward.type === 'ticket' ? '券' : reward.type === 'lottery_free_draw' ? '愿' : reward.type === 'health_potion' ? '血' : '品',
        title: reward.title || reward.id || reward.type,
        desc: reward.desc || '普通愿品',
        meta: `概率约 ${formatLotteryProbability(probability)} | ${getLotteryRewardPreviewMetaText(reward)}`,
        tone: reward.type === 'coins' ? 'gold' : reward.type === 'bait' ? 'sky' : reward.type === 'lottery_free_draw' ? 'active' : 'positive'
      };
    });
    const groups = applyGroupThemes([
      {
        group: '祈愿规则',
        list: [
          {
            badge: '费用',
            title: `${pool.config.cost} 鱼蛋 / 次`,
            desc: `单次最多 ${pool.config.maxDrawsPerCommand} 连`,
            meta: `你当前有 ${userData.coins} 鱼蛋 | 免费祈愿 ${Number(userData.lotteryFreeDraws || 0)}`,
            tone: 'active'
          },
          {
            badge: '提示',
            title: '愿品会直接入账',
            desc: '鱼蛋、鱼饵、钓鱼券和免费祈愿都会在结算后自动加入',
            meta: '清单仅作愿池预览，实际获得以结算为准',
            tone: 'gold'
          },
          {
            badge: '限定',
            title: pool.grandPlugin?.name || '暂未开放',
            desc: grandAvailable
              ? `${pool.grandPlugin?.description || '限定愿品已加入本期愿池。'}`
              : '你已经获得过当前限定愿品，本期不再重复发放。',
            meta: grandAvailable ? `${grandStatusText} | 概率约 ${formatLotteryProbability(grandRate)}` : grandStatusText,
            tone: 'legendary',
            fullWidth: true
          }
        ]
      },
      {
        group: '普通愿品',
        list: regularRewards
      }
    ], ['gold', 'sky']);
    const fallback = [
      '钓鱼祈愿清单',
      `${pool.config.cost}鱼蛋/次，单次最多 ${pool.config.maxDrawsPerCommand} 连`,
      `免费祈愿：${Number(userData.lotteryFreeDraws || 0)}`,
      `限定愿品：${pool.grandPlugin?.name || '暂未开放'}（${grandStatusText}）`,
      ...pool.regularRewards.map(item => `${item.title || item.id || item.type} | 概率约 ${formatLotteryProbability(getRegularProbability(item))} | ${getLotteryRewardPreviewMetaText(item)}`)
    ].join('\n');
    await replyWithPanel(this, {
      key: `fish-lottery-pool-${e.user_id}`,
      title: '钓鱼祈愿清单',
      subtitle: `当前大奖：${pool.grandPlugin?.name || '暂未开放'} | 100鱼蛋一次`,
      sections: buildCardGridSections(groups, { badgePrefix: '愿' }),
      footer: '祈愿：#钓鱼祈愿 / #钓鱼祈愿10 / #钓鱼十连；切换大奖：#钓鱼祈愿大奖 大奖名'
    }, fallback);
  }

  async setFishingLotteryGrandPrize(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const keyword = String(e.msg || '')
      .replace(/^#钓鱼祈愿(?:大奖|目标|切换|选择)\s*/, '')
      .trim();

    if (!keyword) {
      const current = getPreferredLotteryGrandPrizePlugin(userData);
      const lines = getLotteryGrandPrizeList().map(plugin => {
        const owned = userData.lotteryGrandPrizes?.includes(plugin.id);
        const currentMark = plugin.id === current?.id ? '当前' : '可选';
        return `${plugin.name} - ${currentMark}${owned ? '，已获得' : ''} - ${plugin.description || ''}`;
      });
      await this.reply(`${userDisplay}\n当前祈愿大奖：${current?.name || '未设置'}\n可切换：\n${lines.join('\n')}\n格式：#钓鱼祈愿大奖 大奖名`);
      return;
    }

    const target = resolveLotteryGrandPrizePlugin(keyword);
    if (!target) {
      await this.reply(`${userDisplay}\n没有找到这个祈愿大奖。可选：${getLotteryGrandPrizeList().map(item => item.name).join('、')}`);
      return;
    }

    userData.preferredLotteryGrandPrizeId = target.id;
    saveFishData(data);
    const ownedText = userData.lotteryGrandPrizes?.includes(target.id)
      ? '你已经获得过这个大奖，当前大奖池会显示为已获得。'
      : `保底进度会继续按当前记录累计：${Number(userData.lotteryPity || 0)}/${Math.max(1, Number(getLotteryPoolSummary({ grandPluginId: target.id }).config.grandPrize.pityDraws || 100))}`;
    await this.reply(`${userDisplay}\n已将祈愿大奖切换为：${target.name}\n${target.description || ''}\n${ownedText}`);
  }

  async handleFishingLottery(e) {
    const parsed = parseLotteryCommand(e.msg);
    if (!parsed) {
      await this.reply('格式：#钓鱼祈愿 / #钓鱼祈愿10 / #钓鱼十连 / #钓鱼祈愿清单');
      return;
    }
    if (parsed.mode === 'pool') {
      await this.showFishingLotteryPool(e);
      return;
    }
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const result = performLotteryDraws(userData, parsed.count, { grandPluginId: userData.preferredLotteryGrandPrizeId });
    if (!result.ok) {
      await this.reply(`${userDisplay}\n鱼蛋不足：本次 ${result.drawCount} 连可用免费祈愿 ${result.freeUsed} 次，仍有 ${result.paidDraws} 次需要付费，共需 ${result.totalCost} 鱼蛋，当前只有 ${userData.coins}。`);
      return;
    }
    const unlocked = this.refreshAchievements(data, userId);
    const view = this.buildLotteryResultPanel(userDisplay, userData, result);
    const achievementText = this.formatAchievementUnlocks(unlocked).replace(/^\n/, '');
    if (achievementText) {
      view.panel.footer = `${view.panel.footer} | ${achievementText}`;
      view.fallback += `\n${achievementText}`;
    }
    await replyWithPanel(this, view.panel, view.fallback);
  }

  // #售鱼 默认卖“今日渔获”，这样不会和鱼缸序号命令混在一起；
  // 如果用户明确写“鱼缸”，才去卖鱼缸里的鱼。
  pickFishForSale(userData, target) {
    const lockedSelected = [];
    const registerLocked = item => {
      if (item?.fish && isFishLocked(userData, item.fish)) lockedSelected.push(item.fish);
      return item;
    };

    if (target.source === 'tank') {
      const sortedTank = getSortedTankEntries(userData)
        .map(item => ({ source: 'tank', originalIndex: item.originalIndex, displayIndex: item.displayIndex, fish: item.fish, locked: item.locked }));
      if (target.mode === 'tank_index') {
        return {
          picked: target.explicitIndexes
            .map(index => registerLocked(sortedTank[index]))
            .filter(item => item && canSellFish(item.fish) && !item.locked),
          lockedSelected
        };
      }
      if (target.mode === 'tank_name') {
        const resolved = resolveFishNameSelection(sortedTank, target.fishName, target.duplicateIndex);
        if (resolved.error) return { error: resolved.error, lockedSelected };
        registerLocked(resolved.item);
        return {
          picked: resolved.item && canSellFish(resolved.item.fish) && !resolved.item.locked ? [resolved.item] : [],
          lockedSelected
        };
      }
      const sellableTank = sortedTank.filter(item => canSellFish(item.fish) && !item.locked);
      if (target.rarity && ['common', 'uncommon', 'rare', 'epic'].includes(target.rarity)) {
        const matched = sellableTank.filter(item => item.fish.rarity === target.rarity);
        if (target.all || target.mode === 'rarity_all') return { picked: matched, lockedSelected };
        if (target.mode === 'rarity_index') return { picked: matched[target.count - 1] ? [matched[target.count - 1]] : [], lockedSelected };
        if (target.mode === 'rarity_indexes') {
          const picked = target.explicitIndexes
            .map(index => matched[index])
            .filter(Boolean);
          return { picked, lockedSelected };
        }
        return { picked: matched, lockedSelected };
      }
      if (target.all) return { picked: sellableTank, lockedSelected };
      return { picked: sellableTank.slice(0, target.count), lockedSelected };
    }

    const todayFish = (userData.today.fish || []).map((fish, index) => ({
      source: 'today',
      originalIndex: index,
      displayIndex: index,
      fish,
      locked: isFishLocked(userData, fish)
    }));
    if (target.mode === 'today_index') {
      return {
        picked: target.explicitIndexes
          .map(index => registerLocked(todayFish[index]))
          .filter(item => item && canSellFish(item.fish) && !item.locked),
        lockedSelected
      };
    }
    const sellableTodayFish = todayFish.filter(item => canSellFish(item.fish) && !item.locked);
    if (target.rarity && ['common', 'uncommon', 'rare', 'epic'].includes(target.rarity)) {
      const matched = sellableTodayFish.filter(item => item.fish.rarity === target.rarity);
      if (target.all || target.mode === 'rarity_all') return { picked: matched, lockedSelected };
      if (target.mode === 'rarity_index') return { picked: matched[target.count - 1] ? [matched[target.count - 1]] : [], lockedSelected };
      if (target.mode === 'rarity_indexes') {
        const picked = target.explicitIndexes
          .map(index => matched[index])
          .filter(Boolean);
        return { picked, lockedSelected };
      }
      return { picked: matched, lockedSelected };
    }
    if (target.all) return { picked: sellableTodayFish, lockedSelected };
    return { picked: sellableTodayFish.slice(0, target.count), lockedSelected };
  }

  async sellFish(e, commandText) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const target = parseSellTarget(commandText);
    if (target.error) {
      await this.reply(`${userDisplay}\n${target.error}`);
      return;
    }
    if (!userData.fishTank.length && !userData.today.fish.length) {
      await this.reply(`${userDisplay}\n你今天和鱼缸里都没有可售卖的鱼。`);
      return;
    }

    if (target.rarity === 'legendary' || target.rarity === EASTER_EGG_RARITY) {
      await this.reply(`${userDisplay}\nlegendary 鱼和彩蛋鱼不能售卖。`);
      return;
    }

    const selection = this.pickFishForSale(userData, target);
    if (selection.error) {
      await this.reply(`${userDisplay}\n${selection.error}`);
      return;
    }
    const picked = selection.picked || [];
    if (selection.lockedSelected?.length) {
      await this.reply(`${userDisplay}\n${this.getLockedFishMessage(selection.lockedSelected[0], '出售')}`);
      return;
    }
    if (!picked.length) {
      await this.reply(`${userDisplay}\n没有符合条件的鱼可售卖。legendary 鱼和彩蛋鱼不会进入售卖列表。`);
      return;
    }
    if (target.source === 'tank' && target.mode === 'tank_index' && target.explicitIndexes?.length && picked.length !== target.explicitIndexes.length) {
      await this.reply(`${userDisplay}\n选择的鱼缸序号里有不存在或不可售卖的鱼，请先用 #查看鱼缸 确认序号。`);
      return;
    }
    if (target.source === 'today' && target.mode === 'today_index' && target.explicitIndexes?.length && picked.length !== target.explicitIndexes.length) {
      await this.reply(`${userDisplay}\n选择的今日鱼获编号里有不存在或不可售卖的鱼，请先用 #今日鱼获 确认编号。`);
      return;
    }

    const selected = picked.map(item => item.fish);
    const preview = buildSellPreview(selected);
    const removedCount = removeOwnedFish(userData, selected, { today: true, tank: true });
    if (removedCount <= 0) {
      await this.reply(`${userDisplay}\n售鱼失败：没有从今日鱼获或鱼缸中移除对应鱼，请先使用 #修复鱼数据 后再试。`);
      return;
    }
    userData.coins += preview.totalCoins;
    userData.marketTrades += 1;

    const unlocked = this.refreshAchievements(data, userId);
    const achievementText = this.formatAchievementUnlocks(unlocked).replace(/^\n/, '');
    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '本次结算',
        list: [
          {
            badge: '售出',
            title: `${selected.length} 条`,
            desc: `出售来源：${target.source === 'tank' ? '鱼缸' : '今日鱼获'}`,
            meta: `${userDisplay} 本次卖鱼收入 ${preview.totalCoins} 鱼蛋`,
            tone: 'active'
          },
          {
            badge: '鱼蛋',
            title: `+${preview.totalCoins} 鱼蛋`,
            desc: `当前共有 ${userData.coins} 鱼蛋`,
            meta: achievementText || '本次没有额外成就变化',
            tone: 'positive'
          }
        ]
      },
      {
        group: '售出明细',
        list: [
          ...selected.slice(0, 12).map((fish, index) => {
            const line = preview.lines[index] || `${fish.name}(${rarityLabel(fish.rarity)}) +${getFishSellValue(fish)}鱼蛋`;
            const [fishPart, coinPart = ''] = line.split(' +');
            return {
              badge: `鱼${index + 1}`,
              title: fishPart,
              desc: coinPart ? `+${coinPart}` : '已结算',
              tone: getFishCardTone(fish, false)
            };
          }),
          ...(preview.lines.length > 12 ? [{
            badge: '余量',
            title: `另有 ${preview.lines.length - 12} 条未展开`,
            desc: '当前面板最多展示前 12 条售出明细',
            tone: 'neutral',
            fullWidth: true
          }] : []),
          ...(achievementText ? [{
            badge: '成就',
            title: '成就变化',
            desc: achievementText,
            tone: 'amber',
            fullWidth: true
          }] : [])
        ]
      }
    ], ['lake', 'sky']), { badgePrefix: '售' });
    const fallback = [
      '售鱼结果',
      `已售出 ${selected.length} 条鱼，获得 ${preview.totalCoins} 鱼蛋。`,
      ...preview.lines.slice(0, 12),
      preview.lines.length > 12 ? `...另有 ${preview.lines.length - 12} 条未展开` : null,
      `当前鱼蛋：${userData.coins}`,
      achievementText || null
    ].filter(Boolean).join('\n');

    await replyWithPanel(this, {
      key: `sell-result-${e.user_id}`,
      title: '售鱼结果',
      subtitle: `${userDisplay} 本次卖鱼收入 ${preview.totalCoins} 鱼蛋`,
      sections,
      footer: '继续使用：#售鱼 1 / #售鱼 common / #售鱼 鱼缸3 / #售鱼 全部'
    }, fallback);
  }

  async recycleMarketItem(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const equippedRod = getEquippedRod(userData);
    const recyclableRods = getRecyclableRodList(userData);
    const normalizedKeyword = String(keyword || '').trim();

    if (!normalizedKeyword || /^(?:鱼竿|鱼杆|竿|杆)$/.test(normalizedKeyword.replace(/\s+/g, ''))) {
      if (!recyclableRods.length) {
        await this.reply(`${userDisplay}\n你目前没有可回收的鱼竿。`);
        return;
      }
      const lines = recyclableRods.map((rod, index) => {
        const extra = rod.sourceLegendary
          ? ` | 炼成来源:${rod.sourceLegendary}`
          : rod.sourceLottery ? ' | 祈愿限定' : '';
        const equipMark = rod.id === equippedRod.id ? ' | 当前装备' : '';
        return `鱼竿${index + 1} | ${rod.name} - 回收价 ${getRodRecycleValue(rod)} 鱼蛋${extra}${equipMark}`;
      });
      await this.reply(
        `${userDisplay}\n可回收鱼竿列表\n` +
        `${lines.join('\n')}\n` +
        `使用：#鱼市回收 鱼竿1 或 #鱼市回收 ${recyclableRods[0].name}`
      );
      return;
    }

    const compact = normalizedKeyword.replace(/\s+/g, '');
    let rod = null;
    const rodNo = compact.match(/^鱼?[竿杆](\d{1,3})$/);
    if (rodNo) {
      rod = recyclableRods[Number(rodNo[1]) - 1] || null;
    } else {
      rod = recyclableRods.find(item => item.name === normalizedKeyword || item.id === normalizedKeyword || item.aliases?.includes(normalizedKeyword)) || null;
    }

    if (!rod) {
      await this.reply(`${userDisplay}\n没有找到可回收的鱼竿。可先用 #鱼市回收 鱼竿 查看列表。`);
      return;
    }
    if (rod.id === equippedRod.id) {
      await this.reply(`${userDisplay}\n当前装备中的鱼竿不能直接回收，请先换竿。`);
      return;
    }

    const recycleValue = getRodRecycleValue(rod);
    if (recycleValue <= 0) {
      await this.reply(`${userDisplay}\n${rod.name} 不能回收。`);
      return;
    }

    userData.rodsOwned = (userData.rodsOwned || []).filter(id => id !== rod.id);
    userData.coins += recycleValue;
    saveFishData(data);
    await this.reply(`${userDisplay}\n已回收鱼竿 ${rod.name}，获得 ${recycleValue} 鱼蛋。当前鱼蛋：${userData.coins}`);
  }

  async previewLegendaryRod(e) {
    const data = this.loadData();
    const { text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, String(e.user_id));
    if (!userData.fishTank?.length) {
      await this.reply(`${userDisplay}\n鱼缸里没有可用于炼竿的传说鱼。`);
      return;
    }

    const target = parseLegendaryPreviewTarget(e.msg);
    if (!target) {
      await this.reply(`${userDisplay}\n请输入鱼缸序号，或 legendary 鱼名。\n例如：#炼竿预览 3 / #炼竿预览 神龙 / #炼竿预览 神龙 2`);
      return;
    }

    const resolved = this.resolveLegendaryCraftSelection(userData, target, { allowLocked: true });
    if (resolved.error) {
      await this.reply(`${userDisplay}\n${resolved.error}`);
      return;
    }

    const { fish, recipe } = resolved;
    const traitLines = buildRodTraitLines(recipe);
    const owned = userData.rodsOwned?.includes(recipe.id);
    const crafted = Boolean(userData.craftedLegendaryRods?.[recipe.id]);
    const sections = [
      `材料鱼：${fish.name} | ${fish.length}cm / ${fish.weight}kg`,
      `将炼成：${recipe.name}`,
      `状态：${owned ? '已拥有' : '未拥有'}${crafted ? ' | 已炼过' : ''}`,
      `效果说明：${recipe.description}`,
      { type: 'html-block', html: buildRodTraitHtml(recipe) }
    ];
    const fallback = [
      '炼竿预览',
      `材料鱼：${fish.name} | ${fish.length}cm / ${fish.weight}kg`,
      `将炼成：${recipe.name}`,
      `状态：${owned ? '已拥有' : '未拥有'}${crafted ? ' | 已炼过' : ''}`,
      `效果说明：${recipe.description}`,
      ...traitLines,
      '使用：#炼竿 该鱼序号 或 #炼竿 legendary鱼名'
    ].join('\n');

    await replyWithPanel(this, {
      key: `craft-preview-${e.user_id}`,
      title: '炼竿预览',
      subtitle: `${fish.name} -> ${recipe.name}`,
      sections,
      footer: '确认后可用：#炼竿 1 / #炼竿 神龙2；同一种 legendary 特殊竿不能重复炼制。'
    }, fallback);
  }

  async craftLegendaryRod(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    userData.rodsOwned = [...new Set((userData.rodsOwned || []).filter(id => ROD_CATALOG[id]))];
    if (!userData.rodsOwned.includes(DEFAULT_ROD_ID)) userData.rodsOwned.unshift(DEFAULT_ROD_ID);
    if (!userData.fishTank?.length) {
      await this.reply(`${userDisplay}\n鱼缸里没有可用于炼竿的传说鱼。`);
      return;
    }

    const target = parseLegendaryCraftTarget(e.msg);
    if (!target) {
      await this.reply(`${userDisplay}\n请输入鱼缸序号，或 legendary 鱼名。\n例如：#炼竿 3 / #炼竿神龙 / #炼竿 神龙 2`);
      return;
    }
    const resolved = this.resolveLegendaryCraftSelection(userData, target);
    if (resolved.error) {
      await this.reply(`${userDisplay}\n${resolved.error}`);
      return;
    }
    const { originalIndex, fish, recipe } = resolved;
    if (userData.rodsOwned.includes(recipe.id)) {
      await this.reply(`${userDisplay}\n你已经拥有 ${recipe.name} 了，这条 ${fish.name} 先留着吧。`);
      return;
    }
    if (userData.craftedLegendaryRods?.[recipe.id]) {
      await this.reply(`${userDisplay}\n你已经炼制过 ${recipe.name} 了，同一种 legendary 特殊竿不能重复炼制。`);
      return;
    }

    userData.fishTank.splice(originalIndex, 1);
    removeOwnedFish(userData, fish, { today: true, tank: false });
    userData.rodsOwned.push(recipe.id);
    userData.craftedLegendaryRods[recipe.id] = {
      sourceFishName: fish.name,
      sourceFishId: fish.fishId || null,
      craftedAt: getNowTimestamp()
    };

    const unlocked = this.refreshAchievements(data, userId);
    await this.reply(
      `${userDisplay}\n你消耗了 ${fish.name}，炼成了特殊鱼竿 ${recipe.name}。\n` +
      `效果：${recipe.description}${this.formatAchievementUnlocks(unlocked)}`
    );
  }

  async buyMarketItem(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const rawKeyword = String(keyword || '').trim();
    const customPurchase = parseCustomBaitPurchaseKeyword(rawKeyword);
    if (customPurchase) {
      const { sourceText, quantity } = customPurchase;
      const customPrice = SHOP_ITEMS.custom_bait.price;
      const totalPrice = customPrice * quantity;
      if (userData.coins < totalPrice) {
        await this.reply(`${userDisplay}\n鱼蛋不足，需要 ${totalPrice}，当前只有 ${userData.coins}。`);
        return;
      }
      const bait = findCustomBaitBySource(userData.customBaits, sourceText) || generateCustomBaitFromText(sourceText);
      bait.price = customPrice;
      bait.packSize = 3;
      const addedCount = bait.packSize * quantity;
      userData.coins -= totalPrice;
      userData.customBaits[bait.id] = bait;
      if (!userData.baitInventory[bait.id]) userData.baitInventory[bait.id] = 0;
      userData.baitInventory[bait.id] += addedCount;
      saveFishData(data);
      const baitName = getBaitDisplayName(bait);
      await this.reply(`${userDisplay}\n已定制 ${baitName} ${quantity} 包，花费 ${totalPrice} 鱼蛋，库存 +${addedCount} 次。\n特点：${getBaitDisplayDescription(bait)}\n可用 #换饵 ${baitName} 切换，#鱼饵详情 ${baitName} 查看效果。当前鱼蛋：${userData.coins}`);
      return;
    }

    if (new RegExp(`^${CUSTOM_BAIT_PURCHASE_PATTERN}$`).test(rawKeyword)) {
      await this.reply(`${userDisplay}\n请在自定义鱼饵后面写上配方名，例如：#鱼市购买 自定义鱼饵 清香窝料；批量可用：#鱼市购买 3*自定义鱼饵清香窝料。`);
      return;
    }

    const parsedPurchase = parseMarketPurchaseKeyword(keyword);
    if (!parsedPurchase) {
      await this.reply(`${userDisplay}\n购买数量格式不正确。批量购买请写在商品后面，例如：#鱼市购买鱼饵1*5`);
      return;
    }
    const { keyword: itemKeyword, compactKeyword, quantity } = parsedPurchase;

    let item = null;
    const baitNo = compactKeyword.match(/^鱼饵(\d{1,2})$/);
    const rodNo = compactKeyword.match(/^鱼竿(\d{1,2})$/);
    if (baitNo) {
      item = getBuiltinBuyableBaitList()[Number(baitNo[1]) - 1] || null;
      if (item) item = { ...item, type: 'bait' };
    } else if (rodNo) {
      item = getBuyableRodList()[Number(rodNo[1]) - 1] || null;
    } else {
      item = findShopItem(itemKeyword) || this.getRodByKeyword(itemKeyword);
    }
    if (!item) {
      await this.reply(`${userDisplay}\n未找到要购买的商品。`);
      return;
    }
    if (item.type === 'bait' && item.seasonal && !isSeasonalBaitActive(item)) {
      await this.reply(`${userDisplay}\n${item.name} 是限时鱼饵，当前不在出售时间内。`);
      return;
    }

    if (quantity > 1 && item.type !== 'bait' && item.type !== 'ticket') {
      await this.reply(`${userDisplay}\n只有鱼饵和钓鱼券支持批量购买。`);
      return;
    }

    if (item.type === 'ticket') {
      const boughtToday = Number(userData.todayTicketsBought || 0);
      const remainingToday = Math.max(0, DAILY_TICKET_PURCHASE_LIMIT - boughtToday);
      if (remainingToday <= 0) {
        await this.reply(`${userDisplay}\n今天钓鱼券购买已达上限 ${DAILY_TICKET_PURCHASE_LIMIT} 张，明天再来。`);
        return;
      }
      const cappedQuantity = Math.min(quantity, remainingToday);
      const totalPrice = item.price * cappedQuantity;
      if (userData.coins < totalPrice) {
        await this.reply(`${userDisplay}\n鱼蛋不足，需要 ${totalPrice}，当前只有 ${userData.coins}。`);
        return;
      }
      const addedTickets = item.count * cappedQuantity;
      userData.coins -= totalPrice;
      userData.tickets += addedTickets;
      userData.todayTicketsBought = boughtToday + addedTickets;
      saveFishData(data);
      const cappedMsg = cappedQuantity < quantity ? `\n今日最多购买 ${DAILY_TICKET_PURCHASE_LIMIT} 张，已自动调整为 ${cappedQuantity} 张。` : '';
      await this.reply(`${userDisplay}${cappedMsg}\n已购买 ${item.name} x${addedTickets}。今日已购：${userData.todayTicketsBought}/${DAILY_TICKET_PURCHASE_LIMIT}，当前钓鱼券：${userData.tickets}，鱼蛋：${userData.coins}`);
      return;
    }

    const totalPrice = item.price * quantity;
    if (userData.coins < totalPrice) {
      await this.reply(`${userDisplay}\n鱼蛋不足，需要 ${totalPrice}，当前只有 ${userData.coins}。`);
      return;
    }

    userData.coins -= totalPrice;
    if (item.type === 'bait') {
      if (!userData.baitInventory[item.id]) userData.baitInventory[item.id] = 0;
      const addedCount = item.packSize * quantity;
      userData.baitInventory[item.id] += addedCount;
      saveFishData(data);
      const baitName = getBaitDisplayName(item);
      await this.reply(`${userDisplay}\n已购买 ${baitName} ${quantity} 包，共 ${totalPrice} 鱼蛋；每包 ${item.packSize} 份，库存 +${addedCount} 次。可用 #换饵 ${baitName} 切换。当前鱼蛋：${userData.coins}`);
      return;
    }

    if (item.id) {
      if (userData.rodsOwned.includes(item.id)) {
        userData.coins += totalPrice;
        await this.reply(`${userDisplay}\n你已经拥有 ${item.name}。`);
        return;
      }
      if (item.sourceLegendary) {
        userData.coins += totalPrice;
        await this.reply(`${userDisplay}\n${item.name} 不能直接购买，需要用对应的 legendary 鱼执行 #炼竿。`);
        return;
      }
      if (item.sourceLottery) {
        userData.coins += totalPrice;
        await this.reply(`${userDisplay}\n${item.name} 是祈愿限定鱼竿，不能在鱼市直接购买。`);
        return;
      }
      userData.rodsOwned.push(item.id);
      const unlocked = this.refreshAchievements(data, userId);
      await this.reply(`${userDisplay}\n已购买鱼竿 ${item.name}。当前鱼蛋：${userData.coins}${this.formatAchievementUnlocks(unlocked)}`);
    }
  }

  async handleRodCommand(e) {
    const tail = (e.msg.match(/^#(?:鱼竿|换竿|换杆)(.*)$/)?.[1] || '').trim();
    if (!tail) {
      await this.showRods(e);
      return;
    }

    await this.equipRod(e, tail);
  }

  async showRodDetailsCommand(e) {
    const keyword = (e.msg.match(/^#鱼竿(?:详情|属性)\s*(.+)$/)?.[1] || '').trim();
    const { text: userDisplay } = getUserDisplay(e);
    if (!keyword) {
      await this.reply(`${userDisplay}\n请输入鱼竿编号或鱼竿名，例如：#鱼竿详情 鱼竿1 / #鱼竿属性 疾风短竿`);
      return;
    }
    if (isAllDetailsKeyword(keyword)) {
      await this.showAllRodDetails(e);
      return;
    }
    await this.showRodDetails(e, keyword);
  }

  async showRods(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const equipped = getEquippedRod(userData);
    const owned = new Set(userData.rodsOwned);

    const rodList = getSwitchableRodList(userData);
    const lines = rodList.map((rod, index) => {
      const marks = [
        rod.id === equipped.id ? '已装备' : null,
        owned.has(rod.id) ? '已拥有' : `${rod.price}鱼蛋`,
        owned.has(rod.id) && rod.id !== DEFAULT_ROD_ID ? `回收价:${getRodRecycleValue(rod)}鱼蛋` : null,
        rod.sourceLegendary ? `炼成来源:${rod.sourceLegendary}` : null,
        rod.sourceLottery ? '祈愿限定' : null
      ].filter(Boolean).join(' | ');
      return `鱼竿${index + 1} | ${rod.name} - ${marks} - ${rod.description}`;
    });

    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '当前装备',
        list: [{
          badge: '当前',
          title: equipped.name,
          desc: equipped.description,
          meta: `默认鱼竿：${ROD_CATALOG.starter.name}，可用 #换竿 0 / #换竿 默认 切回`,
          tone: 'active',
          fullWidth: true
        }]
      },
      {
        group: '可切换鱼竿',
        list: rodList.map((rod, index) => ({
          badge: `竿${index + 1}`,
          title: rod.name,
          desc: rod.description,
          meta: joinTextParts([
            rod.id === equipped.id ? '当前装备' : '',
            owned.has(rod.id) ? '已拥有' : `${rod.price}鱼蛋`,
            owned.has(rod.id) && rod.id !== DEFAULT_ROD_ID ? `回收价 ${getRodRecycleValue(rod)}鱼蛋` : '',
            rod.sourceLegendary ? `炼成来源 ${rod.sourceLegendary}` : '',
            rod.sourceLottery ? '祈愿限定' : ''
          ]),
          tone: rod.id === equipped.id ? 'active' : owned.has(rod.id) ? 'positive' : rod.sourceLegendary || rod.sourceLottery ? 'legendary' : 'plum'
        }))
      }
    ], ['lake', 'plum']), { badgePrefix: '竿' });
    const fallback = [
      '鱼竿',
      `当前鱼竿：${equipped.name}`,
      `默认鱼竿：${ROD_CATALOG.starter.name} - 可用 #换竿 0 / #换竿 默认`,
      ...lines,
      '使用：#换竿 编号 或 #换竿 鱼竿名'
    ].filter(Boolean).join('\n');
    await replyWithPanel(this, {
      key: `rods-${e.user_id}`,
      title: '鱼竿',
      subtitle: `当前使用：${equipped.name}`,
      sections,
      footer: '使用：#换竿 0 / #换竿 鱼竿1 / #鱼竿详情 鱼竿1 / #炼竿预览 1 / #炼竿 1 / #鱼市回收 鱼竿1'
    }, fallback);
  }

  async showRodDetails(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const visibleRods = getSwitchableRodList(userData);
    const rodIndex = parseRodIndex(keyword);
    const rod = rodIndex === 'default'
      ? ROD_CATALOG.starter
      : rodIndex !== null
        ? visibleRods[rodIndex]
        : this.getRodByKeyword(keyword);

    if (!rod) {
      await this.reply(`${userDisplay}\n没有找到这根鱼竿。`);
      return;
    }

    const owned = userData.rodsOwned.includes(rod.id);
    const mapContext = this.getUserMapContext(userData);
    const rodTarget = resolveRodTarget(userData, rod, {
      mapId: mapContext.id,
      fishTypes: mapContext.fishTypes
    });
    const traitLines = buildRodTraitLines(rod, { rodTarget });
    const sourceLine = rod.sourceLottery
      ? `来源：祈愿限定`
      : rod.sourceLegendary
        ? `炼成来源：${rod.sourceLegendary}`
        : `售价：${rod.price}鱼蛋`;
    let targetLine = null;
    if (rod.targetFishEffect) {
      if (rodTarget) {
        targetLine = isGoldHumbleRarityTarget(rodTarget)
          ? `指定目标：${getGoldHumbleTargetDisplayName(rodTarget)} | 下方词条已按当前目标修正，钓到该稀有度就会触发较低额外奖励`
          : `指定目标：${getGoldHumbleTargetDisplayName(rodTarget)} | 下方词条已按当前目标修正，同稀有度出现感已大大增加`;
      } else {
        targetLine = '指定目标：未指定，可用 #金谦指定 鱼名 / #金谦指定 rare';
      }
    }
    const sections = [
      `鱼竿：${rod.name}`,
      `状态：${owned ? '已拥有' : '未拥有'}${rod.id === getEquippedRod(userData).id ? ' | 当前装备' : ''}`,
      sourceLine,
      targetLine,
      `效果说明：${rod.description}`,
      { type: 'html-block', html: buildRodTraitHtml(rod, { rodTarget }) }
    ].filter(Boolean);
    const fallback = [
      '鱼竿详情',
      `鱼竿：${rod.name}`,
      `状态：${owned ? '已拥有' : '未拥有'}${rod.id === getEquippedRod(userData).id ? ' | 当前装备' : ''}`,
      sourceLine,
      targetLine,
      `效果说明：${rod.description}`,
      ...traitLines
    ].filter(Boolean).join('\n');

    await replyWithPanel(this, {
      key: `rod-details-${e.user_id}`,
      title: '鱼竿详情',
      subtitle: rod.name,
      sections,
      footer: '实际结果受概率影响，按抛竿结算。'
    }, fallback);
  }

  async showAllRodDetails(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const equipped = getEquippedRod(userData);
    const mapContext = this.getUserMapContext(userData);
    const rods = getOwnedRodDetailsList(userData);
    const switchableRods = getSwitchableRodList(userData);

    if (!rods.length) {
      await this.reply(`${userDisplay}\n你还没有可展示的鱼竿。`);
      return;
    }

    const list = rods.map((rod, index) => {
      const rodTarget = resolveRodTarget(userData, rod, {
        mapId: mapContext.id,
        fishTypes: mapContext.fishTypes
      });
      const detailIndex = switchableRods.findIndex(item => item.id === rod.id);
      const indexText = rod.id === DEFAULT_ROD_ID
        ? '默认鱼竿'
        : detailIndex >= 0
          ? `详情编号 鱼竿${detailIndex + 1}`
          : '';
      const sourceText = rod.sourceLottery
        ? '来源 祈愿限定'
        : rod.sourceLegendary
          ? `炼成来源 ${rod.sourceLegendary}`
          : rod.id === DEFAULT_ROD_ID
            ? '默认鱼竿'
            : `回收价 ${getRodRecycleValue(rod)}鱼蛋`;
      return {
        badge: rod.id === equipped.id ? '当前' : rod.id === DEFAULT_ROD_ID ? '默认' : `竿${detailIndex >= 0 ? detailIndex + 1 : index + 1}`,
        title: rod.name,
        desc: buildTraitSummary(buildRodTraitLines(rod, { rodTarget }), rod.description),
        meta: joinTextParts([
          rod.id === equipped.id ? '当前装备' : '',
          indexText,
          sourceText,
          rodTarget ? `目标 ${getGoldHumbleTargetShortName(rodTarget)}` : ''
        ]),
        tone: rod.id === equipped.id ? 'active' : rod.sourceLegendary || rod.sourceLottery ? 'legendary' : 'plum'
      };
    });

    const sections = buildCardGridSections(applyGroupThemes([{
      group: '已拥有鱼竿缩略详情',
      list
    }], ['plum']), { badgePrefix: '竿' });
    const fallback = [
      '鱼竿详情总览',
      `当前鱼竿：${equipped.name}`,
      ...rods.map((rod, index) => {
        const rodTarget = resolveRodTarget(userData, rod, {
          mapId: mapContext.id,
          fishTypes: mapContext.fishTypes
        });
        const detailIndex = switchableRods.findIndex(item => item.id === rod.id);
        const indexText = rod.id === DEFAULT_ROD_ID ? '默认鱼竿' : detailIndex >= 0 ? `鱼竿${detailIndex + 1}` : `鱼竿${index + 1}`;
        return `${indexText} | ${rod.name}${rod.id === equipped.id ? ' | 当前装备' : ''} | ${buildTraitSummary(buildRodTraitLines(rod, { rodTarget }), rod.description)}`;
      })
    ].join('\n');

    await replyWithPanel(this, {
      key: `rod-details-all-${e.user_id}`,
      title: '鱼竿详情总览',
      subtitle: `已拥有 ${rods.length} 根 | 当前：${equipped.name}`,
      sections,
      footer: '查看完整单项：#鱼竿详情 鱼竿1 / #鱼竿详情 鱼竿名'
    }, fallback);
  }

  async equipRod(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const rodIndex = parseRodIndex(keyword);
    const rod = rodIndex === 'default'
      ? ROD_CATALOG.starter
      : rodIndex !== null
        ? getSwitchableRodList(userData)[rodIndex]
        : this.getRodByKeyword(keyword);
    if (!rod) {
      await this.reply(`${userDisplay}\n没有找到这根鱼竿。`);
      return;
    }
    if (!userData.rodsOwned.includes(rod.id)) {
      await this.reply(`${userDisplay}\n你还没有拥有 ${rod.name}，先去鱼市购买。`);
      return;
    }
    userData.equippedRod = rod.id;
    saveFishData(data);
    await this.reply(`${userDisplay}\n已换上 ${rod.name}。\n效果：${rod.description}`);
  }

  async handleBaitCommand(e) {
    const tail = (e.msg.match(/^#(?:鱼饵|换饵)(.*)$/)?.[1] || '').trim();
    if (!tail) {
      await this.showBaits(e);
      return;
    }
    await this.switchBait(e, tail);
  }

  async toggleAutoRenewBait(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const keyword = extractAutoRenewBaitKeyword(e.msg);
    const nextValue = parseAutoRenewBaitToggle(keyword);
    if (nextValue === null) {
      const status = userData.autoRenewBait ? '开启' : '关闭';
      await this.reply(`${userDisplay}\n自动续饵当前：${status}\n${getAutoRenewBaitUsageText()}`);
      return;
    }

    userData.autoRenewBait = nextValue;
    saveFishData(data);
    const status = nextValue ? '开启' : '关闭';
    const nextBait = nextValue ? getNextAutoRenewBait(userData, getEquippedBait(userData).id) : null;
    const nextText = nextValue
      ? nextBait
        ? `\n当前鱼饵用完后，将按顺序续到：${getBaitDisplayName(nextBait)}。`
        : '\n当前没有可续用的备用鱼饵；之后获得鱼饵后，会按持有列表顺序接上。'
      : '\n已停止自动续用备用鱼饵，用完后会回到清水团饵。';
    await this.reply(`${userDisplay}\n自动续饵已${status}。${nextText}`);
  }

  async showBaitDetailsCommand(e) {
    const keyword = (e.msg.match(/^#鱼饵(?:详情|属性)\s*(.+)$/)?.[1] || '').trim();
    const { text: userDisplay } = getUserDisplay(e);
    if (!keyword) {
      await this.reply(`${userDisplay}\n请输入鱼饵编号或鱼饵名，例如：#鱼饵详情 鱼饵1 / #鱼饵属性 沉流鱼饵 / #鱼饵详情 桂花酒糟特调饵`);
      return;
    }
    if (isAllDetailsKeyword(keyword)) {
      await this.showAllBaitDetails(e);
      return;
    }
    await this.showBaitDetails(e, keyword);
  }

  async showBaits(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const equipped = getEquippedBait(userData);
    const equippedName = getBaitDisplayName(equipped);
    const ownedBaitsSummary = getOwnedBaitsDisplaySummary(userData) || '暂无可消耗鱼饵';
    const ownedRodsSummary = getOwnedRodsSummary(userData) || '暂无已购鱼竿';
    const autoRenewStatus = userData.autoRenewBait ? '开启' : '关闭';
    const nextAutoRenewBait = userData.autoRenewBait ? getNextAutoRenewBait(userData, equipped.id) : null;
    const autoRenewHint = userData.autoRenewBait
      ? nextAutoRenewBait
        ? `下一种可续用：${getBaitDisplayName(nextAutoRenewBait)}`
        : '暂无可续用备用鱼饵，用完后会回到清水团饵'
      : '关闭后，鱼饵用完会回到清水团饵';
    const builtinBaits = getOwnedBuiltinBaitList(userData);
    const builtinLines = builtinBaits.map((bait, index) => {
      const count = userData.baitInventory?.[bait.id] || 0;
      const state = bait.id === equipped.id ? '当前使用' : count > 0 ? '可切换' : '未持有';
      return `鱼饵${index + 1} | ${getBaitDisplayName(bait)} - ${state} - ${getBaitDisplayDescription(bait)}`;
    });
    const customLines = getCustomBaitList(userData)
      .map((bait, index) => {
        const count = userData.baitInventory?.[bait.id] || 0;
        const state = bait.id === equipped.id ? '当前使用' : count > 0 ? '可切换' : '已用完';
        return `鱼饵${builtinBaits.length + index + 1} | ${getBaitDisplayName(bait)} - ${state} - ${getBaitDisplayDescription(bait)}`;
      });
    const sections = buildCardGridSections(applyGroupThemes([
      {
        group: '当前配置',
        list: [{
          badge: '当前',
          title: equippedName,
          desc: `持有鱼饵：${ownedBaitsSummary}`,
          meta: `自动续饵：${autoRenewStatus} | 已购鱼竿：${ownedRodsSummary} | 默认鱼饵：${BAIT_CATALOG.plain.name}`,
          tone: 'active',
          fullWidth: true
        }, {
          badge: '续饵',
          title: `自动续饵：${autoRenewStatus}`,
          desc: autoRenewHint,
          meta: '指令：#自动续饵开 / #续饵关 / #鱼饵自动续 关闭',
          tone: userData.autoRenewBait ? 'positive' : 'sky',
          fullWidth: true
        }]
      },
      {
        group: '可用鱼饵',
        list: builtinBaits.map((bait, index) => {
          const count = Number(userData.baitInventory?.[bait.id] || 0);
          return {
            badge: `饵${index + 1}`,
            title: getBaitDisplayName(bait),
            desc: getBaitDisplayDescription(bait),
            meta: joinTextParts([
              bait.id === equipped.id ? '当前使用' : '',
              count > 0 ? `库存 ${count} 份` : '未持有',
              bait.lotteryOnly ? '祈愿限定' : '',
              getBaitPackText(bait)
            ]),
            tone: bait.id === equipped.id ? 'active' : count > 0 ? 'positive' : 'sky'
          };
        })
      },
      ...(getCustomBaitList(userData).length ? [{
        group: '自定义鱼饵',
        list: getCustomBaitList(userData).map((bait, index) => {
          const count = Number(userData.baitInventory?.[bait.id] || 0);
          return {
            badge: `定${index + 1}`,
            title: getBaitDisplayName(bait),
            desc: getBaitDisplayDescription(bait),
            meta: joinTextParts([
              bait.id === equipped.id ? '当前使用' : '',
              count > 0 ? `库存 ${count} 份` : '已用完'
            ]),
            tone: bait.id === equipped.id ? 'active' : count > 0 ? 'amber' : 'slate'
          };
        })
      }] : [])
    ], ['lake', 'sky', 'amber']), { badgePrefix: '饵' });
    const fallback = [
      '鱼饵',
      `当前鱼饵：${equippedName}`,
      `自动续饵：${autoRenewStatus} - ${autoRenewHint}`,
      `持有鱼饵：${ownedBaitsSummary}`,
      `已购鱼竿：${ownedRodsSummary}`,
      `默认鱼饵：${BAIT_CATALOG.plain.name} - 可用 #换饵 0 / #换饵 默认`,
      ...builtinLines,
      ...customLines,
      '使用：#换饵 编号 或 #换饵 鱼饵名 / #自动续饵开 / #续饵关 / #鱼饵详情 鱼饵1'
    ].join('\n');
    await replyWithPanel(this, {
      key: `baits-${e.user_id}`,
      title: '鱼饵',
      subtitle: `当前使用：${equippedName}`,
      sections,
      footer: '使用：#换饵 1 / #换饵 沉流鱼饵 / #自动续饵开 / #续饵关 / #鱼饵详情 1 / #鱼饵属性 自定义鱼饵名'
    }, fallback);
  }

  async showBaitDetails(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const visibleBaits = getSwitchableBaitList(userData);
    const baitIndex = parseBaitIndex(keyword);
    const bait = baitIndex === 'default'
      ? BAIT_CATALOG.plain
      : baitIndex !== null
        ? visibleBaits[baitIndex]
        : this.getBaitByKeyword(userData, keyword);

    if (!bait) {
      await this.reply(`${userDisplay}\n没有找到这种鱼饵。`);
      return;
    }

    const inventory = Number(userData.baitInventory?.[bait.id] || 0);
    const isEquipped = bait.id === getEquippedBait(userData).id;
    const traitLines = buildBaitTraitLines(bait);
    const baitName = getBaitDisplayName(bait);
    const baitDescription = getBaitDisplayDescription(bait);
    const sourceText = isCustomBait(bait) ? '定制来源：私人配方' : null;
    const sections = [
      `鱼饵：${baitName}`,
      `状态：${bait.isDefault ? '默认鱼饵' : inventory > 0 ? `持有 ${inventory} 份` : '未持有'}${isEquipped ? ' | 当前装备' : ''}`,
      getBaitAcquireText(bait),
      sourceText,
      `效果说明：${baitDescription}`,
      { type: 'html-block', html: buildBaitTraitHtml(bait) }
    ].filter(Boolean);
    const fallback = [
      '鱼饵详情',
      `鱼饵：${baitName}`,
      `状态：${bait.isDefault ? '默认鱼饵' : inventory > 0 ? `持有 ${inventory} 份` : '未持有'}${isEquipped ? ' | 当前装备' : ''}`,
      getBaitAcquireText(bait),
      sourceText,
      `效果说明：${baitDescription}`,
      ...traitLines
    ].filter(Boolean).join('\n');

    await replyWithPanel(this, {
      key: `bait-details-${e.user_id}`,
      title: '鱼饵详情',
      subtitle: baitName,
      sections,
      footer: '实际结果受概率影响，按抛竿结算。'
    }, fallback);
  }

  async showAllBaitDetails(e) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const equipped = getEquippedBait(userData);
    const baits = getOwnedBaitDetailsList(userData);
    const switchableBaits = getSwitchableBaitList(userData);

    if (!baits.length) {
      await this.reply(`${userDisplay}\n你还没有可展示的鱼饵。`);
      return;
    }

    const list = baits.map((bait, index) => {
      const inventory = Number(userData.baitInventory?.[bait.id] || 0);
      const baitName = getBaitDisplayName(bait);
      const detailIndex = switchableBaits.findIndex(item => item.id === bait.id);
      const indexText = bait.isDefault
        ? '默认鱼饵'
        : detailIndex >= 0
          ? `详情编号 鱼饵${detailIndex + 1}`
          : '';
      const status = bait.isDefault ? '默认鱼饵' : `库存 ${inventory} 份`;
      return {
        badge: bait.id === equipped.id ? '当前' : bait.isDefault ? '默认' : `饵${detailIndex >= 0 ? detailIndex + 1 : index + 1}`,
        title: baitName,
        desc: buildTraitSummary(buildBaitTraitLines(bait), getBaitDisplayDescription(bait)),
        meta: joinTextParts([
          bait.id === equipped.id ? '当前使用' : '',
          indexText,
          status,
          isCustomBait(bait) ? '自定义鱼饵' : '',
          bait.lotteryOnly ? '祈愿限定' : ''
        ]),
        tone: bait.id === equipped.id ? 'active' : isCustomBait(bait) ? 'amber' : inventory > 0 ? 'positive' : 'sky'
      };
    });

    const sections = buildCardGridSections(applyGroupThemes([{
      group: '已拥有鱼饵缩略详情',
      list
    }], ['sky']), { badgePrefix: '饵' });
    const fallback = [
      '鱼饵详情总览',
      `当前鱼饵：${getBaitDisplayName(equipped)}`,
      ...baits.map((bait, index) => {
        const inventory = Number(userData.baitInventory?.[bait.id] || 0);
        const detailIndex = switchableBaits.findIndex(item => item.id === bait.id);
        const indexText = bait.isDefault ? '默认鱼饵' : detailIndex >= 0 ? `鱼饵${detailIndex + 1}` : `鱼饵${index + 1}`;
        return `${indexText} | ${getBaitDisplayName(bait)}${bait.id === equipped.id ? ' | 当前使用' : ''} | ${bait.isDefault ? '默认鱼饵' : `库存 ${inventory} 份`} | ${buildTraitSummary(buildBaitTraitLines(bait), getBaitDisplayDescription(bait))}`;
      })
    ].join('\n');

    await replyWithPanel(this, {
      key: `bait-details-all-${e.user_id}`,
      title: '鱼饵详情总览',
      subtitle: `可用 ${baits.length} 种 | 当前：${getBaitDisplayName(equipped)}`,
      sections,
      footer: '查看完整单项：#鱼饵详情 鱼饵1 / #鱼饵详情 鱼饵名'
    }, fallback);
  }

  async switchBait(e, keyword) {
    const data = this.loadData();
    const { userId, text: userDisplay } = getUserDisplay(e);
    const userData = this.getOrCreateUser(data, userId);
    const baitIndex = parseBaitIndex(keyword);
    const bait = baitIndex === 'default'
      ? BAIT_CATALOG.plain
      : baitIndex !== null
        ? getSwitchableBaitList(userData)[baitIndex]
        : this.getBaitByKeyword(userData, keyword);
    if (!bait) {
      await this.reply(`${userDisplay}\n没有找到这种鱼饵。`);
      return;
    }
    if (!bait.isDefault && !(userData.baitInventory?.[bait.id] > 0)) {
      await this.reply(`${userDisplay}\n你还没有 ${getBaitDisplayName(bait)}，先去鱼市购买。`);
      return;
    }
    userData.equippedBait = bait.id;
    saveFishData(data);
    await this.reply(`${userDisplay}\n已换上 ${getBaitDisplayName(bait)}。\n效果：${getBaitDisplayDescription(bait)}`);
  }

  async showDailySignal(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const mapContext = this.getUserMapContext(userData);
    const signal = this.getDailySignalForUser(userData);
    const { names, remaining } = getSignalProgress(userData, mapContext.id);
    const effect = getCastEffect(userData);
    const lines = [
      `${mapContext.name} · ${signal.date} 鱼汛（已钓 ${names.length}/${signal.targets.length} 种）`,
      ...signal.targets.map(item => `${names.includes(item.name) ? '✓' : '○'} ${item.name} · ${rarityLabel(item.rarity)}`),
      `每条基础奖励 +${signal.bonusCoins} 鱼蛋，每种当日首次 +2 潮印，重复 +1。`,
      remaining ? `鱼群涌动剩 ${remaining} 竿` : names.length >= 2 ? '本水域今日涌动已结束' : `再钓中 ${2 - names.length} 种新目标，接下来 ${SIGNAL_RUN_CASTS} 竿鱼群涌动`,
      names.length === 1 ? '追汛中，同档更容易遇到目标。' : '',
      `涌动时基础上鱼率 +${SIGNAL_RUN_RATE * 100} 个百分点，同档更容易遇到鱼汛目标。`,
      effect ? `「${effect.name}」${effect.detail}，剩 ${effect.remaining} 竿。` : '',
      `持有 ${userData.tideStamps} 潮印，跨日保留。发送 #赛季复刻 补齐往季缺鱼。`
    ];
    await this.reply(lines.filter(Boolean).join('\n'));
  }

async showAchievements(e) {
    const data = this.loadData();
    const userData = this.getOrCreateUser(data, String(e.user_id));
    const draws = settleActiveSeasonRewards(userData, getFishingDayKey(this.config), this.fishTypes);
    const unlocked = scanAchievements(userData, this.fishTypes);
    userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
    userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
    saveFishData(data);
    const receipts = new Map(unlocked.filter(item => item.rewardDelivered)
      .map(item => [item.id, item.newlyUnlocked ? '本次发放' : '本次补发']));
    const list = formatAchievementList(userData).map(item => ({
      ...item,
      rewardLabel: receipts.get(item.id) || (item.unlocked ? '此前已领' : '奖励')
    }));
    const newlyUnlockedCount = unlocked.filter(item => item.newlyUnlocked).length;
    const deliveredRewardCount = unlocked.filter(item => item.rewardDelivered).length;
    const settlementText = (unlocked.length
      ? `本次结算：新点亮 ${newlyUnlockedCount} 项，奖励发放 ${deliveredRewardCount} 项（已自动入账）`
      : '本次没有待发的成就奖励。') + (draws ? ` 补发赛季免费祈愿 ×${draws}。` : '');

    const sections = buildCardGridSections([{
      group: '成就列表',
      list: list.map(item => ({
        badge: item.unlocked ? '达成' : '未解',
        title: item.name,
        desc: item.description,
        meta: `${item.rewardLabel}：${item.rewardText}`,
        progress: item.progress,
        tone: item.unlocked ? 'achievement-done' : 'achievement-pending'
      }))
    }], { badgePrefix: '成' });
    const fallback = [
      '钓鱼成就',
      ...list.map(item => `${item.unlocked ? '已点亮' : '未完成'} | ${item.name} | ${item.description}${item.progress ? ` | 进度 ${item.progress.label}` : ''} | ${item.rewardLabel} ${item.rewardText}`),
      '',
      settlementText
    ].join('\n');

    await replyWithPanel(this, {
      key: `achievement-${e.user_id}`,
      title: '钓鱼成就',
      subtitle: `已完成 ${list.filter(item => item.unlocked).length}/${ACHIEVEMENT_DEFS.length}`,
      sections,
      footer: settlementText
    }, fallback);
  }

  async compensateFishCoins(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能使用鱼蛋补偿。');
      return;
    }

    const amount = this.parseCompensationCommand(e.msg);
    if (!Number.isFinite(amount) || amount <= 0) {
      await this.reply('补偿数额需要是正整数，格式示例：#鱼蛋补偿 @某人 *100 或 #鱼蛋补偿 全体 *100');
      return;
    }

    const data = this.loadData();
    if (this.isAllPlayerCompensation(e.msg)) {
      let count = 0;
      for (const userId of Object.keys(data)) {
        const userData = this.getOrCreateUser(data, userId);
        userData.coins += amount;
        count += 1;
      }
      saveFishData(data);
      await this.reply(`已为 ${count} 名已有数据玩家发放更新补偿：每人 ${amount} 鱼蛋。`);
      return;
    }

    const targetUserId = getTargetUserId(e);
    if (!targetUserId) {
      await this.reply('请 @ 需要补偿的人，格式示例：#鱼蛋补偿 @某人 *100 或 #鱼蛋补偿 全体 *100');
      return;
    }

    const userData = this.getOrCreateUser(data, targetUserId);
    userData.coins += amount;
    saveFishData(data);
    const targetDisplay = getDisplayNameForUser(e, targetUserId);

    await this.reply(`已为 ${targetDisplay} 补偿 ${amount} 鱼蛋，当前鱼蛋：${userData.coins}`);
  }

  async compensateFish(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能使用补鱼。');
      return;
    }

    const parsed = this.parseCompensateFishCommand(e);
    if (parsed.error) {
      await this.reply(parsed.error);
      return;
    }

    const data = this.loadData();
    const userData = this.getOrCreateUser(data, parsed.targetUserId);
    const { fishWithTimestamp, tankUpdateMsg } = this.addCaughtFishToUser(userData, parsed.fish);
    const unlocked = scanAchievements(userData, this.fishTypes);
    userData.achievementCatchRateBonus = getAchievementCatchRateBonus(userData);
    userData.achievementDailyCastBonus = getAchievementDailyCastBonus(userData);
    saveFishData(data);
    const targetDisplay = getDisplayNameForUser(e, parsed.targetUserId);

    await this.reply(
      `已为 ${targetDisplay} 补入 ${fishWithTimestamp.rarity} 鱼：${fishWithTimestamp.name}\n` +
      `长度：${fishWithTimestamp.length}cm，重量：${fishWithTimestamp.weight}kg${tankUpdateMsg}` +
      `${this.formatAchievementUnlocks(unlocked)}`
    );
  }

  async sealFishingGroup(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能封竿。');
      return;
    }
    if (!e.group_id) {
      await this.reply('封竿只能在群聊中使用。');
      return;
    }

    const groupId = String(e.group_id);
    const sealedGroups = new Set(this.getSealedGroups());
    if (sealedGroups.has(groupId)) {
      await this.reply('本群已经封竿，本插件将继续保持禁用。');
      return;
    }

    sealedGroups.add(groupId);
    this.config.sealedGroups = [...sealedGroups];
    saveConfig(this.config);
    await this.reply('已封竿，本群将不再响应 Fish-plugin 指令。');
  }

  async unsealFishingGroup(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能解封竿。');
      return;
    }
    if (!e.group_id) {
      await this.reply('解封竿只能在群聊中使用。');
      return;
    }

    const groupId = String(e.group_id);
    const sealedGroups = new Set(this.getSealedGroups());
    if (!sealedGroups.has(groupId)) {
      await this.reply('本群当前没有封竿。');
      return;
    }

    sealedGroups.delete(groupId);
    this.config.sealedGroups = [...sealedGroups];
    saveConfig(this.config);
    await this.reply('已解封竿，本群恢复响应 Fish-plugin 指令。');
  }

  async forceRefreshFishingDay(e) {
    if (!e.isMaster) {
      await this.reply('只有主人才能强制刷新到新的一天。');
      return;
    }

    this.resetDailyState(getFishingDayKey(this.config));
    const signal = this.getDailySignal();
    await this.reply(
      `已强制刷新钓鱼日。\n` +
      `当前日期：${signal.date}\n` +
      `今日鱼讯：${signal.targets.map(item => `${item.name}(${item.rarity})`).join('、')}`
    );
  }

  async clearTodayData() {
    this.ensureDailyResetIfNeeded();
    await this.processDeepSeaNightReturn();
  }
}
