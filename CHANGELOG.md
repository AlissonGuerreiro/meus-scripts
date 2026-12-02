# Histórico de mudanças

## Osir - Assistente de Chamado

### 3.9.4
- A versão mostrada no console agora vem sozinha do cabeçalho (antes ficava travada em 3.9.0).
- O histórico de mudanças saiu do topo do script e veio para este arquivo.

```
### 3.9.2
- DESLIGADOS dois cartões (a pedido da equipe):
    • "TROCA SEM PATRIMÔNIO NOVO" .............. para voltar: REGRA_TROCA_SEM_PAT: true
    • "PADRONIZAÇÃO SEM NECESSIDADE / FLUXO ERRADO" (aparecia em OS que não tinham
      nada a ver, por erro do sistema) ........ para voltar: PADRONIZACAO_ATIVA: true

### 3.9.1
- TRAVA DESLIGADA: o script não segura mais o botão de finalizar/encerrar/avançar.
  Os avisos continuam na tela, mas a pessoa encerra direto. (Para voltar: TRAVA_ATIVA: true)
- CORRIGIDO: "TROCA SEM PATRIMÔNIO NOVO" aparecendo mesmo com o equipamento novo alocado.
  O script lia a carga uma vez só (ex.: logo depois de remover o antigo e antes de alocar
  o novo) e não lia de novo. Agora lê de novo a cada 30 s e sempre que a lista de
  patrimônios do ERP é atualizada.

### 3.9.0
- NOVO: "Padronização de Sinal Ativo" (Tipo de Solicitação) aberta sem necessidade.
  Lê o Rx ONU da Demanda do Cliente:
    • Rx ONU FORA do padrão (-13 a -25 dBm) ou LOS  -> uso certo, sem cartão
    • Rx ONU DENTRO do padrão, ou sem sinal na demanda -> cartão + retrabalho
      "Padronização" (Relacionamento), com quem abriu ("Usuário criador do registro").

### 3.8 teste.19
- CORRIGIDO: depois de registrar o retrabalho pelo cartão, o botão 📝 continuava lá.
  Agora o cartão fica (ex.: "abrir retorno" ainda precisa ser feito), mas o botão vira
  "✅ RETRABALHO REGISTRADO (tipo)". Vale por protocolo + tipo, nesta aba do navegador.

### 3.8 teste.18
- CORRIGIDO: cartão de WI-FI ENTERPRISE aparecendo sem o cliente ter contratado.
    • Desligada a busca "por aproximação" do Enterprise (com 2 letras de folga ela
      achava Enterprise em texto que não era). Variações de escrita agora ficam na regra.
    • Campo do modelo que NÃO foi contratado agora é ignorado também quando está:
      "( ) Sim ( ) Não" (nada marcado), "Serviço: Não" ou "Serviço ( )" (caixinha vazia no fim).
- CORRIGIDO: "TROCA SEM PATRIMÔNIO NOVO" aparecendo quando o técnico trocou CONECTOR
  ("trocado os conectores ... equipamento todos ok"). Agora só conta troca quando o
  equipamento vem logo depois do verbo ("troquei o roteador", "ONU foi trocada").
  O texto do cartão diz "nenhum equipamento NOVO" e quantos já estavam na carga.
- Novo no console: TM_DEBUG.porque('wifiEnterprise') -> mostra o trecho da OS que gerou o aviso.
- TERCEIRA: o script agora lê também o PLANO do contrato (ex.: "... + 1 Wi-fi Pro").
  Troca de endereço (ou ativação) feita por terceira em cliente com Wi-Fi Pro / Enterprise /
  chip / fone no plano -> cartão "ABRIR RETORNO" + retrabalho Relacionamento ("Wifi-Pro COP"...),
  mesmo que a demanda esteja marcada "Não" por engano.

### 3.8 teste.17
- TERCEIRA (chip / Wi-Fi Pro / Enterprise): o card agora GERA o retrabalho certo,
  como Retrabalho RELACIONAMENTO -> tipos "Chip COP" / "Wifi-Pro COP"
  (antes mandava como "Chip"/"Wifi-Pro" e dependia da regra do servidor).
  Chip da CASA continua "Chip" (Técnico). Precisa do Projeto Retrabalho 2.0 teste.10+ ligado.

### 3.8
- BOTÃO "📝 RETRABALHO" em cada aviso (materiais, Wi-Fi Pro, chip, fone...).
  Abre o formulário do Projeto Retrabalho (2.0+) JÁ PREENCHIDO. Quem envia é
  sempre o Projeto Retrabalho; este script só sugere.
- CONFERÊNCIA (novo): cruza o relato do técnico, a carga (patrimônios), o consumo
  e as fotos da OS e sugere retrabalhos:
    • sinal fora de -13 a -25 dBm no NOSSO relato (Relato de Atendimento) .. Sinal
    • relato diz troca de equipamento, sem patrimônio novo na data .. Material/Equipamento
    • troca feita, mas equipamento antigo ainda na carga ............. Material/Equipamento
    • relato de "só troca" com cabo drop no consumo .................. Material/Equipamento
    • OS sem fotos / poucas fotos (só cartão) ........................... Instalação
    • Wi-Fi Pro pedido com menos de 2 roteadores na carga ............. Wifi-Pro
    • Wi-Fi Enterprise: sem RB / RB 750-760 em plano > 500 Mb / sem EAP .. Wifi-Pro
    • PENDÊNCIA DE MATERIAL aberta (Solicitações vinculadas) .......... Material/Equipamento
      -> ao criar a pendência, ela é GRAVADA SOZINHA na planilha (PENDENCIA_AO_CRIAR: 'auto').
      Pendência FOTOGRÁFICA vira "Instalação" (com a lista das fotos que faltam).
- Cartões do canto SOMEM enquanto um painel lateral do ERP está aberto.
- TÉCNICO: quem encaminhou para o COP Encerramentos (antes só achava quem tinha GPS).
- TERCEIRIZADA (time sem "CCO": ARCA, Aliança, VH...): avisos de Wi-Fi Pro/Enterprise/chip/fone
  viram "ABRIR RETORNO PARA TÉCNICO DA CASA" (sem botão de retrabalho).
- Habilitação de fibra / troca de endereço e Apoio: não confere nada (nem fotos).
  São SUGESTÕES: a pessoa confere e decide.
- TRAVA COM 3 BOTÕES (no lugar do OK/Cancelar):
    Voltar e corrigir | Registrar retrabalho | Finalizar mesmo assim
- Patrimônios: o script aprende o endereço da lista na 1ª vez que alguém abre
  "Produtos e Serviços > Patrimônios Alocados" (fica guardado no navegador).

### 3.7.2
- CORRIGIDO: com mais de um cliente aberto, os avisos de SERVIÇO (chip, Wi-Fi Pro, fone)
  liam o cliente ERRADO (a primeira aba aberta, mesmo escondida). Agora leem só o
  cliente que está NA TELA.
- O aviso do chip mostra a QUANTIDADE quando dá para ler (ex.: "2 CHIPS").

### 3.7 (versão oficial)
- Avisos de MATERIAIS (limite, ferramenta, fora do padrão...) ficam NA BARRA AZUL DO TOPO,
  do lado esquerdo do botão "Registrar Retrabalho", no mesmo tamanho dele.
  Passe o mouse para ver o texto completo. Clique para esconder.
  (Erro escondido continua contando na trava.)
- Avisos de SERVIÇO (Wi-Fi Pro, chip, fone, cobrança R$ 80) ficam como no script antigo:
  cartões embaixo à direita, em cima do botão Avançar.
- Dá para trocar no CONFIG: LOCAL_ESTOQUE e LOCAL_SERVICOS ('topo' ou 'canto').
  Se a barra azul não for achada, tudo vai para o canto.

### 3.5
- SEM CAIXINHA DE MARCAR: Wi-Fi Pro, Fone, Móvel etc. são só AVISOS (igual ao modelo antigo).
  Não precisa mais marcar "conferido" para encerrar. Ganha tempo.
- VISUAL ANTIGO de volta:
    • Avisos de serviço ............ cartões coloridos embaixo à direita
    • Avisos de estoque ............ cartões no topo à direita
    • Cada cartão tem o ✕ para fechar (fica fechado até trocar de OS)
- A TRAVA (pergunta antes de finalizar) agora só pergunta quando tem ERRO DE ESTOQUE:
    ferramenta no consumo, item fora do padrão ou limite de metragem passado.
  Serviços (Wi-Fi Pro, chip...) NÃO travam mais. Para voltar a travar: TRAVA_SERVICOS: true
  Para desligar a trava de vez: TRAVA_ATIVA: false
- O cartão verde "X itens, nenhum problema" vem desligado (MOSTRAR_ESTOQUE_OK).
- Tudo da 3.4.1 continua: materiais lidos pelo sistema, regra por tipo de OS, caixinha vazia ignorada.

### 3.4.1
- CORRIGIDO: materiais não eram conferidos sem abrir a aba de produtos.
  O ERP só aceita 100 itens por página e o script pedia 200 -> dava erro calado.
  Agora pede de 100 em 100 (até 5 páginas).
- Se não conseguir ler os materiais, AVISA (não fica mais calado).

### 3.4
- Cada TIPO de OS confere uma coisa diferente (veja REGRAS_POR_TIPO no CONFIG):
    • Apoio / Preventiva ............ não confere nada
    • Manutenção / Troca de endereço  só materiais
    • Ativação PF/PJ (e o resto) .... tudo (serviços + materiais)
- Linha de modelo com a caixinha VAZIA não conta mais.

### 3.3
- Confere os MATERIAIS sem precisar abrir a aba "Produtos - Consumo interno".
- Com vários clientes abertos, mostra só os materiais do cliente que está na tela.
```

## Projeto Retrabalho

### 2.0.3
- A versão gravada na planilha agora vem sozinha do cabeçalho (antes ia "2.0.1" mesmo na 2.0.2).
