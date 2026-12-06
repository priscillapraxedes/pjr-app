# Paróquia Sem Papel (v1)

Portal web mobile-first da Paróquia Jesus Ressuscitado para substituir avisos, folhetos e fichas impressas (ODS 12, meta 12.2).

Site estático (HTML/CSS/JS), sem build.

## Conteúdo
- `data/config.json`: nome, endereço, WhatsApp/e-mail da secretaria e `siteUrl` (usado nos QR Codes).
- `data/conteudo.json`: avisos, liturgia, cantos e horários. Edite e faça commit para publicar.

## Rodar localmente
```
python -m http.server 8000
```

## Deploy (Vercel)
Importe o repositório; framework "Other", sem build command, diretório raiz.

## Limitações da v1
- Os registros dos formulários ficam apenas no navegador do aparelho; há envio opcional por WhatsApp/e-mail.
- O painel da secretaria não tem login.
- Próximos passos: backend para receber os formulários, autenticação e edição de conteúdo pelo painel.
