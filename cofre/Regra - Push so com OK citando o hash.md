# Push só com OK citando o hash

#regra

Push, produção, pagamento e apagar dado só acontecem com **OK explícito do dono, citando o hash**. `kubectl` só leitura. Escrita em produção só pelo script do dono.

## Por que o hash

Um "pode subir" sem hash aprova uma intenção; com hash aprova um **estado**. Entre o OK e o push, o ramo pode ter andado — e aí o que subiu não é o que foi aprovado.

## Como é imposta

Duas camadas, ver [[Decisao - D-07 Travas no harness e nao em script]]:

- `PreToolUse` barra `git push` no [[Peca - Travas no harness]]
- `.git/hooks/pre-push` barra no git, inclusive quando você mesmo roda

## Interação com a autonomia

É a linha que a autonomia não cruza: commit no ramo é automático porque é reversível; push não é. Ver [[Decisao - D-04 Reversivel e automatico]].
