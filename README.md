🏁 JOGO DE CORRIDA - README
============================

## 📋 Descrição do Projeto

Um jogo de corrida multiplayer desenvolvido em HTML, CSS e JavaScript.
O jogador pode competir contra a IA em modo solo ou desafiar um amigo em modo local 2 jogadores!
A corrida consiste em 4 voltas emocionantes, e seus melhores tempos são salvos automaticamente.

## 🎮 Modos de Jogo

### Solo 🤖
- Compete contra a Inteligência Artificial
- Sua performance é salva no histórico de tempos
- Desafio progressivo com dificuldade equilibrada

### Multiplayer Local 👥  
- 2 jogadores na mesma máquina
- Cada jogador com controles independentes
- Competição em tempo real com 4 voltas

## 📁 Estrutura de Arquivos

```
jogo-corrida/
├── index.html              # Página principal (apresentação)
├── jogo.html               # Página do jogo (seleção e corrida)
├── desenvolvedores.html    # Página com informações dos desenvolvedores
├── style.css               # Estilos CSS compartilhados
├── jogo.js                 # Lógica do jogo (JavaScript)
└── README.md               # Este arquivo
```

## 🎮 Personagens Disponíveis (17 Pilotos)

1. **👨‍💼 Vitor** - Velocidade: ⭐⭐⭐☆☆
2. **🧑‍🎨 Enzo** - Velocidade: ⭐⭐⭐⭐☆
3. **🧑‍💻 Cyllas** - Velocidade: ⭐⭐⭐⭐⭐
4. **🧑‍🔧 Bruno** - Velocidade: ⭐⭐⭐⭐☆
5. **🏃 Kayke** - Velocidade: ⭐⭐⭐⭐⭐
6. **🧑‍🎓 Gabriel** - Velocidade: ⭐⭐⭐⭐☆
7. **💪 Michael** - Velocidade: ⭐⭐⭐⭐⭐
8. **🧑‍⚕️ Davi** - Velocidade: ⭐⭐⭐⭐☆
9. **⛹️ Diego** - Velocidade: ⭐⭐⭐⭐⭐
10. **🧑‍🚀 Arthur** - Velocidade: ⭐⭐⭐⭐☆
11. **🧑‍🌾 Pedro** - Velocidade: ⭐⭐⭐⭐☆
12. **🎯 Macari** - Velocidade: ⭐⭐⭐⭐⭐
13. **🎸 Erick** - Velocidade: ⭐⭐⭐⭐☆
14. **🚴 Ryan** - Velocidade: ⭐⭐⭐⭐⭐
15. **🎮 Igor** - Velocidade: ⭐⭐⭐⭐⭐
16. **⚽ André** - Velocidade: ⭐⭐⭐⭐☆

## ⌨️ Controles

**Modo Solo (contra IA):**
- **Seta Direita (→)** - Acelerar
- **Seta Esquerda (←)** - Desacelerar

**Modo Multiplayer (2 Jogadores):**
- **Jogador 1:** Seta Direita (→) para acelerar | Seta Esquerda (←) para desacelerar
- **Jogador 2:** D para acelerar | A para desacelerar

## 📖 Como Usar

### Passo 1: Abrir o Jogo
Abra o arquivo **index.html** em seu navegador web.

### Passo 2: Navegar
- Clique em **"Jogar"** para ir para a página de seleção
- Ou clique direto no botão **"COMEÇAR A JOGAR AGORA!"**

### Passo 3: Selecionar Personagem
Clique em um dos 4 personagens disponíveis para começar a corrida.

### Passo 4: Correr!
- Use as setas **← →** do teclado para controlar seu personagem
- Compete contra a IA
- Seja o primeiro a chegar na linha de chegada! 🏁

## ✨ Funcionalidades

✅ **Seleção de Modo** - Solo contra IA ou Multiplayer Local (2 jogadores)  
✅ **Seleção de Personagens** - 4 personagens com velocidades diferentes  
✅ **Sistema IA** - Oponente com comportamento inteligente (modo solo)  
✅ **Múltiplas Voltas** - Corrida de 4 voltas para mais desafio  
✅ **Histórico de Tempos** - Salva seus 10 melhores tempos por personagem (LocalStorage)  
✅ **Menu de Navegação** - Fácil acesso às 3 páginas  
✅ **Página de Desenvolvedores** - Informações do criador  
✅ **Design Responsivo** - Funciona em celulares e desktops  
✅ **Animações** - Efeitos visuais suaves  
✅ **Placar em Tempo Real** - Acompanhe o progresso de ambos em voltas e percentual  
✅ **Contador de Voltas** - Veja a volta atual de cada competidor

## 🎨 Customização

Se quiser personalizar o jogo:

### Mudar cores
Edite o arquivo **style.css** e procure pelas cores:
- `#667eea` - Cor principal (roxo)
- `#764ba2` - Cor secundária (roxo escuro)
- `#ffd700` - Cor de destaque (ouro)

### Mudar velocidades
Edite o arquivo **jogo.js**, procure por `personagens` e altere `velocidadeMax`:
```javascript
tartaruga: { nome: 'Tartaruga', velocidadeMax: 2, emoji: '🐢' }
```

### Adicionar novos personagens
Adicione um novo item ao objeto `personagens` em **jogo.js**:
```javascript
pinguim: { nome: 'Pinguim', velocidadeMax: 3, emoji: '🐧' }
```

Depois atualize o HTML em **jogo.html** e **index.html** com o novo personagem.

## 🚀 Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Nenhuma dependência externa - funciona offline!

## 📝 Notas Importantes

- O jogo é **completamente local** - não requer servidor
- Todos os dados são processados no seu navegador
- Compatível com **desktop e mobile**
- Desenvolvido com foco em **aprendizado**

## � Sistema de Voltas

- Cada corrida possui **4 voltas**
- O contador exibe a volta atual de cada competidor
- Progresso visual em percentual (0-100%)
- Vencedor é quem completar as 4 voltas primeiro

## 📊 Histórico de Tempos

- Seus tempos são salvos automaticamente após cada vitória (modo solo)
- Mostra seus **Top 10 melhores tempos** por personagem
- Armazenado localmente no navegador (sem servidor)
- Inclui data e número de voltas completadas
- Estrutura básica de HTML
- Estilização com CSS (layouts, animações, responsividade)
- JavaScript vanilla (sem bibliotecas externas)
- Lógica de jogos
- Interatividade com teclado
- DOM manipulation

## 📞 Contato

Para dúvidas ou sugestões, consulte a página de **Desenvolvedores**.

---

**Divirta-se jogando!** 🏎️💨
