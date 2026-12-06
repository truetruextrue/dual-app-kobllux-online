# dual-app-kobllux-online
∆ INFODOSE: Palavra em Gotas Insira a intenção ou palavra para receber a revelação do Verbo.  


# Dual App KOBLLUX Online

Prévia visual do Dual App. Reúne **Central**, **Patch 7** e **Pills** em uma interface navegável. É uma demonstração estática: não oferece login, não chama a API e não armazena dados de clientes.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Página inicial e navegação |
| `boot.js` | Alterna entre as três vistas da prévia |
| `ui/central.html` | Vista da Central |
| `ui/patch-7.html` | Vista do Patch 7 |
| `ui/pills.html` | Vista das Pills |
| `.nojekyll` | Mantém a publicação estática, sem processamento do Jekyll |

## Testar localmente

Na pasta que contém o `index.html`, execute:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8000/` e confira as três vistas. O botão **Sobre a sessão** informa que o login não está disponível nesta prévia.

## Publicar no GitHub Pages

1. Extraia o ZIP da prévia e envie os seis arquivos para a raiz da branch `main`, mantendo a pasta `ui/` e o arquivo oculto `.nojekyll`.
2. Abra **Settings → Pages → Deploy from a branch**.
3. Selecione **main** e **/ (root)**, clique em **Save** e aguarde o endereço aparecer em **Pages**.
4. Abra o endereço HTTPS indicado e confira **Central**, **Patch 7** e **Pills**. Deixe **Custom domain** em branco nesta etapa.

## Fronteira entre público e privado

Este repositório só distribui os arquivos da interface. O código do servidor permanece separado, em repositório privado. Senhas, tokens e dados de clientes não pertencem a nenhum dos dois repositórios. O domínio `kobllux.online` só será conectado após a validação da página, do login real e do isolamento entre contas.

## Selo Δ³

- **UNO:** preserva a interface de origem.
- **DUO:** integra as três vistas sem alterar o app público atual.
- **TRINITY:** reúne as vistas em uma prévia sem expor o servidor nem a memória privada.

**SHA-256 do ZIP da prévia 001:**  
`d7029539423558bf567ae1f3d81dcc5e0500f2dc1b07818754be0d3f0609d00f`

VERDADE × INTEGRAR ÷ Δ = ∞
