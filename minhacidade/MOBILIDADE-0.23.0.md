# Minha Cidade 3D — Mobilidade Urbana 2.0 / Cidade Viva (0.23.0)

## Alterações
- Planejamento de conversões por faixa e verificação do espaço na saída. Semáforos adaptativos por cruzamento, ciclo de 17 segundos com intervalo exclusivo para pedestres. Prioridade e controle de aproximação de ambulâncias.
- Monitoramento contínuo de velocidade e filas, rotas ponderadas por congestionamento, redução temporária de novas viagens e guincho individual como último recurso. O guincho representa a retirada da obstrução e permite que o agente volte a circular posteriormente; não modifica saldo nem população. Ocorrências de emergência continuam disponíveis para redispatch.
- Demanda por horário, limite de veículos de carga visuais e reaproveitamento de rotas de carga. A contabilidade de produção e exportação continua no sistema econômico existente.
- Central em Gestão → Mobilidade, com dados da sessão, mapa de trânsito atualizado, localização de filas e diagnóstico exportável.
- Calçadas, marcações e pavimento revisados, rotatórias com paisagismo e viadutos com guardas. Variações de veículos civis (incluindo picape e moto), micro-ônibus e ônibus, cores e detalhes de veículos de serviço. Pedestres menores.
- Equipamentos militares comprados visíveis mesmo com infantaria na reserva, exercícios locais, visual de tripulações, bandeiras animadas, prioridade aos serviços e efeito de combate a incêndio. As condições de poder militar, missões e recrutamento existentes foram preservadas.
- Rotas em cache, lista de agentes rodoviários reutilizada e descarte de renderização de veículos fora de uma margem conservadora da câmera. O passo da simulação permanece em 1/30 s.

## Validação
Cenário privado fornecido pelo jogador: 1.380 habitantes, 334 vias conectadas, dia 1022. Testes em Chromium headless com viewport de 390 × 820. Foram executados passos de simulação diretamente, agrupados em 4 por quadro de teste, sem precisar aguardar o tempo real equivalente. Os dados privados da cidade não estão neste repositório.

| Cenário | Resultado |
|---|---|
| 40 minutos simulados, seed 173, relógio/economia ativos | Dia 1122; 1.380 habitantes; 33 recálculos; 8 guinchos; pico de 5 veículos simultaneamente imóveis por mais de 30 s; última amostra sem veículos imóveis por mais de 30 s. |
| 40 minutos simulados, seed 991, relógio/economia ativos | Dia 1122; 1.380 habitantes; 37 recálculos; 16 guinchos; pico de 10 veículos simultaneamente imóveis por mais de 30 s; última amostra sem veículos imóveis por mais de 30 s. |
| Cruzamento com 15 carros e três movimentos | 15 passaram no primeiro verde, 0 avanços no vermelho e 0 violações de sentido único detectadas. |
| Rotatória com 15 carros | Todos atravessaram, sem carros retidos ao término. |
| Viaduto existente | Percurso entre os dois extremos concluído, altura máxima de 0,91 unidade. |
| Bloqueio induzido | Guincho removeu o veículo e liberou a reserva do cruzamento; saldo e população mantidos. |
| Ambulância | Saiu, atendeu e levou paciente ao hospital em 7,3 s simulados; nenhum guincho. |
| Bombeiros e polícia por terra (helicópteros desativados somente no teste) | Ocorrências resolvidas, bombeiros trabalhando e coleta em funcionamento. |
| Ônibus | 32 embarques, 26 desembarques e R$ 64 creditados em 140 s simulados. |
| Defesa | Save sem pelotões ativos, mas com equipamentos e reserva: 83 peças de modelos militares visíveis e mudanças nas matrizes de animação; nove locais de bandeira. |
| Economia | Pedágio e concessão creditados de imediato, diferença zero no fechamento diário testado. |
| Save | Reabertura via Continuar: cidade 4, dia 1022, R$ 598.497, 1.380 habitantes e 636 lotes no mapa. |

## Limitações
Não é uma garantia de congestionamento zero. O guincho é uma recuperação automática de último recurso, não uma simulação detalhada de atendimento de resgate. A navegação continua baseada na malha existente com seleção por faixas, sem um grafo independente para cada faixa. Foram adicionadas variantes e detalhes aos modelos existentes; ainda não há rodas independentes animadas em toda a frota nem ônibus articulados. A taxa de quadros em aparelhos físicos e uma cidade de 10 mil habitantes não foram validadas. Os testes prolongados foram executados em tempo simulado, não em 40 minutos de jogo real.
