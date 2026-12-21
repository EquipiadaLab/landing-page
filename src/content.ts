export const email = 'equipiada00@gmail.com'

// Troque '#' pelo endereço do perfil para ativar o link. Uma url vazia oculta o canal.
export const redesEVitrines = [
  { nome: 'GitHub', descricao: '@EquipiadaLab', url: 'https://github.com/EquipiadaLab' },
  { nome: 'Instagram', descricao: 'Bastidores do estúdio', url: '#' },
  { nome: 'LinkedIn', descricao: 'Novidades da equipe', url: '#' },
  { nome: 'YouTube', descricao: 'Vídeos da Equipiada', url: '' },
  { nome: 'itch.io', descricao: 'Jogos independentes', url: '#' },
  { nome: 'Steam', descricao: 'Página do estúdio', url: '#' },
  { nome: 'Portfólio', descricao: 'Projetos do estúdio', url: '#projetos' },
]

export const contactIdeas = [
  {
    label: 'Projeto', subject: 'Novo projeto', prompt: 'O que você quer criar e para quem? Já tem um prazo em mente?',
    title: 'Apresentar uma ideia',
    text: 'Conte o que você quer que as pessoas façam, onde a experiência vai acontecer e quem vai participar. Se houver uma data importante, inclua na mensagem.',
    draft: 'Quero criar [ideia] para [público]. A experiência vai acontecer em [lugar ou plataforma]. O prazo que tenho em mente é [data].',
  },
  {
    label: 'Parceria', subject: 'Proposta de parceria', prompt: 'Apresente sua equipe e conte como imagina a colaboração.',
    title: 'Propor uma parceria',
    text: 'Apresente sua equipe, mostre algo que vocês já fizeram e explique qual parte do projeto gostariam de construir com a Equipiada.',
    draft: 'Faço parte de [equipe]. Trabalhamos com [área] e nosso portfólio está em [link]. Gostaríamos de colaborar com a Equipiada em [proposta].',
  },
  {
    label: 'Outro', subject: 'Contato pelo site', prompt: 'Sobre o que você gostaria de conversar?',
    title: 'Relatar um problema',
    text: 'Indique qual experiência você abriu, o dispositivo usado e o que aconteceu. Uma sequência curta de passos ajuda a gente a reproduzir o problema.',
    draft: 'Testei [experiência] em [dispositivo e navegador]. Quando fiz [passos], aconteceu [resultado]. Eu esperava [comportamento esperado].',
  },
]

export const chapters = [
  {
    title: 'Jogos',
    text: 'Desenvolvemos jogos com o objetivo de divertir e desafiar. Cada projeto é uma oportunidade de explorar mecânicas, narrativas incríveis e estilos visuais diferentes.',
  },
  {
    title: 'Experiências interativas',
    text: 'Também criamos para a web. Uma página pode ser um instrumento, uma história que muda de rumo ou uma ilustração que responde ao toque.',
  },
  {
    title: 'Softwares',
    text: 'Criamos ferramentas para deixar a vida mais fácil. Nossos softwares ajudam a organizar, testar e compartilhar ideias.',
  },
]

export const historyChapters = [
  {
    title: 'O segundo ano',
    text: 'A gente se conheceu no segundo ano do ensino médio. Foi ali que começou uma amizade que já dura cerca de quatro anos.',
  },
  {
    title: 'Caminhos que se cruzam',
    text: 'Depois da escola, alguns de nós foram para a faculdade juntos. Outros passaram a trabalhar lado a lado. Ninguém ficou sozinho. E acabamos escolhendo a mesma profissão.',
  },
  {
    title: 'A vitória no hackathon',
    text: 'Em 2026, vencemos um hackathon. A vitória nos deu o impulso para fundar a Equipiada Interactive. Hoje, sete de nós fazem parte do estúdio.',
  },
]

export const processSteps = [
  {
    name: 'Conceito',
    model: 'Cartucho da Equipiada',
    title: 'Quem decide o próximo passo?',
    text: 'Aqui, sempre tentamos descobrir o que a pessoa vai fazer. A ideia é criar uma experiência que seja divertida e desafiadora, mas que também faça sentido para quem está experimentando.',
  },
  {
    name: 'Protótipo',
    model: 'Controle da Equipiada',
    title: 'O que vale a pena testar primeiro?',
    text: 'Focamos em testar a mecânica principal. Se ela não diverte, nada mais importa. Por isso, prototipamos rápido e ajustamos até acertar o ritmo da experiência.',
  },
  {
    name: 'Refinamento',
    model: 'Fita cassete da Equipiada',
    title: 'Quando um jogo termina?',
    text: 'O refinamento é a fase em que tudo se encaixa. Ajustamos o ritmo, a dificuldade e os detalhes visuais e sonoros. O objetivo é que a experiência seja divertida e inspiradora do começo ao fim.',
  },
]

export const teamGroups = {
  interactive: { name: 'Equipiada Interactive', description: 'pessoas no estúdio' },
  family: { name: 'Equipiada Family', description: 'amigos fora do estúdio' },
}

export type TeamGroup = keyof typeof teamGroups
interface Member {
  group: TeamGroup
  name: string
  role: string
  photo: string
  socials: { github: string; linkedin: string; instagram: string }
  bio: string
  skills: string[]
  contribution?: string
  link?: string
}

// Perfis de exemplo. Substitua os textos e indique a foto em ./equipe/nome.webp.
// Use 'interactive' para a startup ou 'family' para os amigos. Mantenha a ordem para preservar os links.
// Deixe photo vazio para usar o retrato vetorial. link aceita uma URL de portfólio.
// Em socials, troque '#' pela URL completa de cada perfil ou use '' para ocultar a rede.
export const team: Member[] = [
  {
    group: 'interactive',
    name: 'Rober122',
    role: 'Game design',
    photo: './equipe/rober.webp',
    socials: { github: 'https://github.com/rober122pst', linkedin: 'https://www.linkedin.com/in/rober122/', instagram: 'https://www.instagram.com/jrober122/' },
    bio: 'Sou o faz tudo do estúdio. Gosto de pensar em como cada detalhe da experiência vai afetar quem joga. Cada decisão de design é uma oportunidade de criar algo divertido e memorável.',
    skills: ['Desenvolvedor', 'Full-stack', 'Ilustrador', 'Designer'],
    contribution: 'Crio protótipos, desenho personagens e defino a identidade visual. Também escrevo o código que faz a experiência funcionar, do movimento de um botão ao comportamento de um inimigo.',
  },
  {
    group: 'interactive',
    name: 'Dandanp3',
    role: 'Programação',
    photo: './equipe/daniel.webp',
    socials: { github: 'https://github.com/Dandanp3', linkedin: 'https://www.linkedin.com/in/daniel-peixoto-953223310/', instagram: 'https://www.instagram.com/dandanp3/' },
    bio: 'Escrevo o código por trás das interações. Gosto de transformar uma ideia desenhada no caderno em algo que responde bem ao mouse, ao toque e ao teclado.',
    skills: ['Desenvolvimento web', 'SVG', 'Animação'],
    contribution: 'Monto protótipos que a equipe consegue testar e ajustar, do tempo de resposta de um botão ao movimento de um personagem.',
  },
  {
    group: 'interactive',
    name: 'DneyDev',
    role: 'Arte e animação',
    photo: './equipe/sidney.webp',
    socials: { github: 'https://github.com/DneyDev', linkedin: 'https://www.linkedin.com/in/sidneyrodrigues010/', instagram: 'https://www.instagram.com/dney_010_/' },
    bio: 'Desenho personagens e penso em como eles se movem. Antes de escolher as cores, testo a silhueta. Se a pose funciona toda em preto, já tenho por onde começar.',
    skills: ['Ilustração', 'Identidade visual', 'Motion design'],
    contribution: 'Experimento poses e expressões em esboços rápidos. Depois, ajusto o ritmo da animação para cada gesto ficar legível até em uma tela pequena.',
  },
  {
    group: 'interactive',
    name: 'JuaoZinh',
    role: 'Back-end',
    photo: './equipe/joao.webp',
    socials: { github: 'https://github.com/juaozinh1', linkedin: 'https://www.linkedin.com/in/jo%C3%A3o-vitor-henrique-campos-3a14b7310/', instagram: 'https://www.instagram.com/juao.a7x/' },
    bio: 'Cuido do que acontece nos bastidores. Gosto de pensar em como cada dado vai ser guardado e como a aplicação deve reagir quando algo não sai como o esperado.',
    skills: ['Banco de dados', 'Mobile', 'Automação'],
    contribution: 'Aprendo e evoluo construindo aplicações de ponta a ponta e resolvendo problemas de performance, escalabilidade e segurança.',
  },
  {
    group: 'interactive',
    name: 'André.FWJ',
    role: 'Cibersegurança',
    photo: './equipe/andre.webp',
    socials: { github: 'https://github.com/AndreFerreiraWanderleyJunior', linkedin: 'https://www.linkedin.com/in/andr%C3%A9-wanderley-13a530355/', instagram: 'https://www.instagram.com/andre.fwj/' },
    bio: 'Cuido da segurança das aplicações. Gosto de acompanhar o caminho de um dado desde o formulário até o banco e entender quem precisa ter acesso a ele.',
    skills: ['Segurança web', 'Privacidade', 'Revisão de código'],
    contribution: 'Reviso as permissões de cada funcionalidade com quem a desenvolveu. Depois, criamos testes para garantir que os dados de cada pessoa fiquem protegidos.',
  },
  {
    group: 'interactive',
    name: 'Danger Bibi',
    role: 'Design de interfaces',
    photo: './equipe/bia.webp',
    socials: { github: 'https://github.com/Beatrizjordao0', linkedin: 'https://www.linkedin.com/in/bia0604/', instagram: 'https://www.instagram.com/bjordan6_/' },
    bio: 'Desenho as telas e os caminhos entre elas. Presto atenção nos momentos em que alguém para, volta ou procura uma pista para saber o que fazer.',
    skills: ['UI/UX', 'Acessibilidade', 'Prototipagem'],
    contribution: 'Monto uma versão navegável da interface e observo como as pessoas usam o teclado, o mouse e a tela de toque. Essas sessões orientam a próxima rodada de ajustes.',
  },
  {
    group: 'interactive',
    name: 'Jub0ia',
    role: 'Desenvolvedora',
    photo: './equipe/julia.webp',
    socials: { github: 'https://github.com/juholnda', linkedin: 'https://www.linkedin.com/in/juliaholnda', instagram: 'https://www.instagram.com/jusantgg' },
    bio: 'Trabalho com os serviços que conectam nossos aplicativos. Gosto de pensar em como manter o progresso de uma pessoa quando ela muda de aparelho ou perde a conexão.',
    skills: ['APIs', 'Dados', 'Integrações'],
    contribution: 'Começo pela informação que a tela precisa mostrar. A partir daí, defino como guardar os dados e como a aplicação deve responder quando alguma coisa falha.',
  },
  {
    group: 'family',
    name: 'Palio',
    role: 'Arte 3D',
    photo: '',
    socials: { github: '#', linkedin: '#', instagram: '#' },
    bio: 'Na escola, eu desenhava no canto do caderno. Hoje gosto de recriar em 3D os lugares que marcaram a turma. A cantina já ficou pronta. Ainda estamos discutindo onde ficava a nossa mesa.',
    skills: ['Modelagem', 'Desenho', 'Jogos retrô'],
  },
  {
    group: 'family',
    name: 'Aslley',
    role: 'Jogos de tabuleiro',
    photo: '',
    socials: { github: '#', linkedin: '#', instagram: '#' },
    bio: 'Sou quem leva um jogo de tabuleiro quando a gente se encontra. Começamos com um baralho no intervalo da escola. Hoje a partida dura a noite inteira e quase sempre termina com alguém pedindo revanche.',
    skills: ['Estratégia', 'RPG', 'Jogos de cartas'],
  },
  {
    group: 'family',
    name: 'Fiduzinh0',
    role: 'Fotografia',
    photo: '',
    socials: { github: '#', linkedin: '#', instagram: '#' },
    bio: 'Guardo as fotos da turma desde o segundo ano. Gosto das que saem um segundo antes de todo mundo posar. É nelas que ainda dá para lembrar quem fez a piada.',
    skills: ['Fotografia', 'Cinema', 'Música'],
  },
]

export type Activity = 'memory' | 'arcade' | 'circuit' | 'airmail'
