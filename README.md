# Elixiria

Jogo de alquimia e loja de poções (React + Vite + Tailwind; Capacitor depois).

## Rodar no PC

```
cd /d D:\Elixiria
npm install
npm run dev
```

Abra o endereço que aparecer (http://localhost:5173). Para testar no celular na mesma rede Wi-Fi, use o endereço "Network" que o Vite mostra.

## Onde colocar as artes

Coloque os arquivos `.png` em `public/assets/...` com estes nomes. Enquanto a imagem não existir, o jogo mostra um quadro tracejado no lugar.

| Arte | Arquivo |
| --- | --- |
| Logo | `public/assets/ui/logo.png` |
| Abertura (fundo) | `public/assets/scenes/abertura.png` |
| Oficina velha (carta) | `public/assets/scenes/oficina-velha.png` |
| Fundo da oficina | `public/assets/scenes/oficina-1.png` |
| Aprendizes | `public/assets/characters/aprendiz-1.png` … `aprendiz-4.png` |
| Mascote | `public/assets/mascot/acenando.png`, `dormindo.png` |
| Estações | `public/assets/stations/caldeirao-1.png` (nível 1, 2, 3), `estufa-1.png`, `alambique-1.png`, `forja-1.png` |
| Caldeirão do Lab | `public/assets/stations/caldeirao-pesquisa.png` |
| Clientes | `public/assets/clients/merlin.png`, `luna.png`, `arthur.png`, `morgana.png` |
| Itens | `public/assets/items/<id>.png` (ids em `src/data/items.js`, ex: `agua.png`, `lama.png`, `pocao_cura.png`) |
| Ícones das abas | `public/assets/ui/aba-oficina.png`, `aba-lab.png`, `aba-floresta.png`, `aba-reino.png` |
| Reinos | `public/assets/scenes/reino-1.png` (arte da vila), `reino-1-icone.png` |
| Mapa da floresta | `public/assets/forest/mapa-1.png` |

## Dados do jogo

Os arquivos em `src/data/` vêm da Tabela Mestre (itens, receitas, estações, níveis, reinos).
