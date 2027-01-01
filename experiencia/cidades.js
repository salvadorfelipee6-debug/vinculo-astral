// Cidades para o mapa: as capitais e as maiores do interior. Latitude e longitude sul/oeste escritas sem o sinal.
// Um décimo de grau não muda o ascendente; quem não achar a sua escolhe uma perto.
import {CAPITAIS} from './dados.js';
import {h} from './base.js';

const LISTA = {
  SP: "Campinas 22.91 47.06|Santos 23.96 46.33|São Bernardo do Campo 23.69 46.56|Santo André 23.66 46.53|Guarulhos 23.46 46.53|Osasco 23.53 46.79|São José dos Campos 23.18 45.89|Ribeirão Preto 21.18 47.81|Sorocaba 23.5 47.46|Mauá 23.67 46.46|São José do Rio Preto 20.82 49.38|Mogi das Cruzes 23.52 46.19|Diadema 23.69 46.62|Jundiaí 23.19 46.88|Piracicaba 22.73 47.65|Carapicuíba 23.52 46.84|Bauru 22.31 49.06|Itaquaquecetuba 23.49 46.35|São Vicente 23.96 46.39|Franca 20.54 47.4|Praia Grande 24.01 46.4|Guarujá 23.99 46.26|Taubaté 23.03 45.56|Limeira 22.56 47.4|Suzano 23.54 46.31|Taboão da Serra 23.62 46.79|Sumaré 22.82 47.27|Barueri 23.51 46.88|Embu das Artes 23.65 46.85|São Carlos 22.02 47.89|Marília 22.21 49.95|Indaiatuba 23.09 47.22|Cotia 23.6 46.92|Americana 22.74 47.33|Jacareí 23.31 45.97|Araraquara 21.79 48.18|Itapevi 23.55 46.93|Presidente Prudente 22.13 51.39|Hortolândia 22.86 47.22|Rio Claro 22.41 47.56|Araçatuba 21.21 50.43|Santa Bárbara d'Oeste 22.75 47.41|Ferraz de Vasconcelos 23.54 46.37|Itu 23.26 47.3|Bragança Paulista 22.95 46.54|Pindamonhangaba 22.92 45.46|Itapetininga 23.59 48.05|São Caetano do Sul 23.62 46.56|Mogi Guaçu 22.37 46.94|Jaú 22.3 48.56|Botucatu 22.89 48.44|Atibaia 23.12 46.55|Franco da Rocha 23.32 46.73|Araras 22.36 47.38|Cubatão 23.89 46.42|Valinhos 22.97 47|Sertãozinho 21.14 47.99|Barretos 20.56 48.57|Catanduva 21.14 48.97|Guaratinguetá 22.82 45.19|Birigui 21.29 50.34|Votorantim 23.55 47.44|Poá 23.53 46.34|Tatuí 23.36 47.86|Salto 23.2 47.29|Ourinhos 22.98 49.87|Assis 22.66 50.42|Lins 21.68 49.74|Votuporanga 20.42 49.97|Registro 24.49 47.84|Caraguatatuba 23.62 45.41|Itanhaém 24.18 46.79|São João da Boa Vista 21.97 46.8|Itapeva 23.98 48.88|Avaré 23.1 48.93|Dracena 21.48 51.53|Bebedouro 20.95 48.48|Matão 21.6 48.37|Paulínia 22.76 47.15|Leme 22.19 47.39|Cruzeiro 22.58 44.96|Lorena 22.73 45.12|Ubatuba 23.43 45.07|Fernandópolis 20.28 50.25|Andradina 20.9 51.38|Tupã 21.93 50.51",
  RJ: "São Gonçalo 22.83 43.05|Duque de Caxias 22.79 43.31|Nova Iguaçu 22.76 43.45|Niterói 22.88 43.1|Belford Roxo 22.76 43.4|Campos dos Goytacazes 21.75 41.33|São João de Meriti 22.8 43.37|Petrópolis 22.51 43.18|Volta Redonda 22.52 44.1|Macaé 22.37 41.79|Magé 22.65 43.04|Itaboraí 22.74 42.86|Cabo Frio 22.88 42.02|Maricá 22.92 42.82|Nova Friburgo 22.28 42.53|Barra Mansa 22.54 44.17|Angra dos Reis 23.01 44.32|Mesquita 22.78 43.43|Teresópolis 22.41 42.97|Nilópolis 22.81 43.41|Rio das Ostras 22.53 41.95|Queimados 22.72 43.56|Araruama 22.87 42.34|Resende 22.47 44.45|Itaguaí 22.85 43.78|Itaperuna 21.21 41.89|Três Rios 22.12 43.21|Barra do Piraí 22.47 43.83|Saquarema 22.92 42.51",
  MG: "Uberlândia 18.92 48.28|Contagem 19.93 44.05|Juiz de Fora 21.76 43.35|Betim 19.97 44.2|Montes Claros 16.73 43.86|Ribeirão das Neves 19.77 44.09|Uberaba 19.75 47.93|Governador Valadares 18.85 41.95|Ipatinga 19.47 42.54|Sete Lagoas 19.47 44.25|Divinópolis 20.14 44.88|Santa Luzia 19.77 43.85|Ibirité 20.02 44.06|Poços de Caldas 21.79 46.56|Patos de Minas 18.58 46.52|Pouso Alegre 22.23 45.94|Teófilo Otoni 17.86 41.51|Barbacena 21.23 43.77|Sabará 19.89 43.81|Varginha 21.55 45.43|Conselheiro Lafaiete 20.66 43.79|Itabira 19.62 43.23|Araguari 18.65 48.19|Passos 20.72 46.61|Ubá 21.12 42.94|Coronel Fabriciano 19.52 42.63|Muriaé 21.13 42.37|Ituiutaba 18.97 49.46|Araxá 19.59 46.94|Lavras 21.25 45|Itajubá 22.43 45.45|Nova Lima 19.99 43.85|Itaúna 20.08 44.58|Pará de Minas 19.86 44.61|Paracatu 17.22 46.87|Caratinga 19.79 42.14|Patrocínio 18.94 46.99|Manhuaçu 20.26 42.03|Timóteo 19.58 42.64|Unaí 16.36 46.91|Curvelo 18.76 44.43|Alfenas 21.43 45.95|João Monlevade 19.81 43.17|Três Corações 21.69 45.25|Viçosa 20.75 42.88|Cataguases 21.39 42.69|Ouro Preto 20.39 43.5|Janaúba 15.8 43.31|São João del Rei 21.14 44.26|Formiga 20.46 45.43|Januária 15.49 44.36|Diamantina 18.24 43.6|São Lourenço 22.12 45.05|Almenara 16.18 40.69",
  ES: "Vila Velha 20.33 40.29|Serra 20.13 40.31|Cariacica 20.26 40.42|Linhares 19.39 40.07|Cachoeiro de Itapemirim 20.85 41.11|São Mateus 18.72 39.86|Colatina 19.54 40.63|Guarapari 20.67 40.5|Aracruz 19.82 40.27|Nova Venécia 18.71 40.4",
  PR: "Londrina 23.31 51.16|Maringá 23.43 51.94|Ponta Grossa 25.09 50.16|Cascavel 24.96 53.46|São José dos Pinhais 25.53 49.21|Foz do Iguaçu 25.55 54.59|Colombo 25.29 49.22|Guarapuava 25.39 51.46|Paranaguá 25.52 48.51|Araucária 25.59 49.41|Toledo 24.72 53.74|Apucarana 23.55 51.46|Pinhais 25.44 49.19|Campo Largo 25.46 49.53|Arapongas 23.42 51.42|Almirante Tamandaré 25.32 49.31|Umuarama 23.77 53.32|Cambé 23.28 51.28|Campo Mourão 24.05 52.38|Francisco Beltrão 26.08 53.06|Paranavaí 23.07 52.46|Pato Branco 26.23 52.67|Telêmaco Borba 24.32 50.62|Cianorte 23.66 52.61|União da Vitória 26.23 51.09|Irati 25.47 50.65|Castro 24.79 50.01|Jacarezinho 23.16 49.97|Medianeira 25.3 54.09",
  SC: "Joinville 26.3 48.85|Blumenau 26.92 49.07|São José 27.61 48.64|Chapecó 27.1 52.62|Itajaí 26.91 48.66|Criciúma 28.68 49.37|Jaraguá do Sul 26.49 49.07|Palhoça 27.65 48.67|Lages 27.82 50.33|Balneário Camboriú 26.99 48.63|Brusque 27.1 48.92|Tubarão 28.47 49.01|São Bento do Sul 26.25 49.38|Caçador 26.78 51.01|Concórdia 27.23 52.03|Rio do Sul 27.21 49.64|Araranguá 28.94 49.49|Biguaçu 27.49 48.66|Navegantes 26.9 48.65|Xanxerê 26.88 52.4|Videira 27.01 51.15|Joaçaba 27.18 51.5|Mafra 26.11 49.81|São Miguel do Oeste 26.73 53.52|Canoinhas 26.18 50.39",
  RS: "Caxias do Sul 29.17 51.18|Canoas 29.92 51.18|Pelotas 31.77 52.34|Santa Maria 29.68 53.81|Gravataí 29.94 50.99|Viamão 30.08 51.02|Novo Hamburgo 29.68 51.13|São Leopoldo 29.76 51.15|Rio Grande 32.04 52.1|Alvorada 30 51.08|Passo Fundo 28.26 52.41|Sapucaia do Sul 29.83 51.15|Uruguaiana 29.76 57.09|Santa Cruz do Sul 29.72 52.43|Cachoeirinha 29.95 51.1|Bagé 31.33 54.11|Bento Gonçalves 29.17 51.52|Erechim 27.63 52.27|Guaíba 30.11 51.33|Cachoeira do Sul 30.04 52.89|Santana do Livramento 30.89 55.53|Ijuí 28.39 53.92|Esteio 29.86 51.18|Santo Ângelo 28.3 54.26|Alegrete 29.78 55.79|Lajeado 29.47 51.96|Santa Rosa 27.87 54.48|Cruz Alta 28.64 53.61|Farroupilha 29.23 51.35|Venâncio Aires 29.61 52.19|Vacaria 28.51 50.93|Camaquã 30.85 51.81|Montenegro 29.69 51.46|São Borja 28.66 56|Torres 29.34 49.73|Osório 29.89 50.27|Tramandaí 29.98 50.13|Carazinho 28.28 52.79|Santiago 29.19 54.87|Gramado 29.38 50.87",
  BA: "Feira de Santana 12.27 38.97|Vitória da Conquista 14.86 40.84|Camaçari 12.7 38.32|Juazeiro 9.42 40.5|Itabuna 14.79 39.28|Lauro de Freitas 12.89 38.33|Ilhéus 14.79 39.05|Jequié 13.86 40.08|Teixeira de Freitas 17.54 39.74|Barreiras 12.15 45|Alagoinhas 12.14 38.42|Porto Seguro 16.45 39.06|Simões Filho 12.79 38.4|Paulo Afonso 9.41 38.21|Eunápolis 16.38 39.58|Santo Antônio de Jesus 12.97 39.26|Valença 13.37 39.07|Candeias 12.67 38.55|Guanambi 14.22 42.78|Jacobina 11.18 40.52|Serrinha 11.66 39.01|Senhor do Bonfim 10.46 40.19|Irecê 11.3 41.86|Itapetinga 15.25 40.25|Bom Jesus da Lapa 13.26 43.42|Cruz das Almas 12.67 39.1|Brumado 14.2 41.67|Luís Eduardo Magalhães 12.1 45.79|Euclides da Cunha 10.51 39.01|Itaberaba 12.53 40.31",
  SE: "Nossa Senhora do Socorro 10.86 37.13|Lagarto 10.92 37.65|Itabaiana 10.69 37.43|São Cristóvão 11.01 37.21|Estância 11.27 37.44|Tobias Barreto 11.18 38|Propriá 10.21 36.84",
  AL: "Arapiraca 9.75 36.66|Palmeira dos Índios 9.41 36.63|Rio Largo 9.48 35.85|Penedo 10.29 36.59|União dos Palmares 9.16 36.03|Delmiro Gouveia 9.39 38",
  PE: "Jaboatão dos Guararapes 8.11 35.01|Olinda 8.01 34.86|Caruaru 8.28 35.97|Petrolina 9.39 40.5|Paulista 7.94 34.87|Cabo de Santo Agostinho 8.29 35.03|Camaragibe 8.02 34.98|Garanhuns 8.88 36.49|Vitória de Santo Antão 8.12 35.29|Igarassu 7.83 34.91|São Lourenço da Mata 8 35.02|Abreu e Lima 7.91 34.9|Santa Cruz do Capibaribe 7.96 36.2|Ipojuca 8.4 35.06|Serra Talhada 7.99 38.3|Araripina 7.58 40.5|Gravatá 8.2 35.56|Carpina 7.85 35.25|Goiana 7.56 35|Belo Jardim 8.34 36.42|Arcoverde 8.42 37.05|Salgueiro 8.07 39.12|Pesqueira 8.36 36.7|Ouricuri 7.88 40.08|Palmares 8.68 35.59",
  PB: "Campina Grande 7.23 35.88|Santa Rita 7.11 34.98|Patos 7.02 37.28|Bayeux 7.13 34.93|Sousa 6.76 38.23|Cajazeiras 6.89 38.56|Cabedelo 6.98 34.83|Guarabira 6.85 35.49|Sapé 7.1 35.23|Pombal 6.77 37.8",
  RN: "Mossoró 5.19 37.34|Parnamirim 5.92 35.26|São Gonçalo do Amarante 5.79 35.33|Macaíba 5.86 35.35|Ceará-Mirim 5.63 35.43|Caicó 6.46 37.1|Açu 5.58 36.91|Currais Novos 6.26 36.52|Pau dos Ferros 6.11 38.21",
  CE: "Caucaia 3.74 38.65|Juazeiro do Norte 7.21 39.32|Maracanaú 3.88 38.63|Sobral 3.69 40.35|Crato 7.23 39.41|Itapipoca 3.49 39.58|Maranguape 3.89 38.69|Iguatu 6.36 39.3|Quixadá 4.97 39.02|Pacatuba 3.98 38.62|Canindé 4.36 39.31|Aquiraz 3.9 38.39|Quixeramobim 5.2 39.29|Crateús 5.18 40.68|Russas 4.94 37.98|Tianguá 3.73 40.99|Aracati 4.56 37.77|Cascavel 4.13 38.24|Pacajus 4.17 38.46|Icó 6.4 38.86|Camocim 2.9 40.84|Barbalha 7.31 39.3|Limoeiro do Norte 5.15 38.1|Tauá 6 40.29",
  PI: "Parnaíba 2.9 41.78|Picos 7.08 41.47|Floriano 6.77 43.02|Piripiri 4.27 41.78|Campo Maior 4.83 42.17|Bom Jesus 9.07 44.36|Oeiras 7.02 42.13|São Raimundo Nonato 9.01 42.7|Corrente 10.44 45.16",
  MA: "Imperatriz 5.53 47.48|São José de Ribamar 2.55 44.06|Timon 5.09 42.84|Caxias 4.86 43.36|Paço do Lumiar 2.53 44.1|Codó 4.46 43.89|Açailândia 4.95 47.5|Bacabal 4.23 44.78|Balsas 7.53 46.04|Santa Inês 3.67 45.38|Pinheiro 2.52 45.08|Chapadinha 3.74 43.36|Barra do Corda 5.51 45.24|Grajaú 5.82 46.14",
  PA: "Ananindeua 1.37 48.37|Santarém 2.44 54.71|Marabá 5.37 49.12|Parauapebas 6.07 49.9|Castanhal 1.29 47.93|Abaetetuba 1.72 48.88|Cametá 2.24 49.5|Marituba 1.36 48.34|Bragança 1.05 46.77|São Félix do Xingu 6.64 51.99|Barcarena 1.51 48.62|Altamira 3.2 52.21|Tucuruí 3.77 49.67|Paragominas 3 47.35|Tailândia 2.95 48.95|Breves 1.68 50.48|Itaituba 4.28 55.98|Redenção 8.03 50.03|Capanema 1.2 47.18|Salinópolis .61 47.36|Conceição do Araguaia 8.26 49.26|Óbidos 1.92 55.52",
  AP: "Santana .06 51.17|Laranjal do Jari .85 52.52|Oiapoque -3.84 51.83",
  AM: "Parintins 2.63 56.74|Itacoatiara 3.14 58.44|Manacapuru 3.3 60.62|Coari 4.09 63.14|Tefé 3.35 64.71|Tabatinga 4.25 69.94|Maués 3.38 57.72|Humaitá 7.51 63.02|São Gabriel da Cachoeira .13 67.09|Manicoré 5.81 61.3|Lábrea 7.26 64.8",
  RR: "Rorainópolis -.94 60.43|Caracaraí -1.82 61.13|Pacaraima -4.48 61.15",
  RO: "Ji-Paraná 10.88 61.95|Ariquemes 9.91 63.04|Vilhena 12.74 60.15|Cacoal 11.44 61.45|Rolim de Moura 11.73 61.78|Jaru 10.44 62.47|Guajará-Mirim 10.78 65.34|Ouro Preto do Oeste 10.72 62.25|Pimenta Bueno 11.67 61.19",
  AC: "Cruzeiro do Sul 7.63 72.67|Sena Madureira 9.07 68.66|Tarauacá 8.16 70.77|Feijó 8.16 70.35|Brasileia 11.01 68.75",
  TO: "Araguaína 7.19 48.2|Gurupi 11.73 49.07|Porto Nacional 10.71 48.42|Paraíso do Tocantins 10.18 48.88|Colinas do Tocantins 8.06 48.48|Araguatins 5.65 48.12|Dianópolis 11.63 46.82",
  MT: "Várzea Grande 15.65 56.13|Rondonópolis 16.47 54.64|Sinop 11.86 55.51|Tangará da Serra 14.62 57.49|Cáceres 16.07 57.68|Sorriso 12.55 55.72|Lucas do Rio Verde 13.05 55.91|Primavera do Leste 15.56 54.3|Barra do Garças 15.89 52.26|Alta Floresta 9.88 56.09|Juína 11.38 58.74|Pontes e Lacerda 15.23 59.34|Campo Verde 15.55 55.17",
  MS: "Dourados 22.22 54.81|Três Lagoas 20.75 51.68|Corumbá 19.01 57.65|Ponta Porã 22.54 55.73|Naviraí 23.06 54.19|Nova Andradina 22.23 53.34|Aquidauana 20.47 55.79|Sidrolândia 20.93 54.96|Paranaíba 19.68 51.19|Maracaju 21.61 55.17|Coxim 18.51 54.76|Bonito 21.13 56.48",
  GO: "Aparecida de Goiânia 16.82 49.25|Anápolis 16.33 48.95|Rio Verde 17.8 50.93|Luziânia 16.25 47.95|Águas Lindas de Goiás 15.76 48.28|Valparaíso de Goiás 16.07 47.98|Trindade 16.65 49.49|Formosa 15.54 47.34|Novo Gama 16.06 48.04|Itumbiara 18.42 49.22|Senador Canedo 16.71 49.09|Catalão 18.17 47.94|Jataí 17.88 51.72|Planaltina 15.45 47.61|Caldas Novas 17.74 48.62|Goianésia 15.31 49.12|Mineiros 17.57 52.55|Cristalina 16.77 47.61|Inhumas 16.36 49.5|Porangatu 13.44 49.15|Uruaçu 14.52 49.14|Goiás 15.93 50.14|Iporá 16.44 51.12",
  DF: "Taguatinga 15.83 48.06|Ceilândia 15.82 48.11|Gama 16.02 48.06|Planaltina 15.62 47.65|Sobradinho 15.65 47.79"
};
export const CIDADES = [...CAPITAIS, ...Object.entries(LISTA).flatMap(([uf, t]) => t.split('|').map(c => {
  const [, nome, lat, lon] = /^(.+) (-?[\d.]+) ([\d.]+)$/.exec(c);
  return {name: `${nome} (${uf})`, lat: -lat, lon: -lon};
}))];

const simples = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const CHAVES = CIDADES.map(c => simples(c.name));
// Primeiro as que começam com o que ela digitou (capitais na frente), depois as que têm a palavra no meio.
export function buscarCidade(texto, quantas = 6) {
  const t = simples(texto || '');
  if (!t) return [];
  const comeco = [], meio = [];
  CHAVES.forEach((c, i) => c.startsWith(t) ? comeco.push(CIDADES[i]) : c.includes(' ' + t) && meio.push(CIDADES[i]));
  return [...comeco, ...meio].slice(0, quantas);
}
const SAO_PAULO = 24;
// A cidade de nascimento em qualquer tela: a escolhida ou, para quem já usava o site, a capital.
export const cidadeDe = s => s.local || CAPITAIS[s.cidade ?? SAO_PAULO] || CAPITAIS[SAO_PAULO];
// O que guardar: a cidade certa e a capital mais próxima, que as telas antigas ainda leem.
export function escolhaDe(c) {
  const capital = CAPITAIS.findIndex(x => x.name === c.name);
  if (capital >= 0) return {cidade: capital, local: null};
  const longe = x => (x.lat - c.lat) ** 2 + (x.lon - c.lon) ** 2;
  return {cidade: CAPITAIS.reduce((m, x, i) => longe(x) < longe(CAPITAIS[m]) ? i : m, 0), local: {name: c.name, lat: c.lat, lon: c.lon}};
}

// Campo de busca: digita, toca na cidade. "valor()" devolve a escolhida ou null.
export function campoCidade(s, atributos = {}) {
  let escolhida = s.local || (s.cidade != null ? CAPITAIS[s.cidade] : null), marcada = -1, achadas = [];
  const lista = h('ul', {class: 'cidades-achadas', role: 'listbox', id: 'cidades-achadas', hidden: true});
  const campo = h('input', {type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Buscar cidade...', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'cidades-achadas', 'aria-autocomplete': 'list', 'aria-label': 'Cidade onde nasceu', enterkeyhint: 'done', ...atributos});
  campo.value = escolhida?.name || '';
  const fechar = () => { lista.hidden = true; marcada = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); };
  const conferir = () => campo.setCustomValidity(campo.value.trim() && !escolhida ? 'Toque em uma cidade da lista. Se a sua não aparecer, escolha uma perto.' : '');
  const escolher = c => { escolhida = c; campo.value = c.name; conferir(); fechar(); };
  const pintar = () => {
    [...lista.children].forEach((el, i) => el.setAttribute('aria-selected', String(i === marcada)));
    marcada >= 0 ? campo.setAttribute('aria-activedescendant', 'cidade-' + marcada) : campo.removeAttribute('aria-activedescendant');
  };
  campo.addEventListener('focus', () => { if (escolhida) campo.select(); });
  campo.addEventListener('input', () => {
    escolhida = null; marcada = -1; achadas = buscarCidade(campo.value);
    // pointerdown vem antes de o campo perder o foco; assim o toque não some com a lista.
    lista.replaceChildren(...(achadas.length ? achadas.map((c, i) => h('li', {role: 'option', id: 'cidade-' + i, 'aria-selected': 'false', onpointerdown: e => e.preventDefault(), onclick: () => escolher(c)}, c.name))
      : [h('li', {class: 'nada'}, 'Não está na lista. Escolha uma cidade perto: a diferença é mínima.')]));
    lista.hidden = !campo.value.trim(); campo.setAttribute('aria-expanded', String(!lista.hidden));
    campo.setCustomValidity(''); // o aviso do navegador cobriria a lista; a conferência fica para quando ela sai do campo
  });
  campo.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !achadas.length) conferir();
    if (lista.hidden || !achadas.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcada = (marcada + (e.key === 'ArrowDown' ? 1 : -1) + achadas.length) % achadas.length; pintar(); }
    else if (e.key === 'Enter') { e.preventDefault(); escolher(achadas[Math.max(marcada, 0)]); }
    else if (e.key === 'Escape') fechar();
  });
  // Saiu do campo com o nome escrito por inteiro ou com uma opção só: vale.
  campo.addEventListener('blur', () => {
    if (!escolhida && campo.value.trim()) { const t = simples(campo.value), certa = achadas.find((c, i) => simples(c.name.replace(/ \(..\)$/, '')) === t) || (achadas.length === 1 ? achadas[0] : null); if (certa) escolher(certa); }
    conferir(); fechar();
  });
  return {campo, lista, valor: () => escolhida};
}
