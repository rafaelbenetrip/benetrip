# Capturas da Fase 2 (antes e depois)

Sete páginas em 375 e 1366 px de largura, página inteira, tiradas em 16/12/2026.

- **antes/**: produção (`https://benetrip.com.br`), pouco antes do commit da Fase 2.
- **depois/**: o código deste commit servido localmente. Nas páginas com HTML gerado no servidor (`/`, `/destinos-baratos`, `/escapadas`) o HTML veio de produção, para os dados serem os mesmos do "antes", com a única troca que as funções de `api/` fazem nesta fase: na home, o `<style>` embutido passa a ser `tokens.css` + o `home-page.css` novo; nas outras duas, entra o `<link>` do `tokens.css`. CSS, JS e imagens vêm do código local. Chamadas a `/api/` feitas pela página ao carregar (`/api/sugestao-origem` e `/api/auth/config`, nenhuma paga) foram repassadas para produção.

Nenhuma tela de resultado de busca foi capturada: todas dependem de uma busca de voo nova, que é chamada paga.

`destinos-baratos-375` está em JPG porque passa do limite de altura do WebP (16.383 px).
