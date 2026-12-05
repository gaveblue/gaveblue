# Civilização Zero

## 1.1.0 — Cidade 3D
- Renderização WebGL com Three.js fixado em 0.160.1, câmera ortográfica, zoom, rotação, arrastar, pinça e seleção de lotes por raycast.
- Modelos low poly originais separados da interface: 14 tipos de lotes, árvores, vias conectadas, zonas vazias e desenvolvidas. SVG próprio para controles e catálogo de construções.
- Fallback 2D, cache PWA atualizado; primeira carga 3D depende da CDN. Motor e salvamentos preservados.
- Catálogo e referências em assets/README.md. Sem GLB importado, trânsito animado, sombras projetadas ou teste visual em navegador real nesta etapa.

## 1.0.0 — Zero Cidade
- Nova direção: simulador urbano com 10 pioneiros e 35.000 créditos, ruas, casas, zonas R/C/I, quatro serviços essenciais, polícia, bombeiros, hospital, escola e praça.
- Zonas se desenvolvem com conexão viária, capacidade de infraestrutura e demanda. Migração, emprego, poluição, cobertura, impostos, despesas mensais e felicidade simplificados.
- Novo mapa e interface mobile; salvamento separado em zero-city-save-v1. Versão anterior preservada em legacy.html com o armazenamento original.
- Infraestrutura distribuída por vias conectadas (não há tubulações/cabos individuais nesta versão); sem trânsito animado, incêndios reais, simulação individual ou multiplayer. Nenhum custo novo.
- QA: 110 verificações de motor, referências e sintaxe; não homologado em navegador real.

## 0.9.0 — 2026-12-04
- Interface mobile-first: navegação inferior, mapa em primeiro plano, seções de construção, sociedade, história e recursos; controles de toque maiores.
- Mapa com zoom por botões, rolagem em dois eixos, centralização e textura/representações gráficas procedurais próprias. Camada de terreno em cache na memória.
- Guia contextual de seis objetivos, localização automática de terrenos elegíveis, filtros de construções e ajuda para reabrir o guia.
- Paleta e hierarquia revisadas; sem fontes, imagens ou serviços externos. Motor e schema de partidas inalterados. Cache PWA atualizado.
- Referências de design: Polytopia e Northgard mobile (princípios, não cópia de ativos). Teste visual e toque em aparelho real pendentes.

## 0.8.0 — 2026-12-04
- Seis módulos integrados: profissões (distribuição percentual), árvore de 9 tecnologias, moedas/mercado, 3 vizinhos simulados com diplomacia e conflitos, 4 eras e governos/leis.
- Mercado, escola de escribas, quartel e bairro urbano; NPCs no mapa, efeitos no fluxo econômico, estabilidade e história.
- Migração de schema 1 para schema 2, preservando mundo, construções e recursos; partidas novas não abrem em versões anteriores. Dados incompatíveis não são sobrescritos automaticamente.
- Simulação local, sem login, multiplayer real, backend ou custo novo; economia e conflitos simplificados. Cache PWA atualizado.
- QA: 564 verificações JS, incluindo 30 migrações, interações e simulação de até 365 dias. Sem teste de navegador real nesta etapa.

## 0.2.0 — 2026-12-04
- Progressão: assentamento, povoado (40 habitantes) e vila (60 habitantes com posto de expansão).
- Fazenda (+35 alimentos/dia), serraria (+16 madeira/dia) e posto de expansão, desbloqueados com 40 habitantes.
- Posto único amplia permanentemente o alcance de 5 para 8 células; permanece após redução de população.
- Compatibilidade com partidas 0.1.x preservada; mapas e recursos antigos não alterados. O formato interno continua 0.1.0/schema 1; partidas com novas construções não abrem na versão antiga.
- Cache PWA atualizado. Sem backend, login ou custos novos.

## 0.1.1 — 2026-12-04
- Publicação de testes em /zero/.
- Manifesto PWA, ícones, instalação, cache offline com escopo isolado.
- Ajustes para toque e rolagem horizontal do mapa no celular.
- Sem login, multiplayer, backend ou integração externa.

## 0.1.0
- Fundação: mapa procedural, calendário, recursos, construções, salvamento local.
