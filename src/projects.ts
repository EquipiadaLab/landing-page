export interface Projeto {
  id: string
  titulo: string
  categoria: string
  resumo: string
  status?: 'Em desenvolvimento' | 'Em breve' | 'Lançado' | 'Disponível' | 'Protótipo'
  capa?: string
  plataformas?: string[]
  bastidores?: string
  repositorios?: { rotulo: string; url: string }[]
  link?: string
  botao?: string
  equipe?: number[]
}

// Duplique o bloco abaixo para cada trabalho. A ordem aqui é a ordem no site.
// Os quatro primeiros campos são obrigatórios. Remova os demais se não se aplicarem.
// Use um id único, sem espaços ou acentos. O endereço será #projeto-nome-do-projeto.
// Os ids memory, beat e orbit estão reservados para os antigos links de segredos.
export const projetos: Projeto[] = [
  // As três capas em public/projetos são provisórias. Troque os caminhos por imagens 16:9.
  {
    id: 'pent-ia',
    titulo: 'Pent.IA',
    categoria: 'Segurança web',
    resumo: 'Uma avaliação de segurança em forma de partida de xadrez. A IA sugere o próximo lance e você decide se autoriza o teste.',
    capa: './projetos/pent-ia.svg',
    bastidores: 'Criamos o Pent.IA em 24 horas no hackathon da BBTS. Como no xadrez, dá para rever a partida lance a lance. Cada etapa reúne as evidências do teste e sugestões de correção.',
    repositorios: [
      { rotulo: 'Ver no GitHub', url: 'https://github.com/EquipiadaLab/Pent.IA' },
    ],
  },
  {
    id: 'game-logg',
    titulo: 'Game LoGG',
    categoria: 'Aplicativo mobile',
    resumo: 'Uma biblioteca pessoal de jogos. Organize o que está jogando, avalie cada título e acompanhe seu progresso até a platina.',
    capa: './projetos/game-logg.svg',
    bastidores: 'O app em React Native e a API em Node.js guardam o histórico de cada jogo. Além de registrar quando começou ou zerou um título, você pode avaliar gráficos, jogabilidade, história e som separadamente.',
    repositorios: [
      { rotulo: 'App', url: 'https://github.com/rober122pst/game-logg-app' },
      { rotulo: 'API', url: 'https://github.com/rober122pst/game-logg-api' },
    ],
  },
  {
    id: 'hermes',
    titulo: 'H.E.R.M.E.S.',
    categoria: 'Jogo de sobrevivência espacial',
    resumo: 'Pilote a nave de Lara em busca de sondas desaparecidas. Atravesse três setores e enfrente ondas de inimigos até chegar ao núcleo.',
    capa: './projetos/hermes.svg',
    bastidores: 'H.E.R.M.E.S. é um survival like com fases curtas. Monte a build mais forte para enfrentar o dragão da H.E.R.M.E.S. e salvar a nave de Lara. Cada fase tem um desafio diferente, e você precisa escolher entre fugir ou arriscar uma manobra para coletar gemas.',
    repositorios: [
      { rotulo: 'Ver no GitHub', url: 'https://github.com/rober122pst/hermes' },
    ],
  },
  /*
  {
    id: 'nome-do-projeto',
    titulo: 'Nome do projeto',
    categoria: 'Jogo de aventura',
    resumo: 'Em uma ou duas frases, explique o que a pessoa faz durante a experiência.',
    status: 'Em desenvolvimento',
    capa: './projetos/nome-do-projeto.webp', // Arquivo em public/projetos, formato 16:9.
    plataformas: ['PC', 'Web'],
    bastidores: 'Conte uma decisão de criação e como ela mudou a experiência.',
    link: 'https://example.com/',
    botao: 'Ver trailer',
    equipe: [0, 2], // Posições em team de src/content.ts, a partir de zero.
  },
  */
]
