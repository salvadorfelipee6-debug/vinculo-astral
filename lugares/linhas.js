// As linhas de astrocartografia e as cidades próximas. Sem acesso à página, para dar para testar.
const RAD = Math.PI / 180, EPS = 23.43929 * RAD;
const norm = v => ((v % 360) + 360) % 360, leste = v => norm(v + 180) - 180;

export const PLANETAS = {
  sun: {nome: 'Sol', cor: '#f2c14e', tema: 'aparecer e ser vista'}, moon: {nome: 'Lua', cor: '#dfe6ff', tema: 'acolhimento e sensibilidade'},
  venus: {nome: 'Vênus', cor: '#f2a0bd', tema: 'afeto e prazer'}, mars: {nome: 'Marte', cor: '#f4725c', tema: 'coragem e atrito'}, jupiter: {nome: 'Júpiter', cor: '#8fd1c0', tema: 'oportunidade e crescimento'}
};
export const ANGULOS = {
  alto: ['no alto do céu', 'no trabalho e no que os outros veem'], fundo: ['no fundo do céu', 'em casa, na família e no descanso'],
  nasce: ['nascendo', 'no seu jeito de se apresentar'], poe: ['se pondo', 'nos relacionamentos']
};
// Cada linha é uma lista de [latitude, longitude]. Aproximação: latitude eclíptica zero.
export function linhas(mapa, jd) {
  const T = (jd - 2451545) / 36525, gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T);
  const out = [];
  for (const planeta of Object.keys(PLANETAS)) {
    const lam = mapa[planeta].lon * RAD;
    const ar = Math.atan2(Math.sin(lam) * Math.cos(EPS), Math.cos(lam)) / RAD, dec = Math.asin(Math.sin(EPS) * Math.sin(lam));
    const curvas = {alto: [], fundo: [], nasce: [], poe: []};
    for (let lat = -60; lat <= 70; lat += 2) {
      curvas.alto.push([lat, leste(ar - gmst)]);
      curvas.fundo.push([lat, leste(ar - gmst + 180)]);
      const c = -Math.tan(lat * RAD) * Math.tan(dec);
      if (Math.abs(c) <= 1) { const H = Math.acos(c) / RAD; curvas.nasce.push([lat, leste(ar - H - gmst)]); curvas.poe.push([lat, leste(ar + H - gmst)]); }
    }
    for (const [angulo, pontos] of Object.entries(curvas)) out.push({planeta, angulo, pontos});
  }
  return out;
}

export const CIDADES = [['São Paulo',-23.55,-46.63],['Rio de Janeiro',-22.91,-43.17],['Belo Horizonte',-19.92,-43.94],['Brasília',-15.79,-47.88],['Salvador',-12.97,-38.5],['Recife',-8.05,-34.9],['Fortaleza',-3.73,-38.53],['Belém',-1.46,-48.5],['Manaus',-3.12,-60.02],['Cuiabá',-15.6,-56.1],['Curitiba',-25.43,-49.27],['Porto Alegre',-30.03,-51.23],['Florianópolis',-27.59,-48.55],['Goiânia',-16.68,-49.25],
  ['Buenos Aires',-34.6,-58.38],['Santiago',-33.45,-70.67],['Lima',-12.05,-77.04],['Bogotá',4.71,-74.07],['Cidade do México',19.43,-99.13],['Miami',25.76,-80.19],['Nova York',40.71,-74.01],['Los Angeles',34.05,-118.24],['Toronto',43.65,-79.38],['Vancouver',49.28,-123.12],
  ['Lisboa',38.72,-9.14],['Porto',41.15,-8.61],['Madri',40.42,-3.7],['Barcelona',41.39,2.17],['Paris',48.85,2.35],['Londres',51.51,-0.13],['Dublin',53.35,-6.26],['Roma',41.9,12.5],['Berlim',52.52,13.4],['Zurique',47.37,8.54],['Atenas',37.98,23.73],['Istambul',41.01,28.98],
  ['Luanda',-8.84,13.23],['Cidade do Cabo',-33.92,18.42],['Cairo',30.04,31.24],['Dubai',25.2,55.27],['Mumbai',19.08,72.88],['Bangkok',13.76,100.5],['Tóquio',35.68,139.69],['Xangai',31.23,121.47],['Sydney',-33.87,151.21],['Auckland',-36.85,174.76]];

// Para cada linha, a cidade mais próxima na mesma latitude; as que passam a até 800 km.
export function perto(ls) {
  const out = [];
  for (const l of ls) {
    let melhor = null;
    for (const [cidade, lat, lon] of CIDADES) {
      let p = null;
      for (const q of l.pontos) if (Math.abs(q[0] - lat) <= 2 && (!p || Math.abs(q[0] - lat) < Math.abs(p[0] - lat))) p = q;
      if (!p) continue;
      const km = Math.round(Math.abs(leste(p[1] - lon)) * 111 * Math.cos(lat * RAD));
      if (km <= 800 && (!melhor || km < melhor.km)) melhor = {cidade, km};
    }
    if (melhor) out.push({...melhor, planeta: l.planeta, nomeAngulo: ANGULOS[l.angulo][0], texto: `Lugar ligado a ${PLANETAS[l.planeta].tema}, sentido ${ANGULOS[l.angulo][1]}.`});
  }
  return out.sort((a, b) => a.km - b.km);
}
