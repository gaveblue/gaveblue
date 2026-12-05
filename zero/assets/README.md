# Catálogo visual — Zero Cidade

## Implementado em 1.1.0
- `assets/icons/city-icons.svg`: sprite SVG original de traço uniforme; interface independente do 3D.
- `assets/models/city-models.js`: catálogo procedural próprio, geometria real, materiais e geometrias reutilizados; casas variadas, comércio, indústria, ruas por vizinhança, estação de água, usina, esgoto, lixo, polícia, bombeiros, hospital, escola, praça e árvores.
- `city-3d.js`: renderer Three.js 0.160.1 (MIT), CDN fixado, cache após primeiro acesso controlado pelo service worker. Fallback 2D se WebGL ou rede falhar.

## Fontes para ampliação (não importadas nesta versão)
- https://kenney.nl/assets/city-kit-suburban — modelos residenciais CC0.
- https://kenney.nl/assets/city-kit-commercial — modelos comerciais CC0.
- https://kenney.nl/assets/city-kit-industrial — modelos industriais CC0.
- https://lucide.dev/icons/ — SVG, licença ISC e avisos de origem quando aplicáveis.
- https://threejs.org/manual/pages/installation.html — integração WebGL.

Próximo passo: selecionar GLB dos kits, preservar a licença junto aos arquivos, ajustar escala/pivô e inserir no catálogo de tipos. Não foram copiados modelos nem ícones de terceiros nesta versão.
