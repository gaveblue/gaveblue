# Civilização Zero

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
