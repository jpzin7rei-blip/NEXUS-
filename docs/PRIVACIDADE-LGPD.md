# NEXUS — Registro preliminar de tratamento e checklist LGPD

**Status:** documento técnico preliminar; não é parecer jurídico nem declaração de conformidade.  
**Última revisão técnica:** 27/12/2026.  
**Responsável/controlador:** pendente de identificação formal pelo adulto ou organização responsável pelo serviço.  
**Canal de privacidade:** pendente de definição e publicação pelo responsável.

## 1. Inventário preliminar de dados

| Operação | Dados observados | Finalidade técnica | Destino/fornecedor observado | Pendências |
|---|---|---|---|---|
| Cadastro e login | E-mail, identificador da conta, credenciais geridas pelo provedor e tokens de sessão | Criar e proteger a conta | Supabase Auth | Definir base legal, retenção e informação apropriada para menores |
| Progresso acadêmico | Tarefas, questões respondidas, agenda, frequência, sessões, redações, simulados e preferências | Disponibilizar e sincronizar ferramentas de estudo | Navegador e tabela `public.user_app_state` na Supabase | Confirmar região, retenção, backups e contrato de operador |
| Correção de redação por IA | Tema e texto enviados voluntariamente pelo usuário | Produzir feedback educacional solicitado pelo usuário | API NEXUS, Vercel AI Gateway e modelo configurado | Confirmar suboperadores, região, retenção, uso para treinamento e mecanismo de transferência internacional |
| Hospedagem e entrega | Dados técnicos de requisição e registros de infraestrutura que o provedor gerar | Operar e proteger o site | Vercel | Obter lista de dados/logs, retenção e configurações contratuais |
| Fontes externas | Requisição para carregar fontes web | Apresentação visual do site | Google Fonts | Avaliar hospedagem local das fontes e documentar requisições externas |

O inventário deve ser confirmado pelo controlador com os contratos, configurações reais e documentação dos fornecedores. Não presumir que todos os dados listados sejam armazenados pelo mesmo período.

## 2. Controles técnicos implementados no repositório

- Separação do estado acadêmico por identificador de usuário.
- Row Level Security na tabela `public.user_app_state`, com políticas para leitura, inserção e atualização apenas da própria linha.
- Política SQL adicional preparada para permitir exclusão apenas da própria linha; **precisa ser aplicada no projeto Supabase**.
- Endpoint de exclusão de conta que valida o token do titular antes de chamar a API administrativa; a chave de serviço é lida somente do ambiente do servidor.
- Central de privacidade no aplicativo para exportar os dados de estudo e apagar o progresso.
- Aviso de privacidade com categorias de dados, finalidades, fornecedores e ressalvas para usuários menores.
- Cabeçalhos de segurança e política de conteúdo configurados em `_headers`.
- Chaves administrativas não devem ser inseridas no HTML, JavaScript público, repositório ou conversa.

## 3. Configuração operacional ainda necessária

1. O responsável adulto/organização deve definir formalmente quem é o controlador e publicar um canal de privacidade monitorado.
2. Um responsável técnico autorizado deve configurar no ambiente Production da Vercel, sem compartilhar os valores no chat:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (tipo Sensitive/Encrypted; nunca no cliente)
3. Aplicar no Supabase o bloco de política DELETE presente em `supabase/schema.sql`.
4. Confirmar a região do projeto Supabase, região de execução da Vercel, suboperadores, termos de tratamento e mecanismos legais para transferências internacionais, quando aplicáveis.
5. Definir base legal por finalidade, período de retenção por categoria, rotina de descarte e exceções legais de conservação.
6. Definir processo de confirmação de identidade, atendimento de acesso/correção/eliminação/portabilidade e registro das solicitações.
7. Formalizar procedimento de resposta a incidentes, comunicação interna, avaliação de risco e comunicação à ANPD/titulares quando exigida.
8. Avaliar o melhor interesse de crianças e adolescentes, linguagem adequada, necessidade de participação/consentimento de responsáveis e salvaguardas de privacidade.
9. Revisar o envio de redações a serviços de IA, informar claramente o fluxo e confirmar termos de retenção e uso dos textos pelos fornecedores.
10. Fazer revisão jurídica do aviso, termos de uso e fluxo de consentimento antes de divulgar o serviço amplamente.

## 4. Limitações verificadas nesta revisão

- O controlador e o canal oficial de contato ainda não foram informados.
- A lista de variáveis de ambiente do projeto consultada nesta revisão não apresentou variáveis configuradas. Portanto, o endpoint de exclusão integral de conta está publicado, mas não pode concluir a exclusão até a configuração segura das variáveis acima.
- A política SQL de exclusão própria foi adicionada ao arquivo do projeto, mas não há conexão administrativa disponível nesta sessão para aplicá-la ao banco.
- O prazo de retenção, a localização efetiva dos dados e as condições dos fornecedores não foram confirmados.
- A exportação disponibilizada no app cobre o estado acadêmico do usuário no NEXUS; não representa exportação de logs internos dos provedores nem dos dados de autenticação mantidos por eles.
- A publicação de uma interface de privacidade, isoladamente, não comprova conformidade integral com a LGPD.

## 5. Critério de conclusão

Só marcar como concluído após o controlador validar este inventário, preencher os dados institucionais, aprovar bases legais e retenção, aplicar as configurações no banco e nos fornecedores, testar exportação e exclusão ponta a ponta, e obter revisão jurídica apropriada.
