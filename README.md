# Equipiada Interactive

Landing page em React e TypeScript com Vite, Framer Motion, Three.js e Web Audio. As fontes, os vetores e o código dos jogos acompanham o projeto.

## Rodar localmente

Use Node.js 22.13 ou mais recente da série 22 e npm. Na pasta do projeto, execute `npm ci` e depois `npm run dev`. Abra o endereço que o Vite exibir.

| Comando | Resultado |
| --- | --- |
| `npm test` | Testa o portfólio, o mascote, os circuitos, a física dos jogos, os capítulos e a persistência das conquistas |
| `npm run build` | Verifica os tipos e gera o site estático em `dist/` |
| `npm run preview` | Serve o último build para revisão local |

Para publicar, envie o conteúdo de `dist/` a uma hospedagem estática. O site não depende de um servidor de aplicação.

## Linha do tempo

[linha-do-tempo.html](linha-do-tempo.html) é a segunda página do site. As duas páginas saem juntas no build. Na página principal, siga **Nossa história** e depois **Ver linha do tempo**. Na TV, mude de canal com o seletor, as setas do teclado ou deslizando sobre a tela. Use **Ler o capítulo** para ir ao período escolhido.

Durante a rolagem, o título e a TV se juntam ao índice em um cabeçalho compacto. Os marcadores levam a cada período. Clique na TV em miniatura para rebobinar até o início. A barra horizontal indica o progresso na página e o traço vertical conecta os momentos de cada fita.

Edite [chapters.ts](src/chronicle/chapters.ts). Os anos escolares são aproximados e os episódios, diálogos e legendas foram preenchidos com histórias provisórias. Revise também as introduções das fitas antes de publicar. Preserve os identificadores `escola`, `caminhos`, `hackathon` e `estudio` para manter os links diretos e as conquistas.

- Use títulos curtos em `heading` e `accent` para as duas linhas do cabeçalho. O campo `intro` descreve a fita para leitores de tela. Para incluir uma nova data na mesma fita, duplique um item de `moments` e edite `date`, `title`, `story` e `photos`. Cada item de `story` vira um parágrafo.
- Cada momento tem três molduras. A primeira é maior. Coloque os arquivos em [public/historia](public/historia) e preencha a entrada correspondente em `photos`. Use `caption` para a legenda e `alt` para descrever a imagem.

```ts
{ src: './historia/escola.webp', caption: 'Depois da aula', alt: 'A turma com as mochilas na saída da escola' }
```

Com `src` vazio ou arquivo indisponível, a moldura mostra a [ilustração em pixel art](src/chronicle/Scenes.tsx) de `illustration` ou o ícone de câmera. A miniatura preenche a moldura e a ampliação mostra a foto inteira. O álbum reúne todas as fotos da fita, na ordem de leitura. Use as setas ou deslize para avançar e pressione Esc para fechar.

## Conquistas

O troféu no cabeçalho das duas páginas e no rodapé da página principal abre a coleção. Cada pista leva à área onde é possível encontrar a surpresa. O [catálogo](src/achievements/catalog.ts) define os títulos, as pistas e os identificadores. Para incluir uma conquista, use a próxima potência de dois acima do maior identificador. Preserve os existentes e mantenha os valores 32 e 64 reservados para evitar que visitas antigas desbloqueiem desafios novos.

O agente do projeto está em [conquistas.toml](.codex/agents/conquistas.toml). Para usá-lo em outra tarefa, peça ao Codex “Use o agente conquistas para criar um easter egg de ficção científica no comparador do mascote e testar o desbloqueio”.

## Como cadastrar um projeto

Edite a lista `projetos` em [src/projects.ts](src/projects.ts). O portfólio reúne Pent.IA, Game LoGG e H.E.R.M.E.S. As experiências escondidas na página ficam ligadas às pistas das conquistas.

As três capas em SVG têm camadas animadas ao passar o mouse ou focar os controles do projeto. Se editar os vetores, mantenha os identificadores das camadas usados em [Portfolio.tsx](src/Portfolio.tsx). Para trocar uma capa por uma imagem estática, salve o arquivo 16∶9 com outro nome em [public/projetos](public/projetos) e atualize o campo `capa`. Por exemplo, ao adicionar `hermes.webp`, mude o caminho para `./projetos/hermes.webp`. Mantenha o `id` do projeto para preservar os links compartilhados.

Para ver o resultado antes de cadastrar, rode `npm run dev` e abra `/confere-portfolio.html` no endereço local do Vite. Para testar quatro trabalhos, abra `/confere-portfolio.html?varios`. Os exemplos existem só nessa prévia. O arquivo fica fora da versão publicada.

1. Dentro dos colchetes de `projetos`, tire o `/*` e o `*/` do modelo. Para cadastrar outro trabalho, copie o trecho de `{` até `},` e cole na linha seguinte. A ordem da lista define a ordem na página.
2. Preencha os quatro campos obrigatórios abaixo. Apague as linhas opcionais que ainda estiverem sem conteúdo, inclusive o link de exemplo.
3. Salve com `npm run dev` aberto e confira a seção Projetos. Para atualizar o site publicado, gere e envie o novo `dist/`.

| Campo obrigatório | Como preencher |
| --- | --- |
| `id` | Identificador único em letras minúsculas, números e hífens. O endereço fica `#projeto-nome-do-projeto`. Reserve `memory`, `beat` e `orbit` para os links antigos dos segredos. |
| `titulo` | Nome do trabalho como deve aparecer no portfólio. |
| `categoria` | Tipo de experiência, como jogo de plataforma ou instalação interativa. |
| `resumo` | Uma ou duas frases sobre o que o público faz, onde e com qual objetivo. |

Um cadastro mínimo tem este formato.

```ts
{
  id: 'nome-do-projeto',
  titulo: 'Nome do projeto',
  categoria: 'Instalação interativa',
  resumo: 'O público usa o movimento das mãos para compor uma paisagem sonora coletiva.',
},
```

### Campos opcionais

- **Capa** — Coloque uma imagem horizontal 16∶9 em [public/projetos](public/projetos), por exemplo `capa.webp`. Use `capa: './projetos/capa.webp'`. Sem imagem, o site desenha um cartucho com as iniciais do título.
- **Andamento** — `status` aceita `Em desenvolvimento`, `Protótipo`, `Em breve`, `Disponível` ou `Lançado`. Em `plataformas`, use uma lista como `['PC', 'Web']`.
- **Destino** — `link` recebe a URL completa da loja, página, vídeo ou demonstração. Use `botao` para personalizar o texto, como `Jogar no itch.io`. Sem link, o botão fica oculto.
- **Código** — `repositorios` aceita uma lista de objetos com `rotulo` e `url`. O Game LoGG usa dois botões na mesma ficha, um para o app e outro para a API.
- **Bastidores** — Em `bastidores`, conte uma decisão de criação e seu efeito no projeto.
- **Créditos** — Use `equipe: [0, 2]` para o primeiro e o terceiro integrantes de `team` em [src/content.ts](src/content.ts). A numeração começa em zero. O projeto passa a apontar para esses perfis, e cada perfil lista automaticamente os trabalhos creditados no lugar da contribuição de exemplo.

## Redes e vitrines

Em `redesEVitrines`, no arquivo [src/content.ts](src/content.ts), substitua o `#` de Instagram, LinkedIn, itch.io e Steam pela URL completa do perfil ou da loja. O relógio indica que o cartão está visível e aguarda o endereço. Ao preencher a URL, o relógio vira uma seta e o link abre em outra aba. Uma `url` vazia oculta o cartão. Preserve `#projetos` para o atalho interno do portfólio.

## Personalização

Edite [src/content.ts](src/content.ts) para personalizar a apresentação da equipe. A primeira ficha é a do Rober. Os perfis de Player 02 a Player 10 são exemplos editáveis.

| Seção | Conteúdo editável |
| --- | --- |
| O estúdio | `chapters` reúne as três áreas de criação |
| Processo | `processSteps` relaciona cada etapa a um projeto e ao respectivo objeto |
| História | `historyChapters` conta sobre a escola, a escolha da profissão e o hackathon de 2026 |
| Equipe | `team` guarda as sete fichas da Equipiada Interactive e as três da Equipiada Family |
| Guia e contato | `contactIdeas` guarda os assuntos e roteiros. `email` define o destinatário |

As três etapas do processo e os três capítulos da história têm cenas correspondentes. Ao mudar a quantidade de etapas, ajuste também os modelos e a seleção de cenas em [src/Story.tsx](src/Story.tsx) e [src/art](src/art).

Coloque as fotos em [public/equipe](public/equipe). Uma imagem quadrada com o rosto centralizado funciona bem. Use este formato para cada ficha.

```ts
{
  group: 'interactive',
  name: 'Nome da pessoa',
  role: 'Área de atuação',
  photo: './equipe/nome.webp',
  socials: { github: '#', linkedin: '#', instagram: '#' },
  bio: 'Uma breve apresentação em primeira pessoa.',
  skills: ['Especialidade 1', 'Especialidade 2'],
  contribution: 'Uma prática que faz parte do meu trabalho no estúdio.',
  link: 'https://example.com/'
}
```

Deixe `photo` vazio para usar o avatar vetorial. O campo `link` é opcional. Se usado, o link do portfólio aparece abaixo da contribuição.

Em `team`, edite `socials` na ficha de cada integrante. Substitua cada `#` pela URL completa do perfil para ativar o link em uma nova aba. O `#` mostra a rede com um relógio e `''` oculta a rede só para essa pessoa.

Para mudar uma pessoa de grupo, edite `group` sem reordenar a lista. Assim os links de `#equipe-1` a `#equipe-10` e os créditos dos projetos continuam apontando para as mesmas pessoas. O seletor calcula os totais automaticamente.

Use `interactive` para quem faz parte da startup. O texto opcional de `contribution` aparece em “Como trabalho” até que a pessoa tenha créditos no portfólio. Use `family` para os amigos do grupo que estão fora do estúdio. Nessas fichas, `role` e `skills` apresentam os interesses da pessoa.

As cores e a tipografia ficam em [src/style.css](src/style.css). As duas versões originais da logo estão em [logos](logos).

## Mascote e animações

Para pedir um ajuste, use o [subagente mascote](.codex/agents/mascote.toml). Por exemplo, “Use o agente mascote para ajustar a saudação da abertura e conferir as luvas no celular e na T-pose”.

O [modelo 3D](src/art/mascot3d.ts) compartilha as [articulações](src/art/mascotRig.ts) e as [luvas](src/art/hands3d.ts) entre o hero e Bastidores. O centro do punho é o pivô de cada luva. Os dedos se abrem na T-pose e se curvam para formar o punho fechado e o gesto de rock. O [acabamento PSX](src/art/psx.ts) também se aplica ao quadro estático da abertura.

Na [abertura](src/art/useHeroMascot.ts), mova o cursor para guiar o olhar e passe sobre o mascote ou use Tab para ver a saudação. Ao rolar, ele olha para baixo e sai de cena junto com a faixa.

As sete [cenas locais](src/art/scenePoses.ts) ficam junto aos elementos da seção. O mascote joga no estúdio, espia os projetos, toca bateria no processo, comemora na história, fotografa a equipe, acena no guia e cobre os olhos no selo. Cada aparição tem seu próprio enquadramento. Todas compartilham [um renderizador WebGL](src/art/localStage.ts) e só são desenhadas quando estão visíveis. Com movimento reduzido, a pose muda quando a pessoa interage.

## Modo Rockstar

Na página inicial, clique cinco vezes seguidas na marca ou digite ↑ ↑ ↓ ↓ ← → ← → B A. O botão **Rockstar ×** volta ao visual original. O tema acompanha a navegação entre o site e a linha do tempo na mesma aba, pela chave `equipiada-rockstar` de `sessionStorage`.

Na troca de tema, o [palco](src/rockstar/StageChange.tsx) sincroniza a iluminação e os acordes com a [animação 3D](src/rockstar/solo.ts). Toque na tela ou pressione Esc para pular a cena. Com movimento reduzido, a troca é imediata. Recarregar a página conserva o visual sem repetir o solo.

Cada página começa em silêncio. Para ouvir os acordes da transição, ative o som antes de trocar o tema. **Tocar riff** liga também a música. **Pausar riff** mantém os efeitos, e desligar o som interrompe tudo. Durante um jogo ou com a aba oculta, o riff pausa e recomeça no retorno.

O [arranjo de oito compassos](src/rockstar/band.ts) roda a 120 BPM. O site carrega as [gravações locais e seus créditos](public/rockstar/CREDITOS.md) quando o áudio do modo Rockstar é ativado. Se um arquivo falhar, o navegador sintetiza o instrumento. Para pesquisar novas gravações, use o [agente som_rockstar](.codex/agents/som_rockstar.toml).

## Interações

- Em O estúdio, escolha uma área ou clique no console 3D para avançar.
- Em Processo, escolha entre conceito, protótipo e refinamento. Cada etapa tem um objeto 3D e um link para os bastidores do projeto correspondente.
- Em História, role a página ou escolha um título para mudar o canal do monitor. Todos os textos ficam disponíveis durante a interação.
- Gire os modelos interativos com o mouse, por toque ou pelas setas do teclado. A tecla Home restaura a posição. Sem WebGL, a abertura exibe um [quadro estático do modelo](src/art/poster.ts) e as outras cenas usam ilustrações em SVG.
- Em Projetos, o mascote espreita por cima de uma capa e acompanha a seleção com o olhar. Em Equipe, ele fotografa cada troca de perfil. Na carta, o mascote do selo cobre os olhos quando o campo de mensagem recebe foco.
- Em Bastidores, mova a divisória para comparar o esboço e a arte final do mascote. Selecione **3D PSX** para ver o personagem de todos os ângulos e **T-pose** para alternar entre o salto e a pose de referência.
- Na equipe, selecione Interactive ou Family. Use os pontos, as setas ou arraste o retrato para percorrer o grupo. Com um ponto em foco, use as setas, Home ou End. Ao trocar de grupo, o site lembra o último perfil visto em cada um durante a visita.
- No Guia de contato, escolha um roteiro para preencher o rascunho. Se a mensagem já foi personalizada, o guia preserva o texto. O contato abre o aplicativo de e-mail pelo protocolo `mailto:`. O visitante revisa e envia por lá. O site não grava a mensagem.
- A tecla Esc fecha uma experiência. A página respeita a preferência do sistema por movimento reduzido.

<details>
<summary>Guia das conquistas e dos segredos para a equipe</summary>

1. **Fuga do prazo** — Clique no mascote da abertura para iniciar o jogo.
2. **Sem coração** — Clique nos três corações até perder todas as vidas.
3. **Óculos escuros** — Clique cinco vezes seguidas na logo da página inicial para alternar o modo rockstar. A sequência ↑ ↑ ↓ ↓ ← → ← → B A também funciona.
4. **Corrida contra o tempo** — Desvie dos calendários por 30 segundos em Fuga do prazo. Toque na pista ou use espaço ou seta para cima. Repita no ar para dar um salto duplo. A tecla P pausa e retoma.
5. **Lembrança total** — Na seção Equipe, clique no código de barras de qualquer foto ou use Tab e Enter. Encontre os seis pares em [Memória RAM](src/games/Memory.tsx) para montar um mosaico.
6. **Assistência técnica** — Em O estúdio, toque no raio à esquerda do portátil para abrir [Curto-circuito](src/games/Circuit.tsx). Gire as peças das três placas até alimentar todos os pontos. Use o mouse, o toque ou as setas e Enter. Reiniciar recupera a disposição inicial da placa atual.
7. **Aviso de recebimento** — Em Contato, toque no selo no canto superior direito da carta para abrir [Correio aéreo](src/games/Airmail.tsx). Solte as cartas pelo botão, pelo cenário ou pela barra de espaço. Acerte as três caixas em movimento ou paradas. Um erro permite repetir a rota. O recorde é o menor número de envios.
8. **Elenco completo** — Veja os dez perfis da Interactive e da Family na mesma visita para revelar a foto coletiva. O botão Foto da turma permite revê-la.
9. **Versão do diretor** — Visite os quatro capítulos da linha do tempo.
10. **Seja gentil, rebobine** — Use Rebobinar para descobrir o que ficou gravado antes da primeira fita.

O botão vermelho da TV também esconde uma referência aos protetores de tela de DVD.

O navegador guarda as conquistas em `equipiada-secrets`, os capítulos visitados em `equipiada-chapters` e os recordes de Fuga do prazo e Correio aéreo em `equipiada-record` e `equipiada-airmail-best`. Os jogos continuam disponíveis se o navegador impedir o armazenamento.

</details>
