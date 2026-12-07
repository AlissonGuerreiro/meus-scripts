# meus-scripts

Scripts de automação para a equipe (Tampermonkey).

## Como instalar

1. Instale a extensão **Tampermonkey** no navegador.
2. Clique no link do script e depois em **Instalar**.
3. As atualizações chegam sozinhas: o Tampermonkey confere este repositório todo dia.

| Script | Onde roda | Para que serve | Instalar |
|---|---|---|---|
| Osir - Assistente de Chamado | ERP | Avisos de serviços da OS (Wi-Fi Pro, chip, fone...), auditor de materiais e sugestões de retrabalho | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Assistente%20de%20Chamado.user.js) |
| Projeto Retrabalho | ERP | Botão "Registrar Retrabalho" que grava na planilha | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/projeto-retrabalho.user.js) |
| Osir - Assistente de Provisionamento | Fila de provisionamento + painel do contrato | Copia os dados do provisionamento e monta o complemento do contrato | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Assistente%20de%20Provisionamento.user.js) |
| Assistente de Cadastro Tatelecom | ERP + Tatelecom | Captura o cliente no ERP, preenche o cadastro no Tatelecom e gera a máscara de portabilidade | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Assistente-Cadastro-Tatelecom.user.js) |
| Osir - Aproprias | ERP (operações) | Painel com play/pause/stop para apropriar "Sem Atendente / COP Encerramentos" em lote | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Osir%20Aproprias.user.js) |
| Osir - Drawer de Protocolo | ERP (atendimento) | Deixa "Protocolo 1234567" clicável e abre o protocolo numa janela por cima | [instalar](https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Osir%20Drawer%20de%20Protocolo.user.js) |

O **Assistente de Chamado** e o **Projeto Retrabalho** trabalham juntos: o botão 📝 dos avisos
abre o formulário do Retrabalho já preenchido. Ligue os dois.

## Aposentados

`assistente-chamado-teste.user.js` e `projeto-retrabalho-teste.user.js` foram aposentados em 28/11/2026.
Eles só mostram um aviso pedindo para usar a versão oficial. Ficam aqui até todo mundo ter recebido
esse aviso; depois podem ser apagados.

## Para quem mexe nos scripts

- Ao mudar um script, suba o `@version` no cabeçalho (senão o Tampermonkey não atualiza).
  Alguns scripts repetem a versão dentro do código (`VERSAO`, `VERSAO_SCRIPT`): mantenha igual.
- Teste no navegador antes de subir para `main`: todo mundo recebe a mudança no dia seguinte.
