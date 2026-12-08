# Privacidade e restrição regional

Para aplicar a restrição regional, a hospedagem estima país, estado e cidade a partir do IP da conexão. O site não solicita GPS, telefone, conta, cadastro ou permissão do navegador.

A localização por IP é aproximada. Redes móveis, VPNs e proxies podem indicar outra cidade ou região; essa estimativa não identifica o DDD real de um telefone. Se a localização não puder ser determinada com precisão suficiente, o feed continua bloqueado até uma nova tentativa.

O provedor de hospedagem recebe o IP para estimar a localização e pode tratá-lo segundo sua própria política. O aplicativo não grava IPs completos. Uma autorização cria um cookie HttpOnly assinado com duração de 20 minutos, que contém somente um hash do escopo regional verificado. O cookie é revalidado nas rotas de dados, links e arquivos. Não há fingerprinting ou rastreamento publicitário.
