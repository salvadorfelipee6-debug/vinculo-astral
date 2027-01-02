// As 12 etapas da jornada semanal. A ordem aqui é a ordem em que ela anda; o painel lê a mesma lista.
export const STAGES = [
  {id: 's1-1', week: 1, title: 'Como você se apega', cta: 'Como você se apega', why: 'Oito toques. No final, o seu padrão quando o vínculo aperta.', minutes: 3, tool: '#/quiz', bridge: 'Isso é o seu comportamento. Agora, o que o seu nascimento acrescenta?'},
  {id: 's1-2', week: 1, title: 'O seu céu', cta: 'Ver o meu céu', why: 'Data, hora e cidade. Sol, Lua, Vênus, Marte e ascendente.', minutes: 3, tool: '#/mapa', bridge: 'Esse é o seu lado. E quando ele encontra o da outra pessoa?'},
  {id: 's1-3', week: 1, title: 'Vocês dois', cta: 'Olhar vocês dois', why: 'O que aproxima, onde atrita e como chegar.', minutes: 2, tool: '#/sinastria', bridge: 'Na próxima semana: o que fazer quando há silêncio ou distância.'},
  {id: 's2-1', week: 2, title: 'Quando há distância', cta: 'Entender a distância', why: 'Como o signo da outra pessoa costuma reagir, e o que não escrever.', minutes: 3, tool: '#/termino', bridge: 'Antes de falar com alguém, vale saber o que você aceita.'},
  {id: 's2-3', week: 2, title: 'O seu combinado', cta: 'Definir o meu combinado', why: 'Três perguntas sobre tempo, conversa e limites.', minutes: 4, tool: '#/acordo', bridge: 'Com os limites no papel, como você está hoje?'},
  {id: 's2-2', week: 2, title: 'Diário, o primeiro dia', cta: 'Escrever o dia de hoje', why: 'Um registro curto, que só você lê. Depois, um por dia, até 21.', minutes: 3, tool: '#/diario', bridge: 'Na próxima semana: tarô, sonhos e a lua de vocês.'},
  {id: 's3-1', week: 3, title: 'Três cartas', cta: 'Tirar três cartas', why: 'Passado, presente e conselho.', minutes: 2, tool: '#/taro', bridge: 'As cartas falam do que você pensa acordada. E o que apareceu no seu sonho?'},
  {id: 's3-2', week: 3, title: 'O seu sonho', cta: 'Olhar um sonho', why: 'Uma palavra do sonho já basta.', minutes: 2, tool: '#/sonhos', bridge: 'Falta olhar a lua em que você nasceu.'},
  {id: 's3-3', week: 3, title: 'A sua lua', cta: 'Ver a minha lua', why: 'Lua de nascimento, caminho de vida e horóscopo chinês.', minutes: 2, tool: '#/lua', bridge: 'Na próxima semana: o seu 2027.'},
  {id: 's4-1', week: 4, title: 'O seu 2027', cta: 'Ver o meu 2027', why: 'O tema do ano para o seu signo, mês a mês.', minutes: 3, tool: '#/almanaque', bridge: 'Escolha uma data desse ano para começar de propósito.'},
  {id: 's4-2', week: 4, title: 'Uma intenção', cta: 'Marcar uma intenção', why: 'Uma data, uma frase e a lua daquele dia.', minutes: 2, tool: '#/almanaque', bridge: 'Ficou alguma pergunta? Agora é a hora.'},
  {id: 's4-3', week: 4, title: 'A sua pergunta', cta: 'Perguntar ao consultor', why: 'Uma conversa com o que você já contou.', minutes: 2, tool: '#/consultor', bridge: 'Você completou a jornada.'}
];
export const weeksOf = access => access.plan === 'entrada' ? 3 : 4;
export const nextStage = (access, done) => STAGES.find(s => s.week <= Math.min(access.level, weeksOf(access)) && !done.has(s.id));
export const unlockDate = access => access.nextUnlock ? new Intl.DateTimeFormat('pt-BR', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo'}).format(access.nextUnlock * 1000) : null;
