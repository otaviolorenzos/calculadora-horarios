# Objetivo do Projeto
    - Estudar conceitos aprendidos na semana
        - Janelas Modais
        - Top Layer
        - Local Storage
        - Funções assíncronas
        - Alternar temas
        - Animações com SVG
    - Praticar a organização de pastas e padrões de mercado

# Objetivo do Sistema
    Deve ser um sistema que recolhe as informações de quantos horários foram jogados e em cada horário quais foram os jogadores que jogaram. Apos o processamento das informações deve exibir um texto copiável formatado para o WhatsApp com o objetivo de facilitar a divisão de valores para cada jogador sem precisar ficar fazendo contas manualmente.

## Requisitos de Interface
    - O site deve ter apenas uma página html
    - o Site deve aplicar o conceito de Progressive Disclosure
    - Deve ser possível alterar o tema em 3 níveis com data-theme
        - Claro
        - Escuro
        - Daltonicos (Acessibilidade)
    - Controlar Border Radius através de variáveis
    - O site deve aplicar o conceito de Mobile First
    - O desing deve usar conceitos de UI e UX clássicos e validados para usuários de Iphone
    - O desing deve ser moderno, explorando conceitos de transparência

## Requisitos do Sistema
    - Primeiro Modal: Horários
        - O sistema deve perguntar quantos horários foram jogados
        - Deve ser possível digitar a resposta apenas com números
        - Dever ser possível ligar um checkbox "todos os hoário tem o mesmo valor" primeiro
        - Deve receber a reposta do usuário se o checkbox estiver ativo
        - Deve ser possível digitar os valores para cada horário individualmente se o checkbox estiver desligado        
        - Layout dos horários deve estar em grid
    - Segundo Modal: Jogadores
        - Deve exibir os jogadores que estão do localSotrage em lista
        - Deve ser possível incluir o nome de cada jogador 01 por vez com um botão de add
        - Deve ter um botão ao lado de cada jogaor que possibilita a exclusão deste
        - Deve ser possível associar e desassociar os jogadores de acordo com cada horário
        - Deve ser possível definir que todos os jogadores jogaram todos os horários
        - Deve confirmar se os dados estão corretos
    - Página Principal
        - Deve apresentar a soma dos valores para cada usuário de acordo com os horários assossiados a ele
        - Deve apresentar os dados no estilo tabela
        - Deve confirmar novamente
    - Terceiro Modal
        - Deve perguntar o nome do usuário a receber o valor
        - Deve peeguntar a chave pix do usuário a receber o valor
    - Quarto Modal
        - Deve gerar o texto formatado e um botão para copia-lo
        - A formatação do texto deve ser pensanda para o WhastApp:
            - Horários: x | Jogadores: y
            - Jogador 1: R$ 00,00
            - Jogador 2: R$ 00,00
            - Assim por diante
            - Chave pix
            - "Powered By OLS Sistemas"
    - O sistema deve armazenar informações sobre jogadores no localStorage 
