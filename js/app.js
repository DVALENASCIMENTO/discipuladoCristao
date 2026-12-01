
/* ==========================================================
   DISCIPULADO CRISTÃO
   MINISTÉRIO ATALAIA
   app.js — VERSÃO ATUALIZADA
========================================================== */

"use strict";


/* ==========================================================
   1. ELEMENTOS PRINCIPAIS
========================================================== */

const audios = Array.from(document.querySelectorAll("audio"));

const modulos = document.querySelectorAll(".curso.series");

const botoesModulos = document.querySelectorAll(
    ".curso-btn.series-header"
);

const accordions = document.querySelectorAll(
    ".lesson-accordion"
);

const body = document.body;


/* ==========================================================
   2. CHAVES DE ARMAZENAMENTO
========================================================== */

const CHAVES = {
    audioAtual: "discipulado-audio",
    progresso: "discipulado-progresso",
    moduloAberto: "discipulado-modulo-aberto",
    mensagensAbertas: "discipulado-mensagens-abertas",
    velocidade: "discipulado-velocidade"
};


/* ==========================================================
   3. VARIÁVEIS
========================================================== */

let indiceAtual = 0;

let audioAtual = null;

let velocidade = 1;

let eventoInstalacao = null;

let progresso = {};

let temposSalvos = {};

let avancandoAutomaticamente = false;


/* ==========================================================
   4. FUNÇÕES DE ARMAZENAMENTO
========================================================== */

/*
   Protege o código contra erros de armazenamento.
*/

function lerStorage(chave, valorPadrao = null) {

    try {

        const valor = localStorage.getItem(chave);

        return valor !== null ? valor : valorPadrao;

    } catch (erro) {

        console.warn("Não foi possível acessar o armazenamento.", erro);

        return valorPadrao;

    }

}


function gravarStorage(chave, valor) {

    try {

        localStorage.setItem(chave, valor);

        return true;

    } catch (erro) {

        console.warn("Não foi possível salvar os dados.", erro);

        return false;

    }

}


function removerStorage(chave) {

    try {

        localStorage.removeItem(chave);

    } catch (erro) {

        console.warn("Não foi possível remover os dados.", erro);

    }

}


/* ==========================================================
   5. CARREGAR PROGRESSO SALVO
========================================================== */

function carregarProgresso() {

    try {

        progresso = JSON.parse(
            lerStorage(CHAVES.progresso, "{}")
        );

        if (
            !progresso ||
            typeof progresso !== "object" ||
            Array.isArray(progresso)
        ) {

            progresso = {};

        }

    } catch (erro) {

        progresso = {};

    }

}


function carregarIndiceAudio() {

    const salvo = Number(
        lerStorage(CHAVES.audioAtual, "0")
    );

    if (
        Number.isInteger(salvo) &&
        salvo >= 0 &&
        salvo < audios.length
    ) {

        indiceAtual = salvo;

    } else {

        indiceAtual = 0;

    }

}


function carregarVelocidade() {

    const salva = Number(
        lerStorage(CHAVES.velocidade, "1")
    );

    const velocidadesPermitidas = [
        1,
        1.25,
        1.5,
        2
    ];

    velocidade = velocidadesPermitidas.includes(salva)
        ? salva
        : 1;

}


/* ==========================================================
   6. SALVAR PROGRESSO
========================================================== */

function salvarProgresso() {

    gravarStorage(
        CHAVES.progresso,
        JSON.stringify(progresso)
    );

}


function salvarIndiceAudio() {

    gravarStorage(
        CHAVES.audioAtual,
        String(indiceAtual)
    );

}


/* ==========================================================
   7. CONTROLE DOS MÓDULOS
========================================================== */

/*
   Cada módulo abre e fecha pelo botão .curso-btn.
*/

function abrirModulo(modulo) {

    if (!modulo) return;

    modulos.forEach(outroModulo => {

        const botao = outroModulo.querySelector(
            ".curso-btn.series-header"
        );

        const conteudo = outroModulo.querySelector(
            ".series-content"
        );

        const estaAberto = outroModulo === modulo;

        outroModulo.classList.toggle(
            "open",
            estaAberto
        );

        if (botao) {

            botao.setAttribute(
                "aria-expanded",
                String(estaAberto)
            );

        }

        if (conteudo) {

            conteudo.hidden = !estaAberto;

        }

    });

    gravarStorage(
        CHAVES.moduloAberto,
        modulo.id
    );

}


function fecharModulos() {

    modulos.forEach(modulo => {

        const botao = modulo.querySelector(
            ".curso-btn.series-header"
        );

        const conteudo = modulo.querySelector(
            ".series-content"
        );

        modulo.classList.remove("open");

        if (botao) {

            botao.setAttribute(
                "aria-expanded",
                "false"
            );

        }

        if (conteudo) {

            conteudo.hidden = true;

        }

    });

    removerStorage(CHAVES.moduloAberto);

}


/* ==========================================================
   8. EVENTOS DOS MÓDULOS
========================================================== */

botoesModulos.forEach(botao => {

    botao.addEventListener("click", () => {

        const modulo = botao.closest(".curso.series");

        if (!modulo) return;

        const jaAberto = modulo.classList.contains("open");

        if (jaAberto) {

            fecharModulos();

        } else {

            abrirModulo(modulo);

        }

    });

});


/* ==========================================================
   9. RESTAURAR MÓDULO ABERTO
========================================================== */

function restaurarModulo() {

    const moduloSalvo = lerStorage(
        CHAVES.moduloAberto
    );

    const modulo = moduloSalvo
        ? document.getElementById(moduloSalvo)
        : null;

    if (modulo && modulo.classList.contains("curso")) {

        abrirModulo(modulo);

    } else {

        fecharModulos();

    }

}


/* ==========================================================
   10. ACCORDION DAS MENSAGENS
========================================================== */

/*
   Cada mensagem utiliza <details> e <summary>.
   O navegador controla a abertura nativamente.
   Este código salva e restaura as mensagens abertas.
*/

function obterMensagensAbertas() {

    try {

        const dados = JSON.parse(
            lerStorage(CHAVES.mensagensAbertas, "[]")
        );

        return Array.isArray(dados) ? dados : [];

    } catch (erro) {

        return [];

    }

}


function salvarMensagensAbertas() {

    const abertas = [];

    accordions.forEach(accordion => {

        if (!accordion.open) return;

        const artigo = accordion.closest(
            "[data-lesson-id]"
        );

        if (artigo) {

            abertas.push(
                artigo.dataset.lessonId
            );

        }

    });

    gravarStorage(
        CHAVES.mensagensAbertas,
        JSON.stringify(abertas)
    );

}


function restaurarMensagensAbertas() {

    const abertas = obterMensagensAbertas();

    accordions.forEach(accordion => {

        const artigo = accordion.closest(
            "[data-lesson-id]"
        );

        if (!artigo) return;

        accordion.open = abertas.includes(
            artigo.dataset.lessonId
        );

    });

}


/* ==========================================================
   11. EVENTOS DOS ACCORDIONS
========================================================== */

accordions.forEach(accordion => {

    accordion.addEventListener("toggle", () => {

        salvarMensagensAbertas();

    });

});


/* ==========================================================
   12. PREPARAÇÃO DOS ÁUDIOS
========================================================== */

audios.forEach((audio, indice) => {

    audio.dataset.index = String(indice);

    /*
       Mantém o carregamento econômico.
    */

    audio.preload = "metadata";

    /*
       Aplica a velocidade escolhida.
    */

    audio.playbackRate = velocidade;

});


/* ==========================================================
   13. PARAR TODOS OS ÁUDIOS
========================================================== */

function pararTodosAudios() {

    audios.forEach(audio => {

        audio.pause();

    });

}


/* ==========================================================
   14. TOCAR ÁUDIO
========================================================== */

async function tocarAudio(indice) {

    if (
        !Number.isInteger(indice) ||
        indice < 0 ||
        indice >= audios.length
    ) {

        return;

    }

    pararTodosAudios();

    indiceAtual = indice;

    audioAtual = audios[indice];

    salvarIndiceAudio();

    audioAtual.playbackRate = velocidade;

    prepararMensagemDoAudio(audioAtual);

    try {

        await audioAtual.play();

    } catch (erro) {

        console.warn(
            "O navegador não permitiu iniciar o áudio automaticamente.",
            erro
        );

    }

}


/* ==========================================================
   15. IDENTIFICAR MENSAGEM DO ÁUDIO
========================================================== */

function obterMensagemDoAudio(audio) {

    return audio.closest(
        "article[data-lesson-id]"
    );

}


function prepararMensagemDoAudio(audio) {

    const mensagem = obterMensagemDoAudio(audio);

    if (!mensagem) return;

    const modulo = mensagem.closest(
        ".curso.series"
    );

    /*
       Abre o módulo correspondente.
    */

    if (modulo) {

        abrirModulo(modulo);

    }

    /*
       Abre o accordion da mensagem.
    */

    const accordion = mensagem.querySelector(
        ".lesson-accordion"
    );

    if (accordion) {

        accordion.open = true;

    }

    salvarMensagensAbertas();

}


/* ==========================================================
   16. PRÓXIMO ÁUDIO
========================================================== */

function proximoAudio(automatico = false) {

    if (audios.length === 0) return;

    let proximo = indiceAtual + 1;

    /*
       Quando o usuário solicita manualmente,
       permite voltar ao primeiro áudio.
    */

    if (proximo >= audios.length) {

        if (automatico) {

            finalizarCurso();

            return;

        }

        proximo = 0;

    }

    tocarAudio(proximo);

}


/* ==========================================================
   17. ÁUDIO ANTERIOR
========================================================== */

function audioAnterior() {

    if (audios.length === 0) return;

    let anterior = indiceAtual - 1;

    if (anterior < 0) {

        anterior = audios.length - 1;

    }

    tocarAudio(anterior);

}


/* ==========================================================
   18. EVENTO PLAY
========================================================== */

audios.forEach((audio, indice) => {

    audio.addEventListener("play", () => {

        /*
           Pausa os demais players.
        */

        audios.forEach(outro => {

            if (outro !== audio) {

                outro.pause();

            }

        });

        indiceAtual = indice;

        audioAtual = audio;

        salvarIndiceAudio();

        audio.playbackRate = velocidade;

        prepararMensagemDoAudio(audio);

        atualizarMediaSession(audio);

    });

});


/* ==========================================================
   19. FINAL DO ÁUDIO
========================================================== */

audios.forEach((audio, indice) => {

    audio.addEventListener("ended", () => {

        concluirAudio(indice);

        /*
           Avança para o próximo áudio.
           No último áudio, finaliza o curso.
        */

        proximoAudio(true);

    });

});


/* ==========================================================
   20. PROGRESSO DAS MENSAGENS
========================================================== */

function concluirAudio(indice) {

    const audio = audios[indice];

    if (!audio) return;

    const mensagem = obterMensagemDoAudio(audio);

    if (!mensagem) return;

    const id = mensagem.dataset.lessonId;

    if (!id) return;

    progresso[id] = true;

    salvarProgresso();

    atualizarVisualProgresso();

}


/* ==========================================================
   21. VERIFICAR SE A MENSAGEM FOI CONCLUÍDA
========================================================== */

function mensagemConcluida(mensagem) {

    if (!mensagem) return false;

    const id = mensagem.dataset.lessonId;

    return Boolean(id && progresso[id] === true);

}


/* ==========================================================
   22. ATUALIZAR VISUAL DO PROGRESSO
========================================================== */

function atualizarVisualProgresso() {

    document.querySelectorAll(
        "article[data-lesson-id]"
    ).forEach(mensagem => {

        const concluida = mensagemConcluida(
            mensagem
        );

        mensagem.classList.toggle(
            "concluido",
            concluida
        );

        const resumo = mensagem.querySelector(
            ".lesson-heading"
        );

        if (resumo) {

            if (concluida) {

                resumo.setAttribute(
                    "data-concluido",
                    "true"
                );

            } else {

                resumo.removeAttribute(
                    "data-concluido"
                );

            }

        }

    });

}


/* ==========================================================
   23. CONTAGEM DO PROGRESSO
========================================================== */

function totalMensagens() {

    return document.querySelectorAll(
        "article[data-lesson-id]"
    ).length;

}


function totalMensagensConcluidas() {

    return Object.keys(progresso).filter(id => {

        const mensagem = document.querySelector(
            `[data-lesson-id="${CSS.escape(id)}"]`
        );

        return mensagem && progresso[id] === true;

    }).length;

}


function porcentagemCurso() {

    const total = totalMensagens();

    if (total === 0) return 0;

    const concluidas = totalMensagensConcluidas();

    return Math.round(
        (concluidas / total) * 100
    );

}


function mostrarProgresso() {

    console.log(
        "Progresso do Discipulado:",
        porcentagemCurso() + "%"
    );

    console.log(
        "Mensagens concluídas:",
        totalMensagensConcluidas(),
        "de",
        totalMensagens()
    );

}


/* ==========================================================
   24. PROGRESSO POR MÓDULO
========================================================== */

function progressoModulo(modulo) {

    if (!modulo) return 0;

    const mensagens = modulo.querySelectorAll(
        "article[data-lesson-id]"
    );

    if (mensagens.length === 0) return 0;

    let concluidas = 0;

    mensagens.forEach(mensagem => {

        if (mensagemConcluida(mensagem)) {

            concluidas++;

        }

    });

    return Math.round(
        (concluidas / mensagens.length) * 100
    );

}


/* ==========================================================
   25. BOTÃO CONTINUAR
========================================================== */

const botaoContinuar = document.getElementById(
    "continuar"
);

if (botaoContinuar) {

    botaoContinuar.addEventListener("click", () => {

        if (audios.length === 0) return;

        tocarAudio(indiceAtual);

    });

}


/* ==========================================================
   26. ROLAR ATÉ O ÁUDIO ATUAL
========================================================== */

function rolarAtual() {

    const audio = audios[indiceAtual];

    if (!audio) return;

    prepararMensagemDoAudio(audio);

    audio.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


/* ==========================================================
   27. BOTÃO REINICIAR
========================================================== */

const botaoReiniciar = document.getElementById(
    "reiniciar"
);

if (botaoReiniciar) {

    botaoReiniciar.addEventListener("click", () => {

        const confirmar = confirm(
            "Deseja apagar o progresso do Discipulado Cristão?"
        );

        if (!confirmar) return;

        pararTodosAudios();

        /*
           Remove somente os dados deste aplicativo.
           Não apaga outros dados do navegador.
        */

        removerStorage(CHAVES.audioAtual);

        removerStorage(CHAVES.progresso);

        removerStorage(CHAVES.moduloAberto);

        removerStorage(CHAVES.mensagensAbertas);

        removerStorage(CHAVES.velocidade);

        audios.forEach((audio, indice) => {

            removerStorage("tempo-" + indice);

        });

        location.reload();

    });

}


/* ==========================================================
   28. VELOCIDADE DOS ÁUDIOS
========================================================== */

function alterarVelocidade(valor) {

    const permitidas = [
        1,
        1.25,
        1.5,
        2
    ];

    if (!permitidas.includes(valor)) return;

    velocidade = valor;

    audios.forEach(audio => {

        audio.playbackRate = velocidade;

    });

    gravarStorage(
        CHAVES.velocidade,
        String(velocidade)
    );

    console.log(
        "Velocidade do áudio:",
        velocidade + "x"
    );

}


/* ==========================================================
   29. TECLAS DE ATALHO
========================================================== */

document.addEventListener("keydown", event => {

    const elemento = event.target;

    const digitando =
        elemento.matches("input, textarea, select") ||
        elemento.isContentEditable;

    if (digitando) return;

    /*
       Não interfere nos controles nativos do player.
    */

    if (elemento.closest("audio")) return;

    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    switch (event.key) {

        case "ArrowRight":

            event.preventDefault();

            proximoAudio();

            break;

        case "ArrowLeft":

            event.preventDefault();

            audioAnterior();

            break;

        case "1":

            alterarVelocidade(1);

            break;

        case "2":

            alterarVelocidade(1.25);

            break;

        case "3":

            alterarVelocidade(1.5);

            break;

        case "4":

            alterarVelocidade(2);

            break;

    }

});


/* ==========================================================
   30. SALVAR TEMPO DO ÁUDIO
========================================================== */

audios.forEach((audio, indice) => {

    audio.addEventListener("timeupdate", () => {

        if (!Number.isFinite(audio.currentTime)) return;

        gravarStorage(
            "tempo-" + indice,
            String(audio.currentTime)
        );

    });

});


/* ==========================================================
   31. RESTAURAR TEMPO DO ÁUDIO
========================================================== */

audios.forEach((audio, indice) => {

    audio.addEventListener("loadedmetadata", () => {

        const salvo = lerStorage(
            "tempo-" + indice
        );

        if (salvo === null) return;

        const tempo = Number(salvo);

        if (
            Number.isFinite(tempo) &&
            tempo > 0 &&
            Number.isFinite(audio.duration) &&
            tempo < audio.duration
        ) {

            audio.currentTime = tempo;

        }

    }, { once: true });

});


/* ==========================================================
   32. LIMPAR TEMPO QUANDO O ÁUDIO TERMINAR
========================================================== */

audios.forEach((audio, indice) => {

    audio.addEventListener("ended", () => {

        removerStorage("tempo-" + indice);

    });

});


/* ==========================================================
   33. MEDIA SESSION
========================================================== */

function configurarMediaSession() {

    if (!("mediaSession" in navigator)) return;

    try {

        navigator.mediaSession.setActionHandler(
            "play",
            () => {

                tocarAudio(indiceAtual);

            }
        );

        navigator.mediaSession.setActionHandler(
            "pause",
            () => {

                if (audios[indiceAtual]) {

                    audios[indiceAtual].pause();

                }

            }
        );

        navigator.mediaSession.setActionHandler(
            "nexttrack",
            () => {

                proximoAudio();

            }
        );

        navigator.mediaSession.setActionHandler(
            "previoustrack",
            () => {

                audioAnterior();

            }
        );

    } catch (erro) {

        console.warn(
            "Algumas funções do Media Session não estão disponíveis.",
            erro
        );

    }

}


function atualizarMediaSession(audio) {

    if (!("mediaSession" in navigator)) return;

    const mensagem = obterMensagemDoAudio(audio);

    const titulo = mensagem
        ?.querySelector(".licao-texto")
        ?.textContent
        ?.trim();

    const modulo = mensagem?.closest(".curso.series");

    const nomeModulo = modulo
        ?.querySelector(".curso-btn")
        ?.textContent
        ?.trim();

    try {

        if ("MediaMetadata" in window) {

            navigator.mediaSession.metadata = new MediaMetadata({

                title: titulo || "Discipulado Cristão",

                artist: "Ministério Atalaia",

                album: nomeModulo || "Formação Cristã"

            });

        }

    } catch (erro) {

        console.warn(
            "Não foi possível atualizar os dados da mídia.",
            erro
        );

    }

}


/* ==========================================================
   34. INSTALAÇÃO DO PWA
========================================================== */

const botaoInstalar = document.getElementById(
    "instalarApp"
);


window.addEventListener("beforeinstallprompt", event => {

    event.preventDefault();

    eventoInstalacao = event;

    if (botaoInstalar) {

        botaoInstalar.style.display = "inline-flex";

    }

});


if (botaoInstalar) {

    botaoInstalar.addEventListener("click", async () => {

        if (!eventoInstalacao) return;

        eventoInstalacao.prompt();

        try {

            await eventoInstalacao.userChoice;

        } catch (erro) {

            console.warn(
                "Não foi possível concluir a instalação.",
                erro
            );

        }

        eventoInstalacao = null;

        botaoInstalar.style.display = "none";

    });

}


/* ==========================================================
   35. APLICATIVO INSTALADO
========================================================== */

window.addEventListener("appinstalled", () => {

    eventoInstalacao = null;

    if (botaoInstalar) {

        botaoInstalar.style.display = "none";

    }

    console.log(
        "Discipulado Cristão instalado."
    );

});


/* ==========================================================
   36. STATUS DA INTERNET
========================================================== */

window.addEventListener("online", () => {

    console.log(
        "Conexão com a internet restabelecida."
    );

});


window.addEventListener("offline", () => {

    console.log(
        "Você está sem conexão com a internet."
    );

});


/* ==========================================================
   37. ROLAGEM SUAVE DOS LINKS INTERNOS
========================================================== */

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

        const href = link.getAttribute("href");

        if (!href || href === "#") return;

        let destino;

        try {

            destino = document.querySelector(href);

        } catch (erro) {

            return;

        }

        if (!destino) return;

        event.preventDefault();

        destino.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });

});


/* ==========================================================
   38. FINALIZAÇÃO DO CURSO
========================================================== */

function finalizarCurso() {

    pararTodosAudios();

    console.log(
        "Parabéns! Você chegou ao final dos áudios do Discipulado Cristão."
    );

    mostrarProgresso();

}


/* ==========================================================
   39. RESTAURAR ESTADO VISUAL
========================================================== */

function restaurarEstado() {

    restaurarModulo();

    restaurarMensagensAbertas();

    atualizarVisualProgresso();

    mostrarProgresso();

}


/* ==========================================================
   40. INICIALIZAÇÃO
========================================================== */

function iniciarAplicacao() {

    carregarProgresso();

    carregarIndiceAudio();

    carregarVelocidade();

    configurarMediaSession();

    restaurarEstado();

    console.log(
        "Discipulado Cristão — Ministério Atalaia"
    );

    console.log(
        "Áudios disponíveis:",
        audios.length
    );

    console.log(
        "Mensagens disponíveis:",
        totalMensagens()
    );

}


/* ==========================================================
   EXECUTAR
========================================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarAplicacao,
        { once: true }
    );

} else {

    iniciarAplicacao();

}


/* ==========================================================
   FIM DO ARQUIVO app.js
   MINISTÉRIO ATALAIA
========================================================== */
