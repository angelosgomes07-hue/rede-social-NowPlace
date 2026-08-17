// ==========================================
// NOWPLACE - MVP
// ==========================================

// Elementos
const home = document.getElementById("home");
const cameraScreen = document.getElementById("cameraScreen");
const confirmacao = document.getElementById("confirmacao");

const modalPermissao = document.getElementById("modalPermissao");

const btnNovoNow = document.getElementById("btnNovoNow");
const btnComecar = document.getElementById("btnComecar");
const btnPostarBloqueio = document.getElementById("btnPostarBloqueio");

const btnPermitir = document.getElementById("btnPermitir");
const btnFecharModal = document.getElementById("btnFecharModal");

const btnVoltar = document.getElementById("btnVoltar");
const btnCapturar = document.getElementById("btnCapturar");

const btnPublicar = document.getElementById("btnPublicar");
const btnCancelar = document.getElementById("btnCancelar");

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");

const cameraTitulo = document.getElementById("cameraTitulo");
const etapa = document.getElementById("etapa");

const fotoAmbiente = document.getElementById("fotoAmbiente");
const fotoSelfie = document.getElementById("fotoSelfie");

const fotoAmbienteBox = document.getElementById("fotoAmbienteBox");
const fotoSelfieBox = document.getElementById("fotoSelfieBox");

const localNome = document.getElementById("localNome");
const coordenadas = document.getElementById("coordenadas");

const bloqueio = document.getElementById("bloqueio");
const feed = document.getElementById("feed");

const listaNows = document.getElementById("listaNows");

const toast = document.getElementById("toast");


// ==========================================
// VARIÁVEIS
// ==========================================

let stream = null;

let fotoAmbienteData = null;
let fotoSelfieData = null;

let latitude = null;
let longitude = null;

let localAtual = "Local desconhecido";

let etapaAtual = 1;

let fotoArrastada = null;


// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    verificarUltimoNow();

    carregarNows();

});


// ==========================================
// ABRIR MODAL
// ==========================================

btnNovoNow.addEventListener("click", abrirModal);

btnComecar.addEventListener("click", abrirModal);

btnPostarBloqueio.addEventListener("click", abrirModal);


function abrirModal() {

    modalPermissao.classList.remove("hidden");

}


// ==========================================
// FECHAR MODAL
// ==========================================

btnFecharModal.addEventListener("click", () => {

    modalPermissao.classList.add("hidden");

});


// ==========================================
// COMEÇAR CÂMERA
// ==========================================

btnPermitir.addEventListener("click", async () => {

    modalPermissao.classList.add("hidden");

    try {

        await iniciarCamera();

        iniciarLocalizacao();

        home.classList.add("hidden");

        cameraScreen.classList.remove("hidden");

        etapaAtual = 1;

        atualizarEtapa();

    } catch (erro) {

        console.error(erro);

        mostrarToast(
            "Não foi possível acessar a câmera."
        );

    }

});


// ==========================================
// CÂMERA
// ==========================================

async function iniciarCamera() {

    stream = await navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: "environment"
        },
        audio: false
    });

    video.srcObject = stream;

}


// ==========================================
// TROCAR CÂMERA PARA SELFIE
// ==========================================

async function trocarParaSelfie() {

    pararCamera();

    stream = await navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: "user"
        },
        audio: false
    });

    video.srcObject = stream;

}


// ==========================================
// PARAR CÂMERA
// ==========================================

function pararCamera() {

    if (stream) {

        stream.getTracks().forEach(track => {
            track.stop();
        });

        stream = null;

    }

}


// ==========================================
// CAPTURAR FOTO
// ==========================================

btnCapturar.addEventListener("click", capturarFoto);


function capturarFoto() {

    const largura = video.videoWidth;
    const altura = video.videoHeight;

    canvas.width = largura;
    canvas.height = altura;

    const contexto = canvas.getContext("2d");

    contexto.drawImage(
        video,
        0,
        0,
        largura,
        altura
    );

    const foto = canvas.toDataURL(
        "image/jpeg",
        0.9
    );


    // PRIMEIRA FOTO
    if (etapaAtual === 1) {

        fotoAmbienteData = foto;

        etapaAtual = 2;

        cameraTitulo.textContent = "Tire uma selfie";

        etapa.textContent = "2/2";

        mostrarToast(
            "Foto do ambiente salva!"
        );

        trocarParaSelfie();

    }

    // SEGUNDA FOTO
    else {

        fotoSelfieData = foto;

        pararCamera();

        abrirConfirmacao();

    }

}


// ==========================================
// ATUALIZAR ETAPA
// ==========================================

function atualizarEtapa() {

    if (etapaAtual === 1) {

        cameraTitulo.textContent =
            "Foto do ambiente";

        etapa.textContent = "1/2";

    } else {

        cameraTitulo.textContent =
            "Tire uma selfie";

        etapa.textContent = "2/2";

    }

}


// ==========================================
// ABRIR CONFIRMAÇÃO
// ==========================================

function abrirConfirmacao() {

    cameraScreen.classList.add("hidden");

    confirmacao.classList.remove("hidden");

    fotoAmbiente.src = fotoAmbienteData;

    fotoSelfie.src = fotoSelfieData;

}


// ==========================================
// LOCALIZAÇÃO
// ==========================================

function iniciarLocalizacao() {

    if (!navigator.geolocation) {

        localNome.textContent =
            "Geolocalização não disponível";

        return;

    }


    navigator.geolocation.getCurrentPosition(

        async (posicao) => {

            latitude = posicao.coords.latitude;

            longitude = posicao.coords.longitude;

            coordenadas.textContent =
                `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

            await buscarLocal(latitude, longitude);

        },

        () => {

            localNome.textContent =
                "Não foi possível obter sua localização";

        },

        {
            enableHighAccuracy: true,
            timeout: 10000
        }

    );

}


// ==========================================
// BUSCAR LOCAL COM API
// ==========================================

async function buscarLocal(lat, lon) {

    try {

        localNome.textContent =
            "Buscando local...";


        const resposta = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
            {
                headers: {
                    "Accept-Language": "pt-BR"
                }
            }
        );


        if (!resposta.ok) {
            throw new Error("Erro na API");
        }


        const dados = await resposta.json();


        if (dados.display_name) {

            localAtual = dados.display_name;

            localNome.textContent =
                localAtual;

        } else {

            localAtual = "Local não identificado";

            localNome.textContent =
                localAtual;

        }

    } catch (erro) {

        console.error(erro);

        localAtual =
            "Local não identificado";

        localNome.textContent =
            localAtual;

    }

}


// ==========================================
// DRAG AND DROP
// ==========================================

fotoAmbienteBox.addEventListener(
    "dragstart",
    () => {

        fotoArrastada = fotoAmbienteBox;

        fotoAmbienteBox.classList.add("dragging");

    }
);


fotoSelfieBox.addEventListener(
    "dragstart",
    () => {

        fotoArrastada = fotoSelfieBox;

        fotoSelfieBox.classList.add("dragging");

    }
);


fotoAmbienteBox.addEventListener(
    "dragend",
    removerDragging
);


fotoSelfieBox.addEventListener(
    "dragend",
    removerDragging
);


function removerDragging() {

    fotoAmbienteBox.classList.remove("dragging");

    fotoSelfieBox.classList.remove("dragging");

}


// Permitir soltar
fotoAmbienteBox.addEventListener(
    "dragover",
    (evento) => {

        evento.preventDefault();

    }
);


fotoSelfieBox.addEventListener(
    "dragover",
    (evento) => {

        evento.preventDefault();

    }
);


// Trocar posição
fotoAmbienteBox.addEventListener(
    "drop",
    (evento) => {

        evento.preventDefault();

        if (fotoArrastada !== fotoAmbienteBox) {

            trocarFotos();

        }

    }
);


fotoSelfieBox.addEventListener(
    "drop",
    (evento) => {

        evento.preventDefault();

        if (fotoArrastada !== fotoSelfieBox) {

            trocarFotos();

        }

    }
);


function trocarFotos() {

    const imagemTemporaria =
        fotoAmbiente.src;

    fotoAmbiente.src =
        fotoSelfie.src;

    fotoSelfie.src =
        imagemTemporaria;


    const dataTemporaria =
        fotoAmbienteData;

    fotoAmbienteData =
        fotoSelfieData;

    fotoSelfieData =
        dataTemporaria;


    // Troca visual das camadas
    const ambienteZ =
        fotoAmbienteBox.style.zIndex;

    fotoAmbienteBox.style.zIndex =
        fotoSelfieBox.style.zIndex;

    fotoSelfieBox.style.zIndex =
        ambienteZ;


    mostrarToast(
        "Foto principal alterada!"
    );

}


// ==========================================
// PUBLICAR NOW
// ==========================================

btnPublicar.addEventListener(
    "click",
    publicarNow
);


function publicarNow() {

    if (!fotoAmbienteData || !fotoSelfieData) {

        mostrarToast(
            "Tire as duas fotos primeiro."
        );

        return;

    }


    const now = {

        ambiente: fotoAmbienteData,

        selfie: fotoSelfieData,

        local: localAtual,

        latitude: latitude,

        longitude: longitude,

        data: Date.now()

    };


    // Salvar horário da última publicação
    localStorage.setItem(
        "ultimoNow",
        Date.now()
    );


    // Salvar o Now
    const nows =
        JSON.parse(
            localStorage.getItem("nows")
        ) || [];


    nows.unshift(now);


    // Manter somente os 10 últimos
    const nowsLimitados =
        nows.slice(0, 10);


    localStorage.setItem(
        "nows",
        JSON.stringify(nowsLimitados)
    );


    mostrarToast(
        "Now publicado com sucesso! 🚀"
    );


    setTimeout(() => {

        voltarHome();

        verificarUltimoNow();

        carregarNows();

    }, 1000);

}


// ==========================================
// VERIFICAR 24 HORAS
// ==========================================

function verificarUltimoNow() {

    const ultimoNow =
        localStorage.getItem("ultimoNow");


    if (!ultimoNow) {

        bloquearFeed();

        return;

    }


    const agora =
        Date.now();

    const diferenca =
        agora - Number(ultimoNow);


    const vinteQuatroHoras =
        24 * 60 * 60 * 1000;


    if (diferenca <= vinteQuatroHoras) {

        liberarFeed();

    } else {

        bloquearFeed();

    }

}


// ==========================================
// BLOQUEAR FEED
// ==========================================

function bloquearFeed() {

    bloqueio.classList.remove("hidden");

    feed.classList.add("hidden");

}


// ==========================================
// LIBERAR FEED
// ==========================================

function liberarFeed() {

    bloqueio.classList.add("hidden");

    feed.classList.remove("hidden");

}


// ==========================================
// CARREGAR NOWS
// ==========================================

function carregarNows() {

    const nows =
        JSON.parse(
            localStorage.getItem("nows")
        ) || [];


    listaNows.innerHTML = "";


    if (nows.length === 0) {

        listaNows.innerHTML = `
            <p style="color:#777;">
                Ainda não existem Nows publicados.
            </p>
        `;

        return;

    }


    nows.forEach(now => {

        const card =
            document.createElement("div");

        card.className = "now-card";


        const data =
            new Date(now.data);


        const horario =
            data.toLocaleString(
                "pt-BR",
                {
                    dateStyle: "short",
                    timeStyle: "short"
                }
            );


        card.innerHTML = `

            <div class="now-images">

                <img
                    src="${now.ambiente}"
                    alt="Ambiente"
                >

                <img
                    src="${now.selfie}"
                    alt="Selfie"
                >

            </div>

            <div class="now-info">

                <h3>📍 ${escaparHTML(
                    resumirLocal(now.local)
                )}</h3>

                <p>
                    ${horario}
                </p>

            </div>

        `;


        listaNows.appendChild(card);

    });

}


// ==========================================
// RESUMIR LOCAL
// ==========================================

function resumirLocal(local) {

    if (!local) {
        return "Local desconhecido";
    }


    const partes =
        local.split(",");


    if (partes.length >= 3) {

        return partes
            .slice(0, 3)
            .join(",");

    }


    return local;

}


// ==========================================
// SEGURANÇA HTML
// ==========================================

function escaparHTML(texto) {

    const div =
        document.createElement("div");

    div.textContent = texto;

    return div.innerHTML;

}


// ==========================================
// VOLTAR
// ==========================================

btnVoltar.addEventListener(
    "click",
    () => {

        pararCamera();

        voltarHome();

    }
);


btnCancelar.addEventListener(
    "click",
    () => {

        fotoAmbienteData = null;

        fotoSelfieData = null;

        voltarHome();

    }
);


function voltarHome() {

    pararCamera();

    cameraScreen.classList.add("hidden");

    confirmacao.classList.add("hidden");

    home.classList.remove("hidden");

    etapaAtual = 1;

    verificarUltimoNow();

}


// ==========================================
// TOAST
// ==========================================

function mostrarToast(mensagem) {

    toast.textContent = mensagem;

    toast.style.display = "block";


    setTimeout(() => {

        toast.style.display = "none";

    }, 2500);

}