# Acessibilidade

#conceito

Não é requisito acessório do [[Projeto - Pausa]] — é a razão do produto existir. Os atendentes são massoterapeutas com deficiência visual.

No [[Projeto - Pausa frontend]], em concreto:

- Os seletores (terapeuta, dia, horário, tema) são grupos de rádio do **React Aria**, navegáveis por Tab e setas e anunciados por leitor de tela.
- O formulário mostra o erro de cada campo e leva o foco ao primeiro inválido.
- Quem ativa "reduzir movimento" no sistema vê a página sem deslocamentos, e as cenas 3D ficam paradas.
- Tema de **alto contraste** no mesmo seletor dos outros temas.

Para o terapeuta, o canal pensado é a **voz pela Alexa**, com código de pareamento por terapeuta no módulo `alexa` do [[Projeto - Pausa backend]].

É a aplicação prática de [[Conceito - Paridade de informacao]].

> Para o CerebroNB isso é regra, não gosto: acessibilidade está na lista do que nunca se simplifica para caber num diff menor.
