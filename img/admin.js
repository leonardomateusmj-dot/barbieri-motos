const formulario = document.getElementById("form-login");
const formMoto = document.getElementById("form-moto");
const areaAdmin = document.getElementById("area-admin");
const btnSair = document.getElementById("btn-sair");
const lista = document.getElementById("lista-motos");

const API = "https://barbieri-admin.leonardomateusmj.workers.dev";

let tokenSessao = null;
let loginEmAndamento = false;
let motoEditando = null;

formulario.addEventListener("submit", async function(event) {
    event.preventDefault();
if (loginEmAndamento) return;

loginEmAndamento = true;

const botaoLogin = formulario.querySelector('button[type="submit"]');

botaoLogin.disabled = true;
botaoLogin.textContent = "Verificando...";
    const senha = document.getElementById("senha").value;
    const mensagem = document.getElementById("mensagem-login");

    mensagem.style.color = "orange";
    mensagem.textContent = "Verificando senha...";

    try {
        const resposta = await fetch(API + "/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ senha: senha })
        });

        const dados = await resposta.json();

        if (resposta.ok && dados.sucesso && dados.token) {
            tokenSessao = dados.token;

            mensagem.style.color = "#00cc66";
            mensagem.textContent = "Acesso autorizado!";

            formulario.reset();
            formulario.hidden = true;
            areaAdmin.hidden = false;
            await carregarMotos();
        } else {
            tokenSessao = null;
            mensagem.style.color = "red";
            mensagem.textContent =
                dados.mensagem ||
                "Senha incorreta ou acesso indisponivel.";
        }
    } catch (erro) {
    mensagem.style.color = "red";
    mensagem.textContent = "Erro ao conectar com o servidor.";
} finally {
    loginEmAndamento = false;
    botaoLogin.disabled = false;
    botaoLogin.textContent = "Entrar";
}
});

btnSair.addEventListener("click", async function() {

    btnSair.disabled = true;
    btnSair.textContent = "Saindo...";

    try {

        if (tokenSessao) {

            const resposta = await fetch(API + "/logout", {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + tokenSessao
                }
            });

            const dados = await resposta.json();

            if (!resposta.ok || !dados.sucesso) {
                throw new Error("Erro ao encerrar sessao.");
            }

        }

        tokenSessao = null;
        motoEditando = null;

        areaAdmin.hidden = true;
        formulario.hidden = false;

        formMoto.reset();
        lista.replaceChildren();
        formulario.reset();

        formMoto.querySelector('button[type="submit"]')
            .textContent = "Cadastrar moto";

        document.getElementById("mensagem-login")
            .textContent = "";

    } catch (erro) {

        alert("Nao foi possivel encerrar a sessao. Tente novamente.");

    } finally {

        btnSair.disabled = false;
        btnSair.textContent = "Sair";

    }

});
formMoto.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!tokenSessao) {
        alert("Voce precisa entrar novamente.");
        return;
    }

    const moto = {
        modelo: document.getElementById("modelo").value.trim(),
        ano: Number(document.getElementById("ano").value),
        preco: Number(document.getElementById("preco").value),
        quilometragem: Number(document.getElementById("quilometragem").value || 0),
        descricao: document.getElementById("descricao").value.trim()
    };

    const botao = formMoto.querySelector('button[type="submit"]');
    botao.disabled = true;
    botao.textContent = motoEditando !== null
        ? "Salvando..."
        : "Cadastrando...";

   
try {
    const arquivoImagem = document.getElementById("imagem").files[0];

    if (arquivoImagem) {
        botao.textContent = "Enviando foto...";

        moto.imagem = await enviarImagem(arquivoImagem);

        botao.textContent = "Salvando moto...";
    }

    const url = motoEditando !== null
        ? API + "/motos?id=" + encodeURIComponent(motoEditando)
        : API + "/motos";


        const resposta = await fetch(url, {
            method: motoEditando !== null ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + tokenSessao
            },
            body: JSON.stringify(moto)
        });

        const dados = await resposta.json();

        if (resposta.ok && dados.sucesso) {
            alert(motoEditando !== null
                ? "Moto atualizada com sucesso!"
                : "Moto cadastrada com sucesso!");

            motoEditando = null;
            formMoto.reset();
            botao.textContent = "Cadastrar moto";
            await carregarMotos();
        } else {
            alert(dados.mensagem || "Erro ao salvar a moto.");
        }
 } catch (erro) {
    alert(erro.message || "Erro ao salvar moto.");
} finally {
        botao.disabled = false;
        botao.textContent = motoEditando !== null
            ? "Salvar alteracoes"
            : "Cadastrar moto";
    }
});

async function carregarMotos() {
    if (!tokenSessao) return;

    lista.textContent = "Carregando motos...";

    try {
        const resposta = await fetch(API + "/motos", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + tokenSessao
            }
        });

        const dados = await resposta.json();

        if (!resposta.ok || !dados.sucesso) {
            lista.textContent =
                dados.mensagem || "Erro ao buscar motos.";
            return;
        }

        lista.replaceChildren();

        if (!Array.isArray(dados.motos) || dados.motos.length === 0) {
            lista.textContent = "Nenhuma moto cadastrada.";
            return;
        }

        dados.motos.forEach(function(moto) {
            const card = document.createElement("div");
            card.className = "moto-admin";

if (moto.imagem) {

    const foto = document.createElement("img");

    foto.src = moto.imagem;
    foto.alt = moto.modelo;
    foto.className = "foto-moto-admin";

    card.appendChild(foto);

}

            const titulo = document.createElement("h3");
            titulo.textContent = moto.modelo;

            const ano = document.createElement("p");
            ano.textContent = "Ano: " + moto.ano;

            const preco = document.createElement("p");
            preco.textContent = Number(moto.preco).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });

            const km = document.createElement("p");
            km.textContent = "Quilometragem: " + (moto.quilometragem || 0) + " km";

const status = document.createElement("p");

status.textContent = moto.status === "vendida"
    ? "Status: Vendida"
    : "Status: Disponível";

status.style.color = moto.status === "vendida"
    ? "#ff4444"
    : "#00cc66";

status.style.fontWeight = "bold";

    
const btnStatus = document.createElement("button");

btnStatus.type = "button";

btnStatus.className = moto.status === "vendida"
    ? "btn-disponivel"
    : "btn-vendida";

btnStatus.textContent = moto.status === "vendida"
    ? "Marcar como disponivel"
    : "Marcar como vendida";

btnStatus.addEventListener("click", function() {
    alterarStatus(moto.id, moto.status);
});

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.textContent = "Editar moto";
            btnEditar.className = "btn-editar";
            btnEditar.addEventListener("click", function() {
                editarMoto(moto);
            });

            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.textContent = "Excluir moto";
            btnExcluir.className = "btn-excluir";
            btnExcluir.addEventListener("click", function() {
                excluirMoto(moto.id, moto.modelo);
            });
card.append(
    titulo,
    ano,
    preco,
    km,
    status,
    btnStatus,
    btnEditar,
    btnExcluir
);
            lista.appendChild(card);
        });
    } catch (erro) {
        lista.textContent = "Erro ao conectar com o servidor.";
    }
}

async function excluirMoto(id, modelo) {
    if (!tokenSessao) {
        alert("Voce precisa entrar novamente.");
        return;
    }

    if (!confirm("Deseja realmente excluir a moto " + modelo + "?")) {
        return;
    }

    try {
        const resposta = await fetch(
            API + "/motos?id=" + encodeURIComponent(id),
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + tokenSessao
                }
            }
        );

        const dados = await resposta.json();

        if (resposta.ok && dados.sucesso) {
            alert("Moto excluida com sucesso!");
            await carregarMotos();
        } else {
            alert(dados.mensagem || "Erro ao excluir moto.");
        }
    } catch (erro) {
        alert("Erro ao conectar com o servidor.");
    }
}

function editarMoto(moto) {
    motoEditando = moto.id;

    document.getElementById("modelo").value = moto.modelo;
    document.getElementById("ano").value = moto.ano;
    document.getElementById("preco").value = moto.preco;
    document.getElementById("quilometragem").value =
        moto.quilometragem || 0;
    document.getElementById("descricao").value = moto.descricao || "";

    formMoto.querySelector('button[type="submit"]').textContent =
        "Salvar alteracoes";

  formMoto.scrollIntoView({ behavior: "smooth" });
}

async function enviarImagem(imagem) {

    if (!tokenSessao) {
        throw new Error("Você precisa entrar novamente.");
    }

    const formularioImagem = new FormData();

    formularioImagem.append("imagem", imagem);

    const resposta = await fetch(API + "/upload", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + tokenSessao
        },
        body: formularioImagem
    });

    const dados = await resposta.json();

    if (!resposta.ok || !dados.sucesso || !dados.imagem) {
        throw new Error(
            dados.mensagem || "Erro ao enviar imagem."
        );
    }

    return dados.imagem;

}

async function alterarStatus(id, statusAtual) {
    if (!tokenSessao) {
        alert("Voce precisa entrar novamente.");
        return;
    }

    const novoStatus = statusAtual === "vendida"
        ? "disponivel"
        : "vendida";

    try {
        const resposta = await fetch(
            API + "/status?id=" + encodeURIComponent(id),
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + tokenSessao
                },
                body: JSON.stringify({ status: novoStatus })
            }
        );

        const dados = await resposta.json();

        if (resposta.ok && dados.sucesso) {
            await carregarMotos();
        } else {
            alert(dados.mensagem || "Erro ao atualizar status.");
        }
    } catch (erro) {
        alert("Erro ao conectar com o servidor.");
    }
}

async function verificarSessao() {

    if (!tokenSessao) return;

    const tokenAtual = tokenSessao;

    try {

        const resposta = await fetch(API + "/sessao", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + tokenAtual
            }
        });

        if (tokenSessao !== tokenAtual) return;

        if (resposta.status === 401) {

            tokenSessao = null;
            motoEditando = null;

            areaAdmin.hidden = true;
            formulario.hidden = false;

            formMoto.reset();
            formulario.reset();
            lista.replaceChildren();

            formMoto.querySelector('button[type="submit"]')
                .textContent = "Cadastrar moto";

            const mensagem = document.getElementById("mensagem-login");

            mensagem.style.color = "red";
            mensagem.textContent =
                "Sua sessao expirou. Entre novamente.";

        }

    } catch (erro) {

        console.error("Erro ao verificar sessao:", erro);

    }

}

setInterval(verificarSessao, 60000);
