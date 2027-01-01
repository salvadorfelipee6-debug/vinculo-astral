// Cálculos astronômicos aproximados (os mesmos do portal). Nenhum texto pago aqui.
const RAD = Math.PI / 180;
export const SIGN_NAMES = ['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
export const SIGN_GLYPHS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map(g => g + '︎');
const norm = v => ((v % 360) + 360) % 360;

function sunLon(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = norm(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD;
  const O = (125.04 - 1934.136 * T) * RAD;
  return norm(L0 - 0.00569 - 0.00478 * Math.sin(O) + (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M));
}
// Os 46 maiores termos da longitude da Lua (Meeus, tabela 47.A): [D, M, M', F, seno em milionésimos de grau].
const LUA = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596]];
// O relógio da efeméride anda cerca de um minuto na frente do UTC nas décadas de quem usa o site.
const TD = 57 / 86400;
function moonLon(jd) {
  const T = (jd + TD - 2451545) / 36525, E = 1 - 0.002516 * T;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T, D = norm(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * RAD;
  const M = norm(357.5291092 + 35999.0502909 * T) * RAD, Mp = norm(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * RAD;
  const F = norm(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * RAD, O = (125.04 - 1934.136 * T) * RAD;
  let soma = 3958 * Math.sin((119.75 + 131.849 * T) * RAD) + 1962 * Math.sin(Lp * RAD - F);
  for (const [d, m, mp, f, seno] of LUA) soma += seno * E ** Math.abs(m) * Math.sin(d * D + m * M + mp * Mp + f * F);
  return norm(Lp + soma / 1e6 - 0.00478 * Math.sin(O));
}
// Elementos orbitais aproximados do JPL (E. M. Standish), válidos de 1800 a 2050: [valor em J2000, variação por século]
// ordem: semieixo, excentricidade, inclinação, longitude média, longitude do periélio, nodo ascendente
const ORBITS = {
  venus: [[.72333566,.0000039],[.00677672,-.00004107],[3.39467605,-.0007889],[181.9790995,58517.81538729],[131.60246718,.00268329],[76.67984255,-.27769418]],
  earth: [[1.00000261,.00000562],[.01671123,-.00004392],[-.00001531,-.01294668],[100.46457166,35999.37244981],[102.93768193,.32327364],[0,0]],
  mars: [[1.52371034,.00001847],[.0933941,.00007882],[1.84969142,-.00813131],[-4.55343205,19140.30268499],[-23.94362959,.44441088],[49.55953891,-.29257343]],
  mercury: [[.38709927,.00000037],[.20563593,.00001906],[7.00497902,-.00594749],[252.2503235,149472.67411175],[77.45779628,.16047689],[48.33076593,-.12534081]],
  jupiter: [[5.202887,-.00011607],[.04838624,-.00013253],[1.30439695,-.00183714],[34.39644051,3034.74612775],[14.72847983,.21252668],[100.47390909,.20469106]],
  saturn: [[9.53667594,-.0012506],[.05386179,-.00050991],[2.48599187,.00193609],[49.95424423,1222.49362201],[92.59887831,-.41897216],[113.66242448,-.28867794]],
  uranus: [[19.18916464,-.00196176],[.04725744,-.00004397],[.77263783,-.00242939],[313.23810451,428.48202785],[170.9542763,.40805281],[74.01692503,.04240589]],
  neptune: [[30.06992276,.00026291],[.00859048,.00005105],[1.77004347,.00035372],[-55.12002969,218.45945325],[44.96476227,-.32241464],[131.78422574,-.00508664]],
  pluto: [[39.48211675,-.00031596],[.2488273,.0000517],[17.14001206,.00004818],[238.92903833,145.20780515],[224.06891629,-.04062942],[110.30393684,-.01183482]]
};
function heliocentric(name, T) {
  const [a, e, i, L, peri, node] = ORBITS[name].map(([v, rate]) => v + rate * T);
  const M = norm(L - peri) * RAD;
  let E = M; for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), w = (peri - node) * RAD, O = node * RAD, I = i * RAD;
  return [
    (Math.cos(w) * Math.cos(O) - Math.sin(w) * Math.sin(O) * Math.cos(I)) * x - (Math.sin(w) * Math.cos(O) + Math.cos(w) * Math.sin(O) * Math.cos(I)) * y,
    (Math.cos(w) * Math.sin(O) + Math.sin(w) * Math.cos(O) * Math.cos(I)) * x - (Math.sin(w) * Math.sin(O) - Math.cos(w) * Math.cos(O) * Math.cos(I)) * y
  ];
}
function planetLon(jd, name) {
  const T = (jd - 2451545) / 36525, p = heliocentric(name, T), e = heliocentric('earth', T);
  // A tabela usa o equinócio J2000; o zodíaco tropical usa o da data (precessão).
  return norm(Math.atan2(p[1] - e[1], p[0] - e[0]) / RAD + 1.396971 * T);
}
function ascLon(jd, lat, lon) {
  const T = (jd - 2451545) / 36525;
  const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T);
  const lst = norm(gmst + lon) * RAD, eps = 23.43929 * RAD;
  return norm(Math.atan2(Math.cos(lst), -Math.sin(lst) * Math.cos(eps) - Math.tan(lat * RAD) * Math.sin(eps)) / RAD);
}
const place = lon => ({lon: norm(lon), idx: Math.floor(norm(lon) / 30), deg: Math.floor(norm(lon) % 30)});

// 22°18′: graus e minutos dentro do signo. Só para Sol, Lua e ascendente, que são calculados com essa precisão.
export const graus = p => { const g = p.lon % 30, inteiro = Math.floor(g); return `${String(inteiro).padStart(2, '0')}°${String(Math.floor((g - inteiro) * 60 + 1e-6)).padStart(2, '0')}′`; };

// Fuso da capital, com o horário de verão que valia na data do nascimento.
const ZONES = {AC:'America/Rio_Branco',AM:'America/Manaus',RO:'America/Porto_Velho',RR:'America/Boa_Vista',MT:'America/Cuiaba',MS:'America/Campo_Grande',PA:'America/Belem',AP:'America/Belem',TO:'America/Araguaina',MA:'America/Fortaleza',PI:'America/Fortaleza',CE:'America/Fortaleza',RN:'America/Fortaleza',PB:'America/Fortaleza',PE:'America/Recife',AL:'America/Maceio',SE:'America/Maceio',BA:'America/Bahia'};
export const zoneOf = city => ZONES[city?.name.match(/\((\w{2})\)/)?.[1]] || 'America/Sao_Paulo';
function toUtc(y, m, d, hh, mm, zone) {
  const local = Date.UTC(y, m - 1, d, hh, mm);
  const format = new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'});
  const offset = at => { const p = Object.fromEntries(format.formatToParts(at).map(x => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at; };
  return local - offset(local - offset(local));
}
// Data juliana do nascimento, no fuso da capital.
export function julian(date, time, city) {
  const [y, m, d] = date.split('-').map(Number), [hh, mm] = (time || '12:00').split(':').map(Number);
  return toUtc(y, m, d, hh, mm, zoneOf(city)) / 86400000 + 2440587.5;
}
// Sem hora, usa meio-dia e não calcula ascendente.
export function natal(date, time, city) {
  const [y, m, d] = date.split('-').map(Number), [hh, mm] = (time || '12:00').split(':').map(Number);
  const jd = toUtc(y, m, d, hh, mm, zoneOf(city)) / 86400000 + 2440587.5;
  return {
    sun: place(sunLon(jd)), moon: place(moonLon(jd)),
    venus: place(planetLon(jd, 'venus')), mars: place(planetLon(jd, 'mars')),
    asc: time && city ? place(ascLon(jd, city.lat, city.lon)) : null
  };
}
// O mapa inteiro, para a página do mapa: os dez pontos, o ascendente e o meio do céu.
export function completo(date, time, city) {
  const base = natal(date, time, city);
  const [y, m, d] = date.split('-').map(Number), [hh, mm] = (time || '12:00').split(':').map(Number);
  const jd = toUtc(y, m, d, hh, mm, zoneOf(city)) / 86400000 + 2440587.5;
  const mais = Object.fromEntries(['mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map(n => [n, place(planetLon(jd, n))]));
  let mc = null;
  if (time && city) {
    const T = (jd - 2451545) / 36525, lst = norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + city.lon) * RAD;
    mc = place(Math.atan2(Math.sin(lst), Math.cos(lst) * Math.cos(23.43929 * RAD)) / RAD);
  }
  return {...base, ...mais, mc};
}
// Ângulos entre os planetas do próprio mapa, com a folga usual de cada um.
export function aspectos(mapa, nomes) {
  const tipos = [[0, 8, 'conjunção'], [60, 4, 'sextil'], [90, 6, 'quadratura'], [120, 6, 'trígono'], [180, 8, 'oposição']], out = [];
  nomes.forEach((a, i) => nomes.slice(i + 1).forEach(b => {
    const gap = Math.abs(((mapa[a].lon - mapa[b].lon + 540) % 360) - 180);
    for (const [angulo, folga, tipo] of tipos) if (Math.abs(gap - angulo) <= folga) out.push({a, b, tipo, orbe: Math.abs(gap - angulo)});
  }));
  return out.sort((x, y) => x.orbe - y.orbe);
}
// Aspectos entre o céu de um dia e o mapa de nascimento, do mais exato ao mais folgado.
export function transits(birth, sky) {
  const maiuscula = t => t[0].toUpperCase() + t.slice(1);
  const aspects = [
    [0, 'junto de', (t, a) => `${maiuscula(t)} mexe direto com ${a}.`],
    [60, 'em sextil com', (t, a) => `Bom momento: ${t} ajuda ${a}.`],
    [90, 'em quadratura com', (t, a) => `Vá com calma: ${t} pode atritar com ${a}.`],
    [120, 'em trígono com', (t, a) => `Flui fácil: ${t} combina com ${a}.`],
    [180, 'em oposição a', (t, a) => `${maiuscula(t)} puxa para um lado e ${a} para outro. Não decida no impulso.`]];
  const moving = {sun: ['Sol', 'a sua disposição de aparecer'], moon: ['Lua', 'o humor do dia'], venus: ['Vênus', 'o jeito de dar e receber carinho'], mars: ['Marte', 'a iniciativa']};
  const points = {sun: ['seu Sol', 'o seu jeito de ser'], moon: ['sua Lua', 'o que você está sentindo'], venus: ['sua Vênus', 'o seu jeito de amar']};
  const found = [];
  for (const [m, [mName, theme]] of Object.entries(moving)) for (const [p, [pName, area]] of Object.entries(points)) {
    const gap = Math.abs(((sky[m].lon - birth[p].lon + 540) % 360) - 180);
    for (const [angle, link, frase] of aspects) {
      const orb = Math.abs(gap - angle);
      if (orb <= 5) found.push({orb, title: `${mName} ${link} ${pName}`, text: frase(theme, area)});
    }
  }
  return found.sort((a, b) => a.orb - b.orb).slice(0, 3);
}
export function moonNow(date = new Date()) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const angle = norm(moonLon(jd) - sunLon(jd));
  return {angle, illum: Math.round((1 - Math.cos(angle * RAD)) / 2 * 100), name: phaseName(angle)};
}
export function phaseName(a) {
  return ['Lua nova','Lua crescente','Quarto crescente','Lua gibosa crescente','Lua cheia','Lua gibosa minguante','Quarto minguante','Lua minguante'][Math.floor(norm(a + 22.5) / 45)];
}
export function moonSvg(angle, size = 120) {
  const r = 52, rx = Math.abs(Math.cos(angle * RAD)) * r, waxing = angle <= 180;
  const outer = waxing ? 1 : 0, inner = (angle < 90 || angle > 270) ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
  const lit = angle < 3 || angle > 357 ? '' : Math.abs(angle - 180) < 3 ? '<circle cx="60" cy="60" r="52" fill="#f6eedd"/>' :
    `<path d="M60 8A${r} ${r} 0 0 ${outer} 60 112A${rx.toFixed(1)} ${r} 0 0 ${inner} 60 8Z" fill="#f6eedd"/>`;
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="rgba(20,26,51,.55)" stroke="rgba(246,238,221,.5)"/>${lit}</svg>`;
}
export function compatibility(i, j, elements) {
  const diff = Math.min((i - j + 12) % 12, (j - i + 12) % 12);
  const table = {
    0:[86,84,78,'Conjunção, mesma essência','Identificação imediata, sem precisar explicar tudo.','Os mesmos defeitos se amplificam na teimosia.'],
    1:[76,72,71,'Semissextil, vizinhos','Contraste sutil que desperta interesse genuíno.','Pequenas diferenças de hábito exigem acordos práticos.'],
    2:[85,92,81,'Sextil, elementos amigos','Troca leve e estimulante; a conversa rende horas.','Risco de ficar só na leveza sem aprofundar.'],
    3:[80,66,63,'Quadratura, tensão criativa','Química elétrica e crescimento acelerado.','Choque de tempo: um acelera enquanto o outro precisa de calma.'],
    4:[91,90,88,'Trígono, mesmo elemento','Fluidez natural no ritmo emocional e no carinho.','A zona de conforto alta demais pode acomodar.'],
    5:[74,68,67,'Quincúncio, ajuste fino','Curiosidade forte mesmo com lógicas diferentes.','O que soa como carinho para um pode parecer cobrança.'],
    6:[95,79,76,'Oposição, opostos complementares','Atração magnética entre ritmos complementares.','Sem maturidade, a admiração vira cabo de guerra.']
  };
  let [chem, comm, stab, aspect, hook, friction] = table[diff];
  const pk = elements;
  if (pk === 'Ar+Fogo') { chem = Math.min(98, chem + 3); comm = Math.min(97, comm + 2); }
  else if (pk === 'Terra+Água') stab = Math.min(97, stab + 5);
  else if (pk === 'Fogo+Terra') { stab = Math.max(58, stab - 2); chem = Math.min(96, chem + 1); }
  else if (pk === 'Ar+Água') comm = Math.max(60, comm - 2);
  return {chem, comm, stab, aspect, hook, friction, overall: Math.min(96, Math.round(chem * .36 + comm * .32 + stab * .32) + (i === j ? 1 : 0))};
}
