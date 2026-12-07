
const API = "https://barbieri-admin.leonardomateusmj.workers.dev";

const lista = document.getElementById("lista-motos-publicas");

// MENU PARA CELULAR

function abrirMenu() {
    document.getElementById("menu").classList.toggle("ativo");
}

// CARREGAR MOTOS DISPONIVEIS

async function carregarMotosPublicas() {

    lista.textContent = "Carregando motos...";

    try {

        const resposta = await fetch(API + "/motos-publicas");

        const dados = await resposta.json();

        if (!resposta.ok || !dados.sucesso) {
            lista.textContent = "Erro ao carregar motos.";
            return;
        }

        lista.replaceChildren();

        if (dados.motos.length === 0) {
            lista.textContent = "Nenhuma moto disponível no momento.";
            return;
        }

        dados.motos.forEach(function(moto) {

            const card = document.createElement("div");
            card.className = "moto-card";

            // FOTO

            if (moto.imagem) {

                const foto = document.createElement("img");

                foto.src = moto.imagem;
                foto.alt = moto.modelo;
                foto.loading = "lazy";

                card.appendChild(foto);

            }

            // MODELO

            const titulo = document.createElement("h3");
            titulo.textContent = moto.modelo;

            // PRECO

            const preco = document.createElement("h2");

            preco.textContent = Number(moto.preco).toLocaleString(
                "pt-BR",
                {
                    style: "currency",
                    currency: "BRL"
                }
            );

            // ANO

            const ano = document.createElement("p");
            ano.textContent = "Ano: " + moto.ano;

            // QUILOMETRAGEM

            const km = document.createElement("p");

            km.textContent = "Quilometragem: " +
                Number(moto.quilometragem || 0).toLocaleString("pt-BR") +
                " km";

            // DESCRICAO

            const descricao = document.createElement("p");
            descricao.textContent = moto.descricao || "";

            // WHATSAPP

            const mensagem =
                "Olá! Tenho interesse na moto " +
                moto.modelo +
                ", ano " + moto.ano +
                ", anunciada no site Barbieri Motos.";

            const whatsapp = document.createElement("a");

            whatsapp.href =
                "https://wa.me/5551981527052?text=" +
                encodeURIComponent(mensagem);

            whatsapp.target = "_blank";
            whatsapp.rel = "noopener noreferrer";
            whatsapp.textContent = "Tenho interesse";

            // MONTAR CARTAO

            card.append(
                titulo,
                preco,
                ano,
                km,
                descricao,
                whatsapp
            );

            lista.appendChild(card);

        });

    } catch (erro) {

        lista.textContent = "Erro ao conectar com o servidor.";

        console.error(erro);

    }
}

carregarMotosPublicas();
