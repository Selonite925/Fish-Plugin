import {
  applyHealthDamage, applyHealthRecovery, getDeepSeaCastHealthCost,
  getDeepSeaSpecialRodProfile, getCurrentMapId, DEEP_SEA_TRAVEL_COST
} from './maps.js';

const relics = {
  hull: '鲸骨护板 · 每层少受 4 点冲击',
  net: '银丝拖网 · 每层多捞 9 鱼蛋',
  wick: '长明灯芯 · 每过一层恢复 5 点生命',
  jar: '药师陶罐 · 每份补给多恢复 20 点生命',
  compass: '倒转罗盘 · 鱼王冲击减半'
};

// 每段航程必经一个线索点，另抽两处岔路。存档保存地点和选项顺序，重看不重抽。
const chapters = [
  [
    ['沉没的邮船', '舷窗里有人拿指节敲了三下。那只手只剩白骨。', '解下舷边的救生圈', '潜进报务室', '拳头里攥着半张电报，末尾写着「等钟响」。', '电报'],
    ['水母灯市', '成千上万的小灯顺流而下，最亮的一盏在逆流走。', '把船灯熄了，随它们漂', '跟上那盏逆行的灯', '灯下有人摆了一只装满旧钱的瓷碗。'],
    ['搁浅的钟楼', '一座钟楼斜插在沙里。水流每过一次，钟摆便荡一下。', '顺着钟摆的影子绕行', '卡住齿轮，钻过钟面', '钟面后的暗格里响起了硬币的碰撞声。'],
    ['藤壶渡口', '一条缆绳从渡口伸进黑暗。绳子绷紧，又松了下来。', '贴着旧桩慢慢走', '拉起水下的渡船', '船舱里的货箱还贴着昨天的封条。']
  ],
  [
    ['失声的合唱团', '一排白鲸张着嘴，却听不见歌。最小的那头嘴边缠着铜线。', '用船笛替它们唱一段', '潜下去剪断铜线', '小鲸吐出一枚铜舌，刚好能装在船钟里。', '钟舌'],
    ['海底雪场', '白色的碎屑向上飘。雪里露出两条平行的车辙。', '沿雪坡滑下去', '掘开车辙尽头的雪堆', '一辆矿车翻了过来，车斗里全是亮晶晶的东西。'],
    ['镜面海沟', '倒影里的你已经收了竿，还把食指竖在唇边。', '闭上眼，让船自己走', '朝倒影抛出空钩', '倒影在钩上挂了一只钱袋，转身游走了。'],
    ['热泉茶摊', '火山口边排着几只茶杯，最远的那只还在冒泡。', '把空杯倒扣在桌上', '端起冒泡的茶杯', '茶杯底下压着一串用鱼线穿好的古钱。']
  ],
  [
    ['没有岸的灯塔', '灯塔每转一圈，远处就有一道金光应答。塔顶的灯快熄了。', '记下金光出现的方位', '攀到塔顶换灯油', '旧灯罩上刻着三个字「引归人」。你取下了那片玻璃。', '灯罩'],
    ['骨桥', '两排肋骨合拢成桥。桥下，一条金尾巴扫过淤泥。', '贴着桥脊过去', '钻到肋骨下面找鱼', '金尾巴扫开了沙，露出一排铜锁箱。'],
    ['倒悬的锚', '巨锚浮在头顶，锚链下方连着一口不断震动的井。', '让开锚链', '顺着锚链滑进井里', '井底没有水，只有一艘装着货物的小船。'],
    ['末班车', '铁轨在断崖前消失。空车厢里响起了检票声。', '把旧船票搁在站台上', '赶在关门前上车', '乘务员替你打开了失物招领柜。']
  ]
];
const quietRoutes = {
  沉没的邮船: '救生圈背后缝着一只小钱袋。舷窗里，那只手慢慢放了下去。',
  水母灯市: '船底忽然亮了。小水母把一只贝壳推到你脚边，里面装着鱼蛋。',
  搁浅的钟楼: '第十二下钟声落定，一把零钱从报时鸟嘴里洒了出来。',
  藤壶渡口: '缆绳那头传来一声吆喝。你接住了摆渡人抛来的钱袋。',
  失声的合唱团: '白鲸排成一行，护着你穿过暗礁。最小的那头留下一枚装着鱼蛋的海螺。',
  海底雪场: '船底擦过雪坡。等船停下，满甲板都是冻得硬邦邦的鱼蛋。',
  镜面海沟: '再睁眼时，倒影已经走了。脚边多出一个和你一模一样的钱包。',
  热泉茶摊: '一只蟹钻出杯底，把几枚鱼蛋整整齐齐码在你手心。',
  没有岸的灯塔: '金光把你引到一片浅滩，沙里埋着灯塔守夜人的饭盒。',
  骨桥: '桥脊上挂着一串被遗忘的网兜。船桅轻轻一碰，鱼蛋便落了下来。',
  倒悬的锚: '锚链擦着船尾落下，抖落了一把长满铜绿的旧钱。',
  末班车: '车门合上。一只白手套从窗缝里伸出来，把找零交给了你。'
};
const scenes = Object.fromEntries(chapters.flat().map(([name, intro, quiet, dive, discovery, clue]) =>
  [name, { intro, quiet, dive, discovery, clue }]));
const king = '负灯皇鲟';

function chart(rng) {
  return chapters.flatMap(([clue, ...routes]) => {
    routes.splice(Math.floor(rng() * routes.length), 1);
    routes.splice(Math.floor(rng() * 3), 0, clue);
    return routes.map(([name]) => ({ name, reverse: rng() < 0.5 }));
  });
}

export function expeditionLog(user) {
  const book = user.expedition;
  const best = book?.bestWeight ? `鱼王「${king}」最大记录 ${book.bestWeight} kg` : '鱼王尚未入册';
  return [
    `远征航海志 · 最深抵达 ${book?.deepest || 0} 层 · ${best}`,
    `故事结局 ${book?.endings?.length || 0}/3　${book?.endings?.join('、') || '等你写下第一笔'}`,
    book?.last
  ].filter(Boolean).join('\n');
}

export function describeExpedition(user) {
  const book = user.expedition;
  const run = book?.run;
  if (!run) return expeditionLog(user);
  const step = run.route[run.depth];
  let scene;
  if (step) {
    const { intro, quiet, dive } = scenes[step.name];
    scene = [
      `第 ${run.depth + 1}/10 层 · ${step.name}`, intro,
      `① ${step.reverse ? dive : quiet}　② ${step.reverse ? quiet : dive}`
    ];
  } else {
    scene = [
      `第 10/10 层 · 负灯之王`,
      '群星从海床升起。直到第一颗星眨了一下，你才看清那是巨鲟背上的一整座渔港。',
      '① 顺着它游，等它翻身　② 锁紧线轮，正面起竿',
      run.clues.length === 3 ? '③ 装好旧船钟，为失踪的邮船引航' : '船钟还缺几件东西……'
    ];
  }
  return [
    ...scene,
    `生命 ${user.health}/${user.healthMax} · 补给 ${run.supplies} · 舱内 ${run.coins} 鱼蛋 / ${run.stamps} 潮印`,
    `线索 ${run.clues.length}/3　${run.clues.join('、') || '船钟上有三个空槽'}`,
    ...run.relics.map(id => '◆ ' + relics[id]),
    '#远征 1 / #远征 2' + (!step && run.clues.length === 3 ? ' / #远征 3' : '') + '　#远征 补给　#远征 返航'
  ].join('\n');
}

export function finishExpedition(user, reason, ending = '', weight = 0) {
  const book = user.expedition;
  if (!book?.run) return '';
  const run = book.run;
  const lost = user.health <= 0;
  const coins = lost ? Math.floor(run.coins / 2) : run.coins;
  const stamps = lost ? Math.floor(run.stamps / 2) : run.stamps;
  user.coins += coins;
  user.tideStamps += stamps;
  if (ending && !book.endings.includes(ending)) book.endings.push(ending);
  if (weight) book.bestWeight = Math.max(book.bestWeight || 0, weight);
  book.last = [
    `${book.day} · ${lost ? '救生艇只捞回了一半货物' : reason} · 通过 ${run.depth} 层`,
    ending && `结局「${ending}」${weight ? ' · ' + king + ' ' + weight + ' kg 已记入航海志' : ''}`,
    `已入账　鱼蛋 +${coins}，潮印 +${stamps}。返航时剩余生命 ${user.health}。`
  ].filter(Boolean).join('\n');
  book.run = null;
  return book.last;
}

function drawRelic(run, rng) {
  const options = Object.keys(relics).filter(id => !run.relics.includes(id));
  if (!options.length) return '';
  const id = options[Math.floor(rng() * options.length)];
  run.relics.push(id);
  return '找到遗物「' + relics[id] + '」。';
}

function advance(user, choice, rod, egg, rng) {
  const book = user.expedition;
  const run = book.run;
  const step = run.route[run.depth];
  const boss = !step;
  if (choice === 3 && (!boss || run.clues.length !== 3)) return '这里没有第三条路。发 #远征 重看航线。';
  const risky = step?.reverse ? choice === 1 : choice === 2;
  const profile = getDeepSeaSpecialRodProfile(rod);
  const has = id => run.relics.includes(id);
  const roll = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const current = !boss && risky && rng() < 0.24;
  const impact = boss ? (choice === 3 ? 36 : risky ? roll(42, 72) : roll(22, 40))
    : (current ? 2 : risky ? roll(11, 30) : roll(5, 12)) + run.depth;
  const protection = (1 - (egg.deepSeaDamageReduction || 0)) * (1 - (rod.deepSeaEventDamageReduction || 0));
  const damage = getDeepSeaCastHealthCost(profile, egg) +
    Math.max(0, Math.round(impact * protection * (boss && has('compass') ? 0.5 : 1)) - (has('hull') ? 4 : 0));
  const hit = applyHealthDamage(user, damage);
  const start = boss ? '皇鲟甩尾，整条船侧了过去' : step.name + ' · ' + scenes[step.name][risky ? 'dive' : 'quiet'];
  const lines = [`${start}${current ? '，搭上了顺流' : ''}，生命 -${hit.amount}。`];
  if (hit.depleted) return [...lines, finishExpedition(user, '遇险')].join('\n');
  run.depth++;
  const recovery = applyHealthRecovery(user, (has('wick') ? 5 : 0) + (egg.deepSeaHealthRecovery || 0) + profile.healthRecovery);
  if (recovery.amount) lines.push(`生命 +${recovery.amount}。`);
  if (has('net')) {
    run.coins += 9;
    lines.push('银丝拖网捞起 9 鱼蛋。');
  }
  let coins = 0;
  if (boss) {
    const secret = choice === 3;
    const weight = secret ? 0 : risky ? roll(540, 880) : roll(320, 560);
    coins = secret ? 200 : risky ? 245 : 145;
    run.coins += coins;
    run.stamps += secret ? 3 : risky ? 2 : 1;
    lines.push(secret ? '钟声穿过裂谷。那艘失踪了七十年的邮船跟着皇鲟浮上水面，甲板上站满了挥帽子的人。'
      : risky ? '线轮冒出白烟。你撑到最后一圈，鱼王终于露出了银白的腹部。' : '你陪它绕过最后一座山。天亮了，它把背上的灯一盏盏熄掉。');
    lines.push(finishExpedition(user, '穿过裂谷', secret ? '归船有灯' : risky ? '断线之前' : '陪星星入睡', weight));
    return lines.join('\n');
  }

  const { discovery, clue } = scenes[step.name];
  if (risky) {
    const success = rng() < 0.72;
    lines.push(success || clue ? discovery : '暗流卷走了大半货物，只来得及抓住一只小袋子。');
    coins = success ? roll(46, 73) : roll(12, 22);
    if (clue) {
      run.clues.push(clue);
      lines.push(`收好线索「${clue}」。`);
    }
    if (success && rng() < 0.25 && run.stamps < 2) {
      run.stamps++;
      lines.push('货箱上还粘着一枚潮印。');
    }
  } else {
    coins = roll(14, 26);
    lines.push(quietRoutes[step.name]);
    if (rng() < 0.1 && run.supplies < 3) {
      run.supplies++;
      lines.push('还捞到一份干粮。');
    }
  }
  run.coins += coins;
  lines.push(`装船 +${coins} 鱼蛋。`);
  if ([2, 5, 8].includes(run.depth)) lines.push(drawRelic(run, rng));
  book.deepest = Math.max(book.deepest, run.depth + 1);
  return lines.filter(Boolean).join('\n');
}

export function actExpedition(user, action, { day, rod = {}, egg = {}, rng = Math.random }) {
  const book = user.expedition;
  const run = book?.run;
  if (action === '开始') {
    if (run) return '船还在海上。发 #远征 继续上次的航程。';
    if (book?.day === day) return '今天已经出航过了，明天再来。';
    if (getCurrentMapId(user) !== 'abyss') return `请先发 #地图 深海裂谷 前往深海，入海需 ${DEEP_SEA_TRAVEL_COST} 鱼蛋。`;
    if (user.health <= 0) return '生命耗尽，暂时无法出航。';
    if (user.mapState.pendingEvent?.expiresAt > Date.now()) return '先发 #钓鱼事件 处理手里的事，或等它过期再出航。';
    user.expedition = {
      ...book, day, actions: [], endings: book?.endings || [], deepest: Math.max(1, book?.deepest || 0),
      run: { route: chart(rng), depth: 0, supplies: 2, coins: 0, stamps: 0, relics: [], clues: [] }
    };
    return '船钟自己响了一声。海图背面，有人用铅笔写着「别让那艘邮船再等一年」。';
  }
  if (!run) return '当前没有远征，发 #深海远征 查看玩法和上次结算。';
  if (action === '返航') return finishExpedition(user, '主动返航');
  if (action === '补给') {
    if (!run.supplies) return '船上已经没有补给了。';
    const healing = applyHealthRecovery(user, (run.relics.includes('jar') ? 50 : 30) + (egg.deepSeaEventRestRecoveryBonus || 0));
    if (!healing.amount) return '现在用不上补给，先留着吧。';
    run.supplies--;
    return `拆开一份干粮，生命 +${healing.amount}。`;
  }
  if (!/^[123]$/.test(action)) return '发 #远征 查看行动和航线。';
  return advance(user, Number(action), rod, egg, rng);
}
