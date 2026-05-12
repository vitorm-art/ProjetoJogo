/* ===========================
   LÓGICA DO JOGO DE CORRIDA
   =========================== */

// Objeto com informações dos personagens (sem velocidadeMax fixa)
const personagens = {
    vitor: { nome: 'Vitor', imagem: 'img/vitor.png' },
    enzo: { nome: 'Enzo', imagem: 'img/enzo.png' },
    cyllas: { nome: 'Cyllas', imagem: 'img/cyllas.png' },
    bruno: { nome: 'Bruno', imagem: 'img/bruno.png' },
    kayke: { nome: 'Kayke', imagem: 'img/kayke.png' },
    gabriel: { nome: 'Gabriel', imagem: 'img/gabriel.png' },
    michael: { nome: 'Micael', imagem: 'img/micael.png' },
    davi: { nome: 'Davi', imagem: 'img/davi.png' },
    diego: { nome: 'Diego', imagem: 'img/diego.png' },
    arthur: { nome: 'Artur', imagem: 'img/artur.png' },
    pedro: { nome: 'Pedro', imagem: 'img/pedro.png' },
    macari: { nome: 'Macari', imagem: 'img/macari.png' },
    erick: { nome: 'Erick', imagem: 'img/erick.png' },
    ryan: { nome: 'Rian', imagem: 'img/rian.png' },
    igor: { nome: 'Igor', imagem: 'img/igor.png' },
    andre: { nome: 'André', imagem: 'img/andre.png' }
};

// Estado do jogo
let estadoJogo = {
    telaAtual: 'selecao', // 'selecao', 'modo', 'personagens', 'jogo', 'resultado'
    modoJogo: 'solo', // 'solo', 'multiplayer' ou 'campeonato'
    personagemSelecionado: null,
    personagem2Selecionado: null,
    posicaoJogador: 0,
    posicaoIA: 0,
    posicaoJogador2: 0,
    velocidadeJogador: 0,
    velocidadeJogador2: 0,
    velocidadeIA: 0,
    velocidadeMaxJogador: 0,
    velocidadeMaxIA: 0,
    velocidadeMaxJogador2: 0,
    seedJogador: 0,
    seedIA: 0,
    seedJogador2: 0,
    jogoEmProgresso: false,
    contagemEmProgresso: false,
    vencedor: null,
    tempoInicio: null,
    voltasJogador: 1,
    voltasIA: 1,
    voltasJogador2: 1,
    voltasTotal: 4,
    // Propriedades para campeonato
    campeonato: null,
    rodataAtual: 0,
    confrontoAtual: 0,
    vencedoresCampeonato: []
};

// Distância total da corrida (em pixels)
const DISTANCIA_TOTAL = 4500;

// ===========================
// FUNÇÕES UTILITÁRIAS
// ===========================

// Gera uma velocidade máxima aleatória entre 3.0 e 6.0
function gerarVelocidadeAleatoria() {
    return 3.0 + Math.random() * 3.0; // Entre 3.0 e 6.0
}

// Calcula o modificador de velocidade baseado na posição (fadiga/recuperação)
// Oscila entre 0.65 e 1.10 para deixar a corrida mais emocionante
function calcularModificadorVelocidade(posicao, voltaAtual, seed) {
    // Cria uma oscilação baseada na posição dentro de cada volta
    const posicaoNaVolta = posicao % DISTANCIA_TOTAL;
    
    // Usa uma função senoidal para criar uma onda suave de velocidade
    // Valor entre -1 e 1, depois normalizado para 0.65 a 1.10
    const ondaVelocidade = Math.sin((posicaoNaVolta / DISTANCIA_TOTAL) * Math.PI * 2.5 + seed);
    
    // Primeira volta: mais potência (0.85 a 1.10)
    // Voltas intermediárias: varia (0.65 a 1.05)
    // Última volta: recuperação (0.75 a 1.10)
    let minModificador = 0.65;
    let maxModificador = 1.10;
    
    if (voltaAtual === 1) {
        minModificador = 0.85;
        maxModificador = 1.10;
    } else if (voltaAtual === estadoJogo.voltasTotal) {
        minModificador = 0.75;
        maxModificador = 1.10;
    }
    
    // Mapeia -1...1 para minModificador...maxModificador
    const modificador = minModificador + ((ondaVelocidade + 1) / 2) * (maxModificador - minModificador);
    return modificador;
}

// ===========================
// FUNÇÕES DE CAMPEONATO
// ===========================

// Embaralha um array
function embaralharArray(array) {
    const novoArray = [...array];
    for (let i = novoArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [novoArray[i], novoArray[j]] = [novoArray[j], novoArray[i]];
    }
    return novoArray;
}

// Gera o chaveamento (bracket) do campeonato
function gerarCampeonato() {
    const personagensArray = Object.keys(personagens);
    const embaralhados = embaralharArray(personagensArray);
    
    const campeonato = {
        rodadas: [],
        vencedores: []
    };
    
    // Cria a primeira rodada com todos os 17 personagens
    let confrontos = [];
    for (let i = 0; i < embaralhados.length - 1; i += 2) {
        confrontos.push({
            jogador1: embaralhados[i],
            jogador2: embaralhados[i + 1],
            vencedor: null,
            concluido: false
        });
    }
    
    // Se houver um número ímpar, o último jogador recebe bye (avança automaticamente)
    if (embaralhados.length % 2 === 1) {
        confrontos.push({
            jogador1: embaralhados[embaralhados.length - 1],
            jogador2: null,
            vencedor: embaralhados[embaralhados.length - 1],
            concluido: true // Bye automático
        });
    }
    
    campeonato.rodadas.push(confrontos);
    return campeonato;
}

// Avança os vencedores para a próxima rodada
function avancarRodada() {
    const rodataAtual = estadoJogo.rodataAtual;
    const campeonato = estadoJogo.campeonato;
    const vencedores = [];
    
    // Coleta todos os vencedores da rodada atual
    for (let confronto of campeonato.rodadas[rodataAtual]) {
        if (confronto.vencedor) {
            vencedores.push(confronto.vencedor);
        }
    }
    
    if (vencedores.length === 1) {
        // Fim do campeonato!
        return false;
    }
    
    // Cria a próxima rodada
    const proximosConfrontos = [];
    for (let i = 0; i < vencedores.length - 1; i += 2) {
        proximosConfrontos.push({
            jogador1: vencedores[i],
            jogador2: vencedores[i + 1],
            vencedor: null,
            concluido: false
        });
    }
    
    // Se houver um número ímpar, o último recebe bye
    if (vencedores.length % 2 === 1) {
        proximosConfrontos.push({
            jogador1: vencedores[vencedores.length - 1],
            jogador2: null,
            vencedor: vencedores[vencedores.length - 1],
            concluido: true
        });
    }
    
    campeonato.rodadas.push(proximosConfrontos);
    estadoJogo.rodataAtual++;
    estadoJogo.confrontoAtual = 0;
    return true;
}

// Salva tempo no histórico
function salvarTempo(personagem, tempo) {
    let historico = JSON.parse(localStorage.getItem('historico-corridas') || '{}');
    if (!historico[personagem]) {
        historico[personagem] = [];
    }
    historico[personagem].push({
        tempo: tempo,
        data: new Date().toLocaleDateString('pt-BR'),
        voltas: estadoJogo.voltasTotal
    });
    // Manter apenas os 10 melhores tempos
    historico[personagem].sort((a, b) => a.tempo - b.tempo);
    historico[personagem] = historico[personagem].slice(0, 10);
    localStorage.setItem('historico-corridas', JSON.stringify(historico));
}

// Carrega histórico de um personagem
function carregarHistorico(personagem) {
    const historico = JSON.parse(localStorage.getItem('historico-corridas') || '{}');
    return historico[personagem] || [];
}

// Inicializa os event listeners
function inicializarEventListeners() {
    // Clique nos personagens para seleção
    const personagensSelect = document.querySelectorAll('.personagem-select');
    personagensSelect.forEach(element => {
        element.addEventListener('click', selecionarPersonagem);
    });

    // Botões de modo
    const btnSolo = document.getElementById('btn-solo');
    const btnMultiplayer = document.getElementById('btn-multiplayer');
    const btnCampeonato = document.getElementById('btn-campeonato');
    if (btnSolo) btnSolo.addEventListener('click', () => selecionarModo('solo'));
    if (btnMultiplayer) btnMultiplayer.addEventListener('click', () => selecionarModo('multiplayer'));
    if (btnCampeonato) btnCampeonato.addEventListener('click', () => selecionarModo('campeonato'));

    // Botões de ação
    document.getElementById('btn-voltar').addEventListener('click', voltarSelecao);
    document.getElementById('btn-reiniciar').addEventListener('click', iniciarCorrida);
    document.getElementById('btn-novamente').addEventListener('click', iniciarCorrida);
    document.getElementById('btn-voltar-selecao').addEventListener('click', voltarSelecao);
    document.getElementById('btn-proximo-confronto')?.addEventListener('click', proximoConfrontoCampeonato);
    document.getElementById('btn-voltar-campeonato')?.addEventListener('click', voltarDoCampeonato);

    // Controles do teclado
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
}

// ===========================
// SELEÇÃO DE MODO
// ===========================

function selecionarModo(modo) {
    estadoJogo.modoJogo = modo;
    
    if (modo === 'campeonato') {
        // Inicia o campeonato
        estadoJogo.campeonato = gerarCampeonato();
        estadoJogo.rodataAtual = 0;
        estadoJogo.confrontoAtual = 0;
        exibirTelaChaveamento();
    } else {
        // Modos solo e multiplayer
        document.getElementById('tela-modo').style.display = 'none';
        document.getElementById('tela-selecao').style.display = 'block';
        
        // Se multiplayer, mostrar mensagem
        if (modo === 'multiplayer') {
            const titulo = document.querySelector('#tela-selecao h2');
            titulo.textContent = '🏎️ Selecione os 2 Personagens!';
            document.querySelector('.info-controles').innerHTML = '<p><strong>⌨️ Controles:</strong> Jogador 1: ← → | Jogador 2: A/D</p>';
        } else {
            const titulo = document.querySelector('#tela-selecao h2');
            titulo.textContent = '🏎️ Selecione seu Personagem!';
            document.querySelector('.info-controles').innerHTML = '<p><strong>⌨️ Controles:</strong> Use as setas ← → para acelerar/desacelerar</p>';
        }
    }
}

// ===========================
// SELEÇÃO DE PERSONAGEM
// ===========================

function selecionarPersonagem(event) {
    // Remove seleção anterior
    document.querySelectorAll('.personagem-select').forEach(el => {
        el.classList.remove('selected');
    });

    // Marca como selecionado
    const elemento = event.currentTarget;
    elemento.classList.add('selected');

    // Armazena o personagem selecionado
    const nomePersonagem = elemento.getAttribute('data-personagem');
    
    if (estadoJogo.modoJogo === 'multiplayer' && !estadoJogo.personagemSelecionado) {
        // Primeiro personagem do modo multiplayer
        estadoJogo.personagemSelecionado = nomePersonagem;
        // Mostrar mensagem para selecionar o segundo
        const titulo = document.querySelector('#tela-selecao h2');
        titulo.textContent = '🏎️ Selecione o 2º Personagem!';
    } else if (estadoJogo.modoJogo === 'multiplayer' && estadoJogo.personagemSelecionado) {
        // Segundo personagem do modo multiplayer
        estadoJogo.personagem2Selecionado = nomePersonagem;
        // Inicia a corrida
        setTimeout(() => {
            iniciarCorrida();
        }, 300);
    } else {
        // Modo solo
        estadoJogo.personagemSelecionado = nomePersonagem;
        // Inicia a corrida
        setTimeout(() => {
            iniciarCorrida();
        }, 300);
    }
}

// ===========================
// GERENCIAMENTO DO CAMPEONATO
// ===========================

function exibirTelaChaveamento() {
    document.getElementById('tela-modo').style.display = 'none';
    document.getElementById('tela-selecao').style.display = 'none';
    document.getElementById('tela-chaveamento').style.display = 'block';
    
    exibirChaveamento();
}

function exibirChaveamento() {
    const container = document.getElementById('chaveamento-container');
    container.innerHTML = '';
    
    const campeonato = estadoJogo.campeonato;
    const rodada = campeonato.rodadas[estadoJogo.rodataAtual];
    
    let htmlRodada = `<h3>🏆 Rodada ${estadoJogo.rodataAtual + 1} - ${rodada.length} Confronto${rodada.length > 1 ? 's' : ''}</h3>`;
    htmlRodada += '<div class="confrontos-list">';
    
    rodada.forEach((confronto, index) => {
        const class1 = confronto.vencedor === confronto.jogador1 ? 'vencedor' : '';
        const class2 = confronto.vencedor === confronto.jogador2 ? 'vencedor' : '';
        const statusConcluido = confronto.concluido ? ' (✅ Concluído)' : '';
        
        if (confronto.jogador2 === null) {
            // Bye automático
            htmlRodada += `
                <div class="confronto-item bye">
                    <p>${personagens[confronto.jogador1].nome} avança automaticamente 🎟️</p>
                </div>
            `;
        } else {
            htmlRodada += `
                <div class="confronto-item ${confronto.concluido ? 'concluido' : ''}">
                    <div class="confronto-resultado">
                        <p class="jogador ${class1}">${personagens[confronto.jogador1].nome}</p>
                        <p class="vs">VS</p>
                        <p class="jogador ${class2}">${personagens[confronto.jogador2].nome}</p>
                    </div>
                    ${confronto.concluido ? `<p class="vencedor-text">🏆 ${personagens[confronto.vencedor].nome}</p>` : ''}
                </div>
            `;
        }
    });
    
    htmlRodada += '</div>';
    container.innerHTML = htmlRodada;
}

function proximoConfrontoCampeonato() {
    const rodada = estadoJogo.campeonato.rodadas[estadoJogo.rodataAtual];
    const confrontosNaoConcluidos = rodada.filter(c => !c.concluido);
    
    if (confrontosNaoConcluidos.length === 0) {
        // Todos os confrontos desta rodada foram concluídos
        if (!avancarRodada()) {
            // Fim do campeonato
            exibirTelaVencedorCampeonato();
        } else {
            // Próxima rodada
            exibirChaveamento();
        }
    } else {
        // Iniciar o próximo confronto não concluído
        const proximoConfrontoIndex = rodada.findIndex(c => !c.concluido);
        estadoJogo.confrontoAtual = proximoConfrontoIndex;
        const confronto = rodada[proximoConfrontoIndex];
        
        estadoJogo.personagemSelecionado = confronto.jogador1;
        estadoJogo.personagem2Selecionado = confronto.jogador2;
        estadoJogo.modoJogo = 'multiplayer';
        
        iniciarCorrida();
    }
}

function voltarDoCampeonato() {
    estadoJogo.campeonato = null;
    estadoJogo.rodataAtual = 0;
    estadoJogo.confrontoAtual = 0;
    
    document.getElementById('tela-chaveamento').style.display = 'none';
    document.getElementById('tela-modo').style.display = 'block';
}

function exibirTelaVencedorCampeonato() {
    const campeonato = estadoJogo.campeonato;
    const rodadaFinal = campeonato.rodadas[campeonato.rodadas.length - 1];
    const campeao = rodadaFinal[0].vencedor;
    
    document.getElementById('tela-chaveamento').style.display = 'none';
    document.getElementById('tela-resultado').style.display = 'block';
    
    const resultadoHTML = `
        <h2>🏆 FIM DO CAMPEONATO! 🏆</h2>
        <div class="resultado-campeonato">
            <img src="${personagens[campeao].imagem}" alt="${personagens[campeao].nome}" class="campeao-imagem">
            <h3>${personagens[campeao].nome}</h3>
            <p class="campeao-titulo">É o CAMPEÃO! 🥇</p>
        </div>
        <button id="btn-novo-campeonato" class="btn-acao">🏁 Novo Campeonato</button>
        <button id="btn-voltar-menu" class="btn-acao">🏠 Voltar ao Menu</button>
    `;
    
    document.getElementById('tela-resultado').innerHTML = resultadoHTML;
    
    document.getElementById('btn-novo-campeonato')?.addEventListener('click', () => {
        estadoJogo.campeonato = null;
        estadoJogo.rodataAtual = 0;
        estadoJogo.confrontoAtual = 0;
        document.getElementById('tela-resultado').style.display = 'none';
        document.getElementById('tela-modo').style.display = 'block';
    });
    
    document.getElementById('btn-voltar-menu')?.addEventListener('click', voltarSelecao);
}

// ===========================
// CONTROLE DA CORRIDA
// ===========================

function iniciarCorrida() {
    // Verifica se um personagem foi selecionado
    if (!estadoJogo.personagemSelecionado) {
        alert('Por favor, selecione um personagem!');
        return;
    }

    if (estadoJogo.modoJogo === 'multiplayer' && !estadoJogo.personagem2Selecionado) {
        alert('Por favor, selecione 2 personagens para o modo multiplayer!');
        return;
    }

    // Reseta o estado do jogo
    estadoJogo.posicaoJogador = 0;
    estadoJogo.posicaoIA = 0;
    estadoJogo.posicaoJogador2 = 0;
    estadoJogo.velocidadeJogador = 0;
    estadoJogo.velocidadeIA = 0;
    estadoJogo.velocidadeJogador2 = 0;
    velocidadeTargetIA = 0;
    estadoJogo.jogoEmProgresso = false;
    estadoJogo.vencedor = null;
    estadoJogo.voltasJogador = 1;
    estadoJogo.voltasIA = 1;
    estadoJogo.voltasJogador2 = 1;

    // Gera velocidades aleatórias para os personagens
    estadoJogo.velocidadeMaxJogador = gerarVelocidadeAleatoria();
    estadoJogo.velocidadeMaxJogador2 = gerarVelocidadeAleatoria();
    estadoJogo.velocidadeMaxIA = gerarVelocidadeAleatoria();

    // Gera seeds aleatórias para cada personagem (cria padrões diferentes de fadiga)
    estadoJogo.seedJogador = Math.random() * Math.PI * 2;
    estadoJogo.seedJogador2 = Math.random() * Math.PI * 2;
    estadoJogo.seedIA = Math.random() * Math.PI * 2;

    // Troca para tela de jogo
    document.getElementById('tela-modo').style.display = 'none';
    document.getElementById('tela-selecao').style.display = 'none';
    document.getElementById('tela-chaveamento').style.display = 'none';
    document.getElementById('tela-resultado').style.display = 'none';
    document.getElementById('tela-jogo').style.display = 'block';

    // Atualiza imagens dos personagens
    const personagem = personagens[estadoJogo.personagemSelecionado];
    document.getElementById('jogador').src = personagem.imagem;

    if (estadoJogo.modoJogo === 'solo') {
        // Modo solo: VS IA
        const personagemIA = Object.keys(personagens)[Math.floor(Math.random() * Object.keys(personagens).length)];
        document.getElementById('ia').src = personagens[personagemIA].imagem;
        document.querySelector('.vs').textContent = 'VS IA';
    } else {
        // Modo multiplayer ou campeonato: VS outro jogador
        const personagem2 = personagens[estadoJogo.personagem2Selecionado];
        document.getElementById('ia').src = personagem2.imagem;
        document.querySelector('.vs').textContent = 'VS';
    }

    // Mostra/esconde botões
    document.getElementById('btn-reiniciar').style.display = 'none';
    document.getElementById('btn-voltar').style.display = 'inline-block';

    // Inicia a contagem regressiva
    iniciarContagemRegressiva();
}

// ===========================
// CONTAGEM REGRESSIVA
// ===========================

function iniciarContagemRegressiva() {
    estadoJogo.contagemEmProgresso = true;
    let contador = 3;
    const statusElement = document.getElementById('status-jogo');
    
    function exibirContagem() {
        if (contador > 0) {
            statusElement.textContent = contador;
            statusElement.style.fontSize = '48px';
            statusElement.style.fontWeight = 'bold';
            statusElement.style.color = '#ff6b6b';
            contador--;
            setTimeout(exibirContagem, 1000);
        } else {
            // Contagem acabou, inicia o jogo
            statusElement.textContent = 'LARGADA! 🏁';
            statusElement.style.fontSize = '36px';
            statusElement.style.color = '#51cf66';
            setTimeout(() => {
                statusElement.textContent = 'Use as setas ← → para se mover!';
                statusElement.style.fontSize = '16px';
                statusElement.style.color = '#000';
                estadoJogo.contagemEmProgresso = false;
                estadoJogo.jogoEmProgresso = true;
                estadoJogo.tempoInicio = Date.now();
                atualizarJogo();
            }, 500);
        }
    }
    
    exibirContagem();
}

// ===========================
// CONTROLES DO TECLADO
// ===========================

const teclasPresionadas = {
    ArrowLeft: false,
    ArrowRight: false,
    KeyA: false,
    KeyD: false
};

function handleKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        teclasPresionadas[event.key] = true;
        event.preventDefault();
    }
    if ((event.key === 'a' || event.key === 'A') && estadoJogo.modoJogo === 'multiplayer') {
        teclasPresionadas['KeyA'] = true;
        event.preventDefault();
    }
    if ((event.key === 'd' || event.key === 'D') && estadoJogo.modoJogo === 'multiplayer') {
        teclasPresionadas['KeyD'] = true;
        event.preventDefault();
    }
}

function handleKeyUp(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        teclasPresionadas[event.key] = false;
        event.preventDefault();
    }
    if ((event.key === 'a' || event.key === 'A') && estadoJogo.modoJogo === 'multiplayer') {
        teclasPresionadas['KeyA'] = false;
        event.preventDefault();
    }
    if ((event.key === 'd' || event.key === 'D') && estadoJogo.modoJogo === 'multiplayer') {
        teclasPresionadas['KeyD'] = false;
        event.preventDefault();
    }
}

// ===========================
// LOOP PRINCIPAL DO JOGO
// ===========================

function atualizarJogo() {
    if (!estadoJogo.jogoEmProgresso) {
        return;
    }

    // Atualiza velocidade do jogador baseado no input
    // Calcula a velocidade máxima com modificador de fadiga/recuperação
    const velocidadeMaxJogadorAtual = estadoJogo.velocidadeMaxJogador * 
        calcularModificadorVelocidade(estadoJogo.posicaoJogador, estadoJogo.voltasJogador, estadoJogo.seedJogador);
    
    if (teclasPresionadas.ArrowRight) {
        estadoJogo.velocidadeJogador = Math.min(
            estadoJogo.velocidadeJogador + 0.3,
            velocidadeMaxJogadorAtual
        );
    } else if (teclasPresionadas.ArrowLeft) {
        estadoJogo.velocidadeJogador = Math.max(
            estadoJogo.velocidadeJogador - 0.3,
            0
        );
    } else {
        // Desaceleração natural
        estadoJogo.velocidadeJogador = Math.max(
            estadoJogo.velocidadeJogador - 0.2,
            0
        );
    }

    // Se multiplayer, atualiza velocidade do jogador 2
    if (estadoJogo.modoJogo === 'multiplayer') {
        const velocidadeMaxJogador2Atual = estadoJogo.velocidadeMaxJogador2 * 
            calcularModificadorVelocidade(estadoJogo.posicaoJogador2, estadoJogo.voltasJogador2, estadoJogo.seedJogador2);
        
        if (teclasPresionadas.KeyD) {
            estadoJogo.velocidadeJogador2 = Math.min(
                estadoJogo.velocidadeJogador2 + 0.3,
                velocidadeMaxJogador2Atual
            );
        } else if (teclasPresionadas.KeyA) {
            estadoJogo.velocidadeJogador2 = Math.max(
                estadoJogo.velocidadeJogador2 - 0.3,
                0
            );
        } else {
            // Desaceleração natural
            estadoJogo.velocidadeJogador2 = Math.max(
                estadoJogo.velocidadeJogador2 - 0.2,
                0
            );
        }
    } else {
        // IA move com comportamento aleatório
        atualizarVelocidadeIA();
    }

    // Atualiza posições
    estadoJogo.posicaoJogador += estadoJogo.velocidadeJogador;
    if (estadoJogo.modoJogo === 'multiplayer') {
        estadoJogo.posicaoJogador2 += estadoJogo.velocidadeJogador2;
    } else {
        estadoJogo.posicaoIA += estadoJogo.velocidadeIA;
    }

    // Verifica se alguém completou uma volta
    if (estadoJogo.modoJogo === 'multiplayer') {
        // Multiplicador
        if (estadoJogo.posicaoJogador >= DISTANCIA_TOTAL && estadoJogo.voltasJogador <= estadoJogo.voltasTotal) {
            estadoJogo.posicaoJogador = 0;
            estadoJogo.voltasJogador++;
        }
        if (estadoJogo.posicaoJogador2 >= DISTANCIA_TOTAL && estadoJogo.voltasJogador2 <= estadoJogo.voltasTotal) {
            estadoJogo.posicaoJogador2 = 0;
            estadoJogo.voltasJogador2++;
        }
    } else {
        // Solo
        if (estadoJogo.posicaoJogador >= DISTANCIA_TOTAL && estadoJogo.voltasJogador <= estadoJogo.voltasTotal) {
            estadoJogo.posicaoJogador = 0;
            estadoJogo.voltasJogador++;
        }
        if (estadoJogo.posicaoIA >= DISTANCIA_TOTAL && estadoJogo.voltasIA <= estadoJogo.voltasTotal) {
            estadoJogo.posicaoIA = 0;
            estadoJogo.voltasIA++;
        }
    }

    // Limita a posição ao final da pista
    estadoJogo.posicaoJogador = Math.min(estadoJogo.posicaoJogador, DISTANCIA_TOTAL);
    if (estadoJogo.modoJogo === 'multiplayer') {
        estadoJogo.posicaoJogador2 = Math.min(estadoJogo.posicaoJogador2, DISTANCIA_TOTAL);
    } else {
        estadoJogo.posicaoIA = Math.min(estadoJogo.posicaoIA, DISTANCIA_TOTAL);
    }

    // Atualiza visual
    atualizarTela();

    // Verifica se alguém venceu
    let jogadorTerminou = estadoJogo.voltasJogador > estadoJogo.voltasTotal;
    let iaTerminou = estadoJogo.voltasIA > estadoJogo.voltasTotal;
    let jogador2Terminou = estadoJogo.voltasJogador2 > estadoJogo.voltasTotal;

    if (jogadorTerminou || iaTerminou || jogador2Terminou) {
        finalizarCorrida();
        return;
    }

    // Continua o loop
    requestAnimationFrame(atualizarJogo);
}

// ===========================
// IA DO JOGO
// ===========================

let velocidadeTargetIA = 0;

function atualizarVelocidadeIA() {
    // Comportamento da IA: acelera, desacelera e varia a velocidade usando a velocidade máxima aleatória gerada
    const velocidadeMaxIABase = estadoJogo.velocidadeMaxIA;
    const velocidadeMaxIAAtual = velocidadeMaxIABase * 
        calcularModificadorVelocidade(estadoJogo.posicaoIA, estadoJogo.voltasIA, estadoJogo.seedIA);
    const distanciaRestante = DISTANCIA_TOTAL - estadoJogo.posicaoIA;
    
    // 70% de chance de tentar acelerar
    if (Math.random() < 0.7) {
        velocidadeTargetIA = Math.min(
            velocidadeTargetIA + 0.2,
            velocidadeMaxIAAtual * 0.9
        );
    } else {
        // 30% de chance de desacelerar um pouco
        velocidadeTargetIA = Math.max(
            velocidadeTargetIA - 0.15,
            velocidadeMaxIAAtual * 0.5
        );
    }

    // Suaviza a mudança de velocidade
    estadoJogo.velocidadeIA += (velocidadeTargetIA - estadoJogo.velocidadeIA) * 0.1;
    estadoJogo.velocidadeIA = Math.max(0, estadoJogo.velocidadeIA);
    estadoJogo.velocidadeIA = Math.min(estadoJogo.velocidadeIA, velocidadeMaxIAAtual);
}

// ===========================
// ATUALIZAÇÃO VISUAL
// ===========================

function atualizarTela() {
    // Calcula a porcentagem de progresso baseada nas voltas individuais
    let percentualJogador = ((estadoJogo.voltasJogador - 1) * 100 + (estadoJogo.posicaoJogador / DISTANCIA_TOTAL) * 100) / estadoJogo.voltasTotal;
    let percentualIA;
    
    if (estadoJogo.modoJogo === 'multiplayer') {
        percentualIA = ((estadoJogo.voltasJogador2 - 1) * 100 + (estadoJogo.posicaoJogador2 / DISTANCIA_TOTAL) * 100) / estadoJogo.voltasTotal;
    } else {
        percentualIA = ((estadoJogo.voltasIA - 1) * 100 + (estadoJogo.posicaoIA / DISTANCIA_TOTAL) * 100) / estadoJogo.voltasTotal;
    }

    // Atualiza posição visual dos personagens
    const pistasJogador = document.getElementById('pista-jogador');
    const pistaIA = document.getElementById('pista-ia');
    const jogador = document.getElementById('jogador');
    const ia = document.getElementById('ia');

    const larguraPista = pistasJogador.offsetWidth - 100;
    const posVisualJogador = (larguraPista * (estadoJogo.posicaoJogador / DISTANCIA_TOTAL)) / 100;
    jogador.style.left = (20 + posVisualJogador * 100) + 'px';
    
    if (estadoJogo.modoJogo === 'multiplayer') {
        const posVisualJogador2 = (larguraPista * (estadoJogo.posicaoJogador2 / DISTANCIA_TOTAL)) / 100;
        ia.style.left = (20 + posVisualJogador2 * 100) + 'px';
    } else {
        const posVisualIA = (larguraPista * (estadoJogo.posicaoIA / DISTANCIA_TOTAL)) / 100;
        ia.style.left = (20 + posVisualIA * 100) + 'px';
    }

    // Atualiza placar
    document.getElementById('posicao-jogador').textContent = Math.round(percentualJogador) + '%';
    document.getElementById('posicao-ia').textContent = Math.round(percentualIA) + '%';

    // Atualiza contador de voltas
    const contadorVoltas = document.getElementById('contador-voltas');
    if (contadorVoltas) {
        if (estadoJogo.modoJogo === 'multiplayer') {
            contadorVoltas.textContent = `J1: ${estadoJogo.voltasJogador}/${estadoJogo.voltasTotal} | J2: ${estadoJogo.voltasJogador2}/${estadoJogo.voltasTotal}`;
        } else {
            contadorVoltas.textContent = `Sua Volta: ${estadoJogo.voltasJogador}/${estadoJogo.voltasTotal} | IA: ${estadoJogo.voltasIA}/${estadoJogo.voltasTotal}`;
        }
    }

    // Atualiza status
    const statusElement = document.getElementById('status-jogo');
    if (percentualJogador > percentualIA) {
        statusElement.textContent = '✨ Você está na frente! Continue!';
        statusElement.style.color = '#28a745';
    } else if (percentualJogador < percentualIA) {
        statusElement.textContent = '⚡ Seu oponente está na frente! Acelere!';
        statusElement.style.color = '#dc3545';
    } else {
        statusElement.textContent = '🔥 Vocês estão empatados!';
        statusElement.style.color = '#ffc107';
    }
}

// ===========================
// FINALIZAÇÃO DO JOGO
// ===========================

function mostrarHistorico(personagem) {
    const historico = carregarHistorico(personagem);
    const containerHistorico = document.getElementById('historico-container');
    const listaHistorico = document.getElementById('lista-historico');

    if (historico.length > 0) {
        containerHistorico.style.display = 'block';
        listaHistorico.innerHTML = '';

        historico.slice(0, 5).forEach((registro, index) => {
            const item = document.createElement('div');
            item.className = 'historico-item';
            item.innerHTML = `
                <span class="historico-item-posicao">#${index + 1}</span>
                <span class="historico-item-tempo">${registro.tempo}s</span>
                <span class="historico-item-data">${registro.data}</span>
            `;
            listaHistorico.appendChild(item);
        });
    } else {
        containerHistorico.style.display = 'none';
    }
}

function finalizarCorrida() {
    estadoJogo.jogoEmProgresso = false;

    // Calcula o tempo decorrido
    const tempoDecorrido = Math.round((Date.now() - estadoJogo.tempoInicio) / 1000);

    // Monta a tela de resultado
    const tituloResultado = document.getElementById('titulo-resultado');
    const detalhesResultado = document.getElementById('detalhes-resultado');
    const personagem = personagens[estadoJogo.personagemSelecionado];

    if (estadoJogo.modoJogo === 'solo') {
        // Modo solo: VS IA
        // Determina o vencedor pela volta completada
        if (estadoJogo.voltasJogador > estadoJogo.voltasTotal && estadoJogo.voltasIA <= estadoJogo.voltasTotal) {
            estadoJogo.vencedor = 'jogador';
        } else if (estadoJogo.voltasIA > estadoJogo.voltasTotal && estadoJogo.voltasJogador <= estadoJogo.voltasTotal) {
            estadoJogo.vencedor = 'ia';
        } else {
            // Se ambos terminaram, quem chegou primeiro
            if (estadoJogo.voltasJogador > estadoJogo.voltasIA) {
                estadoJogo.vencedor = 'jogador';
            } else if (estadoJogo.voltasIA > estadoJogo.voltasJogador) {
                estadoJogo.vencedor = 'ia';
            } else {
                // Mesma volta, quem está mais à frente
                estadoJogo.vencedor = estadoJogo.posicaoJogador > estadoJogo.posicaoIA ? 'jogador' : 'ia';
            }
        }

        if (estadoJogo.vencedor === 'jogador') {
            tituloResultado.textContent = '🎉 VOCÊ VENCEU! 🎉';
            tituloResultado.style.color = '#28a745';
            detalhesResultado.innerHTML = `
                <p><strong>Parabéns!</strong> Você completou ${estadoJogo.voltasTotal} voltas primeiro!</p>
                <p>Personagem: <strong>${personagem.nome}</strong></p>
                <p>Tempo: ${tempoDecorrido}s</p>
            `;
            // Salva o tempo no histórico
            salvarTempo(estadoJogo.personagemSelecionado, tempoDecorrido);
            mostrarHistorico(estadoJogo.personagemSelecionado);
        } else {
            tituloResultado.textContent = '😢 VOCÊ PERDEU! 😢';
            tituloResultado.style.color = '#dc3545';
            detalhesResultado.innerHTML = `
                <p>A IA conseguiu completar as ${estadoJogo.voltasTotal} voltas primeiro!</p>
                <p>Seu personagem: <strong>${personagem.nome}</strong></p>
                <p>Tempo da corrida: ${tempoDecorrido}s</p>
                <p>Não desista! Tente novamente!</p>
            `;
        }
    } else {
        // Modo multiplayer
        const personagem2 = personagens[estadoJogo.personagem2Selecionado];
        
        if (estadoJogo.voltasJogador > estadoJogo.voltasTotal && estadoJogo.voltasJogador2 <= estadoJogo.voltasTotal) {
            estadoJogo.vencedor = 'jogador1';
        } else if (estadoJogo.voltasJogador2 > estadoJogo.voltasTotal && estadoJogo.voltasJogador <= estadoJogo.voltasTotal) {
            estadoJogo.vencedor = 'jogador2';
        } else {
            // Se ambos terminaram, quem chegou primeiro
            if (estadoJogo.voltasJogador > estadoJogo.voltasJogador2) {
                estadoJogo.vencedor = 'jogador1';
            } else if (estadoJogo.voltasJogador2 > estadoJogo.voltasJogador) {
                estadoJogo.vencedor = 'jogador2';
            } else {
                // Mesma volta, quem está mais à frente
                if (estadoJogo.posicaoJogador > estadoJogo.posicaoJogador2) {
                    estadoJogo.vencedor = 'jogador1';
                } else if (estadoJogo.posicaoJogador2 > estadoJogo.posicaoJogador) {
                    estadoJogo.vencedor = 'jogador2';
                } else {
                    estadoJogo.vencedor = 'empate';
                }
            }
        }

        if (estadoJogo.vencedor === 'jogador1') {
            tituloResultado.textContent = '🎉 JOGADOR 1 VENCEU! 🎉';
            tituloResultado.style.color = '#28a745';
            detalhesResultado.innerHTML = `
                <p><strong>Parabéns ${personagem.nome}!</strong> Você completou ${estadoJogo.voltasTotal} voltas primeiro!</p>
                <p>Tempo: ${tempoDecorrido}s</p>
            `;
            salvarTempo(estadoJogo.personagemSelecionado, tempoDecorrido);
            mostrarHistorico(estadoJogo.personagemSelecionado);
        } else if (estadoJogo.vencedor === 'jogador2') {
            tituloResultado.textContent = '🎉 JOGADOR 2 VENCEU! 🎉';
            tituloResultado.style.color = '#28a745';
            detalhesResultado.innerHTML = `
                <p><strong>Parabéns ${personagem2.nome}!</strong> Você completou ${estadoJogo.voltasTotal} voltas primeiro!</p>
                <p>Tempo: ${tempoDecorrido}s</p>
            `;
            salvarTempo(estadoJogo.personagem2Selecionado, tempoDecorrido);
            mostrarHistorico(estadoJogo.personagem2Selecionado);
        } else {
            tituloResultado.textContent = '🤝 EMPATE!';
            tituloResultado.style.color = '#ffc107';
            detalhesResultado.innerHTML = `
                <p>Ambos os jogadores completaram ${estadoJogo.voltasTotal} voltas ao mesmo tempo!</p>
                <p>Tempo: ${tempoDecorrido}s</p>
            `;
        }
    }

    // Mostra a tela de resultado
    document.getElementById('tela-jogo').style.display = 'none';
    document.getElementById('tela-resultado').style.display = 'block';
    document.getElementById('btn-reiniciar').style.display = 'inline-block';

    // Se for um confronto de campeonato, registra o vencedor
    if (estadoJogo.campeonato) {
        const confronto = estadoJogo.campeonato.rodadas[estadoJogo.rodataAtual][estadoJogo.confrontoAtual];
        if (estadoJogo.vencedor === 'jogador1') {
            confronto.vencedor = estadoJogo.personagemSelecionado;
        } else if (estadoJogo.vencedor === 'jogador2') {
            confronto.vencedor = estadoJogo.personagem2Selecionado;
        }
        confronto.concluido = true;
        
        // Adiciona botão para próximo confronto
        const btnProximo = document.createElement('button');
        btnProximo.id = 'btn-proximo-confronto';
        btnProximo.className = 'btn-acao';
        btnProximo.textContent = '🏁 Próximo Confronto';
        btnProximo.addEventListener('click', proximoConfrontoCampeonato);
        document.getElementById('detalhes-resultado').appendChild(btnProximo);
    }
}

// ===========================
// CONTROLE DE TELAS
// ===========================

function voltarSelecao() {
    estadoJogo.jogoEmProgresso = false;
    estadoJogo.personagemSelecionado = null;
    estadoJogo.personagem2Selecionado = null;
    
    // Remove seleção de personagens
    document.querySelectorAll('.personagem-select').forEach(el => {
        el.classList.remove('selected');
    });

    // Mostra tela de modo
    document.getElementById('tela-modo').style.display = 'block';
    document.getElementById('tela-selecao').style.display = 'none';
    document.getElementById('tela-jogo').style.display = 'none';
    document.getElementById('tela-resultado').style.display = 'none';
}

// ===========================
// INICIALIZAÇÃO
// ===========================

// Inicializa o jogo quando a página carrega
document.addEventListener('DOMContentLoaded', inicializarEventListeners);
