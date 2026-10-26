# Sobe o OmniRoute so nesta maquina (127.0.0.1:20128).
# O padrao dele escuta em 0.0.0.0 sem exigir chave: qualquer aparelho da rede gastaria a cota
# das contas conectadas (o proprio OmniRoute avisa: GHSA-wmgv-ph3p-rv57).
# Uso: .\subir-omniroute.ps1            painel em http://127.0.0.1:20128
#      .\subir-omniroute.ps1 --headless so o proxy, sem painel
$env:OMNIROUTE_SERVER_HOST = '127.0.0.1'
omniroute serve --no-open @args
