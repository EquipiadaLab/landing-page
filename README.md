# Equipiada Interactive

Landing page em React e TypeScript com Vite, Framer Motion, Three.js e Web Audio. As fontes, os vetores e o código dos jogos acompanham o projeto.

## Rodar localmente

Use Node.js 22.13 ou mais recente da série 22 e npm. Na pasta do projeto, execute `npm ci` e depois `npm run dev`. Abra o endereço que o Vite exibir.

| Comando | Resultado |
| --- | --- |
| `npm test` | Testa o mascote, a física de Fuga do prazo, os capítulos e a persistência das conquistas |
| `npm run build` | Verifica os tipos e gera o site estático em `dist/` |
| `npm run preview` | Serve o último build para revisão local |

Para publicar, envie o conteúdo de `dist/` a uma hospedagem estática. O site não depende de um servidor de aplicação.

## Linha do tempo

[linha-do-tempo.html](linha-do-tempo.html) é a segunda página do site. As duas páginas saem juntas no build. Pelo menu ou pela seção História, abra a TV e escolha uma época pelos marcadores, pelo seletor de canais, pelas setas do teclado ou deslizando sobre a tela. O último capítulo leva à equipe.

Os títulos, períodos, legendas de fita, descrições acessíveis e textos estão em [chapters.ts](src/chronicle/chapters.ts). O início em torno de 2022 é aproximado, com base em cerca de quatro anos de amizade em 2026. As [cenas em pixel art](src/chronicle/Scenes.tsx) são ilustrações autorais. A ordem acompanha os quatro capítulos. Os links diretos terminam em `#escola`, `#caminhos`, `#hackathon` e `#estudio`.

## Conquistas

O troféu no cabeçalho das duas páginas e no rodapé da página principal abre a coleção. Cada pista leva à área onde é possível encontrar a surpresa. O [catálogo](src/achievements/catalog.ts) define os títulos, as pistas e os identificadores. Para incluir uma conquista, use o próximo bit livre e preserve os existentes para manter o progresso de quem já visitou o site.

O agente do projeto está em [conquistas.toml](.codex/agents/conquistas.toml). Para usá-lo em outra tarefa, peça ao Codex “Use o agente conquistas para criar um easter egg de ficção científica no comparador do mascote e testar o desbloqueio”.

## Como cadastrar um projeto

Edite somente a lista `projetos` em [src/projects.ts](src/projects.ts). Enquanto ela estiver vazia, a página mostra os três experimentos do Laboratório. O primeiro cadastro abre a aba Portfólio por padrão e mantém o Laboratório na aba ao lado.

Para ver o resultado antes de cadastrar, rode `npm run dev` e abra `/confere-portfolio.html` no endereço local do Vite. Para testar quatro trabalhos, abra `/confere-portfolio.html?varios`. Os exemplos existem só nessa prévia. O arquivo fica fora da versão publicada.

1. Dentro dos colchetes de `projetos`, tire o `/*` e o `*/` do modelo. Para cadastrar outro trabalho, copie o trecho de `{` até `},` e cole na linha seguinte. A ordem da lista define a ordem na página.
2. Preencha os quatro campos obrigatórios abaixo. Apague as linhas opcionais que ainda estiverem sem conteúdo, inclusive o link de exemplo.
3. Salve com `npm run dev` aberto e confira a seção Projetos. Para atualizar o site publicado, gere e envie o novo `dist/`.

| Campo obrigatório | Como preencher |
| --- | --- |
| `id` | Identificador único em letras minúsculas, números e hífens. O endereço fica `#projeto-nome-do-projeto`. Reserve `memory`, `beat` e `orbit` para o laboratório. |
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
- **Bastidores** — Em `bastidores`, conte uma decisão de criação e seu efeito no projeto.
- **Créditos** — Use `equipe: [0, 2]` para o primeiro e o terceiro integrantes de `team` em [src/content.ts](src/content.ts). A numeração começa em zero. O projeto passa a apontar para esses perfis, e cada perfil lista automaticamente os trabalhos creditados no lugar da contribuição de exemplo.

## Personalização

Edite [src/content.ts](src/content.ts) para personalizar a apresentação da equipe. Os nomes, as funções, as biografias e as contribuições individuais continuam como exemplos.

| Seção | Conteúdo editável |
| --- | --- |
| O estúdio | `chapters` reúne as três áreas de criação |
| Laboratório | `projects` contém os títulos e as categorias dos experimentos |
| Processo | `processSteps` relaciona cada etapa a uma experiência e ao respectivo objeto |
| História | `historyChapters` conta sobre a escola, a escolha da profissão e o hackathon de 2026 |
| Equipe | `team` guarda as quatro fichas individuais |
| Guia e contato | `contactIdeas` guarda os assuntos e roteiros. `email` define o destinatário |

As três etapas do processo e os três capítulos da história têm cenas correspondentes. Ao mudar a quantidade de etapas, ajuste também os modelos e a seleção de cenas em [src/Story.tsx](src/Story.tsx) e [src/art](src/art).

Coloque as fotos em [public/equipe](public/equipe). Uma imagem quadrada com o rosto centralizado funciona bem. Use este formato para cada ficha.

```ts
{
  name: 'Nome da pessoa',
  role: 'Área de atuação',
  photo: './equipe/nome.webp',
  bio: 'Uma breve apresentação em primeira pessoa.',
  skills: ['Especialidade 1', 'Especialidade 2'],
  project: 'memory',
  contribution: 'Uma decisão de criação que tomei neste projeto e por quê.',
  link: 'https://example.com/'
}
```

Deixe `photo` vazio para usar o avatar vetorial. O campo `link` é opcional. Se usado, o link do portfólio aparece abaixo da contribuição.

O campo `project` conecta o perfil às notas do Laboratório e inclui a pessoa nos créditos do experimento. Use `memory` para Memória RAM, `beat` para Frequência ou `orbit` para Órbita. Os textos das notas e os diagramas ficam em [src/Portfolio.tsx](src/Portfolio.tsx).

Cada perfil tem um endereço direto de acordo com sua posição na lista, de `#equipe-1` a `#equipe-4`. Para compartilhar as notas de criação, use `#projeto-memory`, `#projeto-beat` ou `#projeto-orbit` no fim da URL.

As cores e a tipografia ficam em [src/style.css](src/style.css). As duas versões originais da logo estão em [logos](logos). O [desenho do mascote](src/art/Mascot.tsx) e o [modelo 3D](src/art/mascot3d.ts) usam o mesmo enquadramento. A [transição](src/art/useFlight.ts) acompanha a rolagem até o [portátil](src/art/handheld.ts) em O estúdio. O [acabamento PSX](src/art/psx.ts) é compartilhado pelos modelos.

## Interações

- Em O estúdio, escolha uma área ou clique no console 3D para avançar.
- Em Processo, escolha entre conceito, protótipo e refinamento. Cada um tem um objeto 3D e um link para a nota de criação correspondente.
- Em História, role a página ou escolha um título para mudar o canal do monitor. Todos os textos ficam disponíveis durante a interação.
- Gire os modelos interativos com o mouse, por toque ou pelas setas do teclado. A tecla Home restaura a posição. Sem WebGL, os modelos dão lugar a ilustrações em SVG.
- O Laboratório abre um jogo da memória, um sequenciador de oito passos e uma experiência de arte generativa. O botão de som ativa os efeitos do site. O sequenciador tem reprodução própria.
- Depois do console, o mascote 3D acompanha a leitura até a carta. Ele salta entre capas, segue o comparador, comemora na linha do tempo e fotografa cada troca de perfil. Com movimento reduzido ou sem WebGL, a página usa as [aparições ilustradas](src/art/Companion.tsx).
- Para ajustar o percurso, edite os [pontos de parada e as reações](src/art/journey.ts) ou as [curvas entre seções](src/art/journeyPath.ts). O [ritmo das passadas e das manobras](src/art/locomotion.ts) acompanha a velocidade da rolagem. Cada giro tem duração própria para o mascote conseguir terminar a manobra quando a leitura pausa.
- Em Bastidores, mova a divisória para comparar o esboço e a arte final do mascote. Selecione **3D PSX** para ver o personagem de todos os ângulos.
- Escolha o integrante pelas miniaturas e setas ou arraste o retrato para os lados. Com uma miniatura em foco, use as setas, Home ou End.
- No Guia de contato, escolha um roteiro para preencher o rascunho. Se a mensagem já foi personalizada, o guia preserva o texto. O contato abre o aplicativo de e-mail pelo protocolo `mailto:`. O visitante revisa e envia por lá. O site não grava a mensagem.
- A tecla Esc fecha uma experiência. A página respeita a preferência do sistema por movimento reduzido.

<details>
<summary>Guia das conquistas e dos segredos para a equipe</summary>

1. **Fuga do prazo** — Clique no mascote da abertura para iniciar o jogo.
2. **Sem coração** — Clique nos três corações até perder todas as vidas.
3. **Óculos escuros** — Clique cinco vezes seguidas na logo da página inicial para alternar o modo rockstar. A sequência ↑ ↑ ↓ ↓ ← → ← → B A também funciona.
4. **Corrida contra o tempo** — Desvie dos calendários por 30 segundos em Fuga do prazo. Toque na pista ou use espaço ou seta para cima. Repita no ar para dar um salto duplo. A tecla P pausa e retoma.
5. **Lembrança total** — Encontre os seis pares em Memória RAM para montar um mosaico.
6. **De volta ao ritmo** — Toque Frequência a 88 bpm para ouvir o lado B de 1985.
7. **A resposta é 42** — Toque três vezes no centro de Órbita ou dê três pulsos com Enter na figura.
8. **Quarteto fantástico** — Veja os quatro perfis na mesma visita para revelar a foto de turma. O botão Foto da equipe permite rever o retrato coletivo.
9. **Versão do diretor** — Visite os quatro capítulos da linha do tempo.
10. **Seja gentil, rebobine** — Use Rebobinar para descobrir o que ficou gravado antes da primeira fita.

O botão vermelho da TV também esconde uma referência aos protetores de tela de DVD.

As chaves `equipiada-secrets`, `equipiada-chapters` e `equipiada-record` guardam os desbloqueios, os capítulos visitados e o recorde no navegador local. Se o navegador impedir o armazenamento, o progresso vale enquanto a página estiver aberta.

</details>
