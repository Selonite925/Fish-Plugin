// Only the id and casts left are persisted. Magnitudes always come from the catalog.
export const CAST_EFFECTS = {
  bite: { name: '顺水', text: '浮漂刚落水，四周便挤满了细碎的水纹。', detail: '上鱼率 +4 个百分点', casts: 3, catchRateBonus: 0.04 },
  wary: { name: '惊群', text: '船边炸起一阵水花，鱼群钻进了暗处。', detail: '上鱼率 -3 个百分点', casts: 2, catchRateBonus: -0.03 },
  shoal: { name: '银鳞过境', text: '几道银光穿过船底，带来一群陌生的鱼影。', detail: '稀有和史诗鱼权重上升', casts: 3, rarityBias: { common: -0.035, rare: 0.025, epic: 0.01 } },
  silt: { name: '浑水', text: '泥沙翻上水面，大鱼纷纷绕开了船头。', detail: '稀有和史诗鱼权重下降', casts: 2, rarityBias: { common: 0.025, rare: -0.018, epic: -0.007 } },
  heavy: { name: '丰食', text: '碎饵顺着水流散开，水下挤进几条厚背大鱼。', detail: '鱼重 +15%', casts: 3, weightMultiplier: 1.15 },
  light: { name: '浅游', text: '水下只剩一层细小的鳍尖，贴着船舷游过。', detail: '鱼重 -12%', casts: 2, weightMultiplier: 0.88 }
};

const pairs = [['bite', 'wary'], ['shoal', 'silt'], ['heavy', 'light']];

export function getCastEffect(userData) {
  const state = userData.today?.castEffect;
  const config = state && Object.hasOwn(CAST_EFFECTS, state.id) && CAST_EFFECTS[state.id];
  if (!config || !Number.isInteger(state.remaining) || state.remaining < 1 || state.remaining > config.casts) return null;
  return { ...config, remaining: state.remaining };
}

export function consumeCastEffect(userData) {
  const effect = getCastEffect(userData);
  if (!effect) return null;
  if (--userData.today.castEffect.remaining === 0) delete userData.today.castEffect;
  return effect;
}

export function rollEventAftermath(userData, route, random = Math.random) {
  // A tough ending can still turn around. Rest is less volatile than following a signal.
  const [positive, negative] = {
    gain: [0.32, 0.08], loss: [0.12, 0.38], follow: [0.42, 0.22], rest: [0.22, 0.08]
  }[route];
  const roll = random();
  if (roll >= positive + negative) return '';
  const pair = pairs[Math.min(pairs.length - 1, Math.floor(random() * pairs.length))];
  const id = pair[roll < positive ? 0 : 1];
  const config = CAST_EFFECTS[id];
  const previous = getCastEffect(userData);
  userData.today ??= {};
  userData.today.castEffect = { id, remaining: config.casts };
  const replaced = previous ? (previous.name === config.name ? '，持续时间刷新' : `，替换「${previous.name}」`) : '';
  return `\n${config.text}\n[${config.name}] 接下来 ${config.casts} 竿${config.detail}${replaced}。`;
}
