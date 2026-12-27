# Minha Cidade 3D · 0.21.0+economia

## Como jogar

Toque no saldo para abrir Gestão. Metas mostra a fase de fundação, as recompensas e os requisitos populacionais. Em Finanças, as previsões mantêm a população e as instalações atuais. Os painéis que pausam o jogo exibem esse aviso. Os dias têm oito segundos de simulação e o mês tem 30 dias. O envelhecimento permanece acelerado, em 120 dias por ano de vida.

Em Construir → Produção, escolha um produtor, um transformador ou um armazém. Para o primeiro circuito, ligue lavoura, indústria alimentar e comércio à entrada oeste. O mapa mostra a fertilidade ao selecionar a atividade. Minas dependem de depósitos e a pesca exige margem. Finanças → Gestão → Empresas mostra estoque e equipe. A fábrica privada permite mudar a linha de produção. Mercado permite importar, exportar sobras e fixar preço para até três unidades por dia. Via → Ruas dá acesso aos pedágios. O intervalo de cobrança é de um dia por veículo simulado, além do afastamento mínimo de cinco quadras.

A prefeitura contrata crédito central ou por agência. A prestação inclui amortização e juros mensais sobre saldo devedor. O limite exclui incentivos de fundação. O socorro fiscal fica em Bancos quando o saldo é negativo. Há redução de orçamento por 60 dias e espera de 180 dias para outro auxílio. O auxílio não apaga a dívida.

## Arquitetura e compilação

A aplicação publicada é um HTML autocontido com Three.js e ativos incorporados. O service worker permanece no diretório pai. Os módulos nesta pasta são as fontes editáveis.

- main.js contém integração, cenas, navegação, tráfego, interface anterior, salvamento e fechamento do dia.
- balance.mjs contém parâmetros de dificuldade, tempo, faixas e progressão.
- finance.mjs implementa o fechamento, crédito, projeções, migração e demografia.
- industry.mjs implementa empresas, rotas comerciais em lotes, reservas, transformação e preços.
- roads.mjs calcula trajetos ponderados e registra passagens.
- dashboard.mjs contém os novos painéis.
- scenery.mjs produz o relevo, água e imóveis produtivos.
- template.html, sounds.js, assets.json, fleet.json e thumbs.json fornecem a estrutura visual, áudio e modelos.
- O identificador da versão diferencia a compilação econômica da revisão visual 0.21.0.

Use Node 20 ou posterior, Python 3 e Chromium com WebGL. Execute nesta pasta.

```sh
npm install
npm test
npm run build
python3 -m pip install playwright
export CHROMIUM=/caminho/do/chromium
python3 test.py
git show 124d35911cb6533df9dc3872132f01a784880467:minhacidade/index.html > /tmp/cidade-anterior.html
LEGACY_HTML=/tmp/cidade-anterior.html python3 upgrade.py
```

O resultado de npm run build é MinhaCidade.html. O arquivo qa.html criado por test.py contém instrumentação e não pode substituir o resultado da compilação. Para outra publicação, copiar somente MinhaCidade.html para ../index.html e atualizar a chave do cache em ../sw.js. Os mundos permanecem no armazenamento local de cada navegador. A migração grava uma cópia anterior na mesma origem, exportável pelo menu. Manter cópia externa antes de apagar dados do navegador.

## Auditoria e validação

A versão anterior descontava juros bancários de 0,6% a 1,5% ao dia, além dos 0,5% ao dia da dívida central, sem amortização automática. A migração mantém o principal e agenda 24 parcelas. A antiga restrição de imigração exigia uma vaga por adulto e limitava a entrada a uma pessoa por dia. A nova regra pondera empregos, carga tributária, saúde, habitação e abastecimento. O antigo teste de pausa por contagem de lotes foi retirado. A fundação dura 90 dias, com apoio decrescente. R$ 5.000 iniciais mantidos.

- chains.test.mjs verificou os fluxos de madeira, alimentos, móveis e exportação durante 60 dias. Exportações brutas de R$ 572. As transferências entre instalações municipais não geram vendas municipais internas.
- audit.test.mjs verificou consumo de insumos de 25 atividades, 90 dias de conciliação física, R$ 1.398 em importações, reserva mineral de 160 unidades, bloqueios de produção, contrato de venda, impostos, seleção de rotas, cobrança única e concessão.
- Crédito de R$ 1.500 amortizado em 12 parcelas com R$ 148 de juros. Testes separados de renegociação, refinanciamento, amortização antecipada e limites. No cenário fiscal com base tributária fixa, déficit inicial de caixa de R$ 4.700, dívida de R$ 11.700 e ajuda de R$ 4.800, o caixa após 365 dias chegou a R$ 14.004 com R$ 6.818 de dívida remanescente.
- test.py e probe.js exercitaram o motor integrado no Chromium. A vila padrão passou de 4 a 6 moradores, limite residencial, com R$ 8.965 após 365 dias sem dívida. A cidade vazia preservou R$ 4.663. O cenário preparado com quatro casas, loja, escritório, energia, poço, esgoto e reciclagem teve R$ 2.000 após o investimento simulado, 24 habitantes e R$ 10.814 ao final em 1×, 2× e 4×. O controle sem infraestrutura caiu de 24 para 12. As comparações anuais aceleram os ciclos diários com semente fixa e não reproduzem cada quadro do tráfego.
- Na integração de trânsito, três caminhões ficaram ativos e o Free Flow registrou três passagens e R$ 6. O mundo com 782 células ocupadas levou cerca de 16 ms por fechamento diário em 30 ciclos locais. Essa medida exclui rasterização e não corresponde a FPS.
- upgrade.py abriu o mundo antigo com 140 habitantes, verificou a cópia de segurança, painel em 320×640, 844×390 e 1360×780 e abertura offline. O teste verificou o salvamento do jogo antigo sob o novo service worker, sem reproduzir todos os caches de instalações anteriores.

## Limites

O estoque e os pagamentos de carga são liquidados em lotes diários com rota viável, limite de transporte e frete. Até seis caminhões representam a operação no tráfego e a fila é limitada. O atraso de cada veículo após a liquidação não desfaz a transação. Estoques não são rastreados unidade por unidade no veículo. Contratos são de preço fixo e não têm multa por falta de entrega. O consumo doméstico é agregado. PIB, renda, turismo de parques, cesta de preços e demanda são estimativas de jogo. Não há contas individuais de turistas, moradores ou concessionárias rodoviárias. As empresas compartilham parte dos modelos industriais. A paisagem usa reflexos simulados na água. A validação não incluiu GPU de celular físico, sessões de vários dias reais, todas as partidas históricas nem instalações iOS específicas.
