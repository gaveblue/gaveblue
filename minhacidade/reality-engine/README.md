# Minha Cidade 3D v0.22 — Reality Engine (laboratório)
 
Versão independente baseada na v0.21.0 (commit c857a840). A branch não altera o diretório em produção. O HTML compilado, manifesto e service worker vivem dentro de `minhacidade/reality-engine/` na branch experimental.
 
## Auditoria e decisões
- A v0.21 usa Three.js r160, projeção ortográfica, instâncias de caixas e malhas procedurais, texturas estilizadas e SSAO aproximado. A simulação, economia, tráfego, zoneamento, ações de construção e importação são preservados.
- Novos GLB produzidos no Blender 4.3.2, agrupados por material: três residências, loja, escritório, apartamento, fábrica e duas árvores. Ativos novos em `assets/`. Os prédios de serviço e outros equipamentos permanecem com o visual anterior.
- PBR com mapas fotográficos de albedo/normal, rugosidade e metalicidade, HDRI real com PMREM, superfícies de asfalto e água com normais perturbadas, terreno texturizado e relevo periférico. Reflexos de ambiente HDRI, sem reflexão dinâmica entre edifícios ou path tracing.
- Perfil de qualidade Baixo, Médio, Alto, Ultra, Automático (FPS amostrado). Instâncias agrupadas espacialmente e árvores com folhas por transparência e redução de resolução/sombras. As versões experimentais ainda requerem benchmark em GPU e dispositivos reais.
- Partidas `gb.reality22.world.*`, preferências `gb.reality22.*`, cache `reality22-lab-*`. Nenhuma leitura, migração ou escrita automática de partidas da produção. Exportação/importação manual de JSON pelo jogo.
 
## Executar
 
Sirva a pasta por HTTP estático (`python3 -m http.server 8080`) e acesse `http://localhost:8080/`. Clique em Explorar bairro de referência. Para compilar, use Python 3, Node.js com three@0.160.0 e esbuild@0.28.2 em node_modules; execute `python build.py` e copie MinhaCidade.html para index.html. O script models_blender.py regenera as malhas originais, usando Blender em modo batch.
 
## Licenças
- Modelos novos originais, gerados para este projeto. Sem cópia de jogos existentes.
- Poly Haven CC0: https://polyhaven.com/license
  - kloppenheim_06 (HDRI 1K)
  - asphalt_02 (albedo e normal GL)
  - roof_tiles_14 (albedo e normal GL)
  - brick_wall_001; concrete_wall_007; leafy_grass (albedo)
  - tree_small_02 (bark/branch diffuse, leaves diffuse e alpha recortados; geometria própria)
  - Mapas redimensionados e convertidos para WebP para reduzir transferência.
- Ativos herdados Kenney Starter Kit City Builder CC0: https://github.com/KenneyNL/Starter-Kit-City-Builder
- Three.js MIT; licença incorporada no HTML.
 
## Teste
`test_reality.py` inicia servidor HTTP e Chromium com SwiftShader, abre bairro, captura dia/entardecer/lago/noite, registra FPS, draw calls e triângulos por qualidade, verifica chave de partida e reabre offline.

Resultados em Chromium/SwiftShader (renderização por software, não GPU física):
- 390 x 780, Baixo: 6 FPS, 91 draw calls, ~230.703 triângulos.
- 1024 x 650, Médio: 1 FPS, 199 draw calls, 345.747 triângulos.
- test_play.py: criação de via mediante confirmação, persistência do dia e população, reabertura offline da mesma partida e ausência de erros JS.
- HTML autônomo: carregamento file:// dos nove GLBs, sem erros JS.
- Sem teste de GPU real; desempenho por software insuficiente para aprovação de produção.
- Limites: modelos de serviços públicos herdados; água reflete o ambiente HDRI, não a geometria dinâmica da cidade. Trata-se de protótipo realista, não fotorrealismo comprovado.
