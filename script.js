// VARIÁVEIS DE GESTÃO DE ESTADO (MECÂNICA PRO)
let emissaoAcumulada = 0;
let carbonoMitigado = 0;
let pontuacao = 0;
let jogoAtivo = true;
let loopJogo;

function obterTimestamp() {
    const agora = new Date();
    return agora.toLocaleTimeString('pt-BR');
}

function adicionarLog(mensagem) {
    const lista = document.getElementById('lista-historico');
    const vazio = lista.querySelector('.vazio');
    if (vazio) vazio.remove();

    const item = document.createElement('div');
    item.className = 'item-historico';
    item.innerHTML = `<span>${mensagem}</span> <span class="timestamp">${obterTimestamp()}</span>`;
    lista.insertBefore(item, lista.firstChild);
}

// INICIALIZADOR: Dispara o motor de emissão autônomo
function iniciarLoopEmissao() {
    loopJogo = setInterval(() => {
        if (!jogoAtivo) return;

        // Geração contínua de carbono decorrente da atividade produtiva padrão
        emissaoAcumulada += 15;
        
        atualizarCalculos();
        verificarCondicoes();
    }, 2000);
}

// CAPTURA DE COMANDOS DO JOGADOR
function jogarAcao(tipo) {
    if (!jogoAtivo) return;

    if (tipo === 'arvore') {
        carbonoMitigado += 40;
        pontuacao += 15;
        adicionarLog("🌳 Reflorestamento: Inseridas espécies arbóreas nativas (-40 kg CO₂).");
    } else if (tipo === 'solar') {
        carbonoMitigado += 30;
        pontuacao += 10;
        adicionarLog("☀️ Energia: Conectada planta de matriz solar no bloco de bombeamento (-30 kg CO₂).");
    } else if (tipo === 'direto') {
        carbonoMitigado += 25;
        pontuacao += 8;
        adicionarLog("🌾 Conservação: Plantio Direto estruturado para retenção de matéria orgânica (-25 kg CO₂).");
    } else if (tipo === 'biogas') {
        carbonoMitigado += 50;
        pontuacao += 20;
        adicionarLog("🔋 Bioeconomia: Dejetos direcionados ao biodigestor de ciclo fechado (-50 kg CO₂).");
    }

    // Gerencia o destravamento dinâmico de medalhas por pontuação/mitigação parcial
    verificarConquistas();
    atualizarCalculos();
    verificarCondicoes();
}

// ATUALIZAÇÃO DA CAMADA VISUAL E MUDANÇAS DE ESTADO CSS
function atualizarCalculos() {
    const balanco = carbonoMitigado - emissaoAcumulada;

    document.getElementById('txt-emissao').innerText = emissaoAcumulada + " kg";
    document.getElementById('txt-mitigado').innerText = carbonoMitigado + " kg";
    document.getElementById('txt-balanco').innerText = (balanco >= 0 ? "+" : "") + balanco + " kg";
    document.getElementById('txt-score').innerText = pontuacao + " pts";

    // Mapeamento das barras com limite técnico de 150kg para colapso crítico
    let pctPoluicao = Math.min(100, Math.floor((emissaoAcumulada / 150) * 100));
    document.getElementById('lbl-poluicao').innerText = pctPoluicao + "%";
    document.getElementById('barra-poluicao').style.width = pctPoluicao + "%";

    // EFEITO ULTRA: Ativa o alerta visual em toda a página se passar de 75% de crise
    if (pctPoluicao >= 75) {
        document.body.classList.add('alerta-emergencia');
    } else {
        document.body.classList.remove('alerta-emergencia');
    }

    let pctNeutralidade = 0;
    if (emissaoAcumulada > 0) {
        pctNeutralidade = Math.min(100, Math.floor((carbonoMitigado / emissaoAcumulada) * 100));
    }
    document.getElementById('lbl-neutralidade').innerText = pctNeutralidade + "%";
    document.getElementById('barra-neutralidade').style.width = pctNeutralidade + "%";
}

// SISTEMA DE RECOMPENSAS DINÂMICAS
function verificarConquistas() {
    if (carbonoMitigado >= 100) {
        document.getElementById('med-bronze').className = "medalha desbloqueada";
    }
    if (carbonoMitigado >= 250) {
        document.getElementById('med-prata').className = "medalha desbloqueada";
    }
}

// AVALIAÇÃO DE CRITÉRIOS DE FIM DE JOGO E IA
function verificarCondicoes() {
    const telaStatus = document.getElementById('tela-status-jogo');
    const iaResposta = document.getElementById('ia-resposta');

    // Condição de Vitória: Alcançar o equilíbrio perfeito após o estabelecimento da safra ativa
    if (carbonoMitigado >= emissaoAcumulada && emissaoAcumulada >= 60) {
        jogoAtivo = false;
        clearInterval(loopJogo);
        desativarBotoes(true);
        document.body.classList.remove('alerta-emergencia');
        
        document.getElementById('med-ouro').className = "medalha desbloqueada";
        telaStatus.className = "alerta-jogo status-vitoria";
        telaStatus.innerText = "🏆 PERFEITO! Balanço neutro atingido com alto desempenho tecnológico!";
        
        iaResposta.innerText = "🤖 RELATÓRIO DA IA RURAL: Auditoria concluída com sucesso. A propriedade atingiu a meta de neutralidade hídrica e gasosa. A simulação demonstrou na prática o cumprimento do edital Agrinho 2026: uma produção forte e altamente competitiva que preserva as reservas florestais nativas de forma simbiótica.";
        
        document.getElementById('btn-reiniciar').style.display = "block";
        adicionarLog("🏆 Sucesso técnico: Auditoria internacional validou os créditos de carbono.");
    } 
    // Condição de Derrota: O ecossistema atingiu o limite de saturação gasosa
    else if (emissaoAcumulada >= 150) {
        jogoAtivo = false;
        clearInterval(loopJogo);
        desativarBotoes(true);
        document.body.classList.remove('alerta-emergencia');

        telaStatus.className = "alerta-jogo status-derrota";
        telaStatus.innerText = "🚨 CRÍTICO: Sobrecarga atmosférica! O ecossistema rural entrou em colapso.";
        
        iaResposta.innerText = "🤖 RELATÓRIO DA IA RURAL: Diagnóstico negativo. A velocidade de emissão do maquinário superou a capacidade de renovação biológica da fazenda. É obrigatório paralisar as operações e aplicar técnicas imediatas de plantio sustentável direto.";
        
        document.getElementById('btn-reiniciar').style.display = "block";
        adicionarLog("🚨 Alerta Crítico: Limite antropogênico superado. Safra interrompida.");
    }
}

function desativarBotoes(estado) {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`btn-act${i}`).disabled = estado;
    }
}

function reiniciarJogo() {
    clearInterval(loopJogo);
    emissaoAcumulada = 0;
    carbonoMitigado = 0;
    pontuacao = 0;
    jogoAtivo = true;
    
    document.getElementById('btn-reiniciar').style.display = "none";
    document.getElementById('med-bronze').className = "medalha bloqueada";
    document.getElementById('med-prata').className = "medalha bloqueada";
    document.getElementById('med-ouro').className = "medalha bloqueada";
    
    const telaStatus = document.getElementById('tela-status-jogo');
    telaStatus.className = "alerta-jogo status-rodando";
    telaStatus.innerText = "🚜 Ciclo ativo: Maquinário operando e gerando alimentos...";
    
    document.getElementById('ia-resposta').innerText = "Análise preditiva em espera. Execute ações na fazenda para iniciar a avaliação.";
    
    desativarBotoes(false);
    atualizarCalculos();
    adicionarLog("🔄 Sistema reiniciado. Nova janela de cultivo aberta.");
    iniciarLoopEmissao();
}

window.onload = () => {
    atualizarCalculos();
    iniciarLoopEmissao();
};

function scrollPara(idAlvo) {
    document.querySelector(idAlvo).scrollIntoView({ behavior: 'smooth' });
}

function alternarTema() {
    const htmlElement = document.documentElement;
    const botao = document.getElementById('btn-tema');

    if (htmlElement.getAttribute('data-tema') === 'light') {
        htmlElement.removeAttribute('data-tema');
        botao.innerText = "🌙 Modo Noite";
    } else {
        htmlElement.setAttribute('data-tema', 'light');
        botao.innerText = "☀️ Modo Dia";
    }
}