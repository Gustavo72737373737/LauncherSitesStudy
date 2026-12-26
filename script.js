document.addEventListener("DOMContentLoaded", () => {
    // Desenha um ícone nítido com a letra inicial usando Canvas nativo (zero URLs)
    function gerarIconeLetra(nome) {
        const letra = (nome.trim()[0] || "?").toUpperCase();
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext("2d");

        // Fundo azul arredondado
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.roundRect(0, 0, 128, 128, 28);
        ctx.fill();

        // Letra branca centralizada
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 64px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(letra, 64, 68);

        return canvas.toDataURL("image/png");
    }

    function prepararCard(card) {
        const img = card.querySelector(".icone-site");
        const elementoNome = card.querySelector(".nome-site");
        const nome = elementoNome?.textContent || "Site";
        const btn = card.querySelector(".btn-rodar");
        const elementoUrl = card.querySelector(".url-site");
        const url = btn?.dataset.url || elementoUrl?.textContent.trim();

        if (img && !img.dataset.originalImage) {
            img.dataset.originalImage = img.getAttribute("src") || "";
        }

        if (btn && url) {
            btn.addEventListener("click", () => {
                window.open(btn.dataset.url, "_blank");
            });
        }

        if (!img || !elementoNome) return;

        const botaoEditar = document.createElement("button");
        botaoEditar.className = "btn-editar";
        botaoEditar.type = "button";
        botaoEditar.setAttribute("aria-label", `Editar ${nome}`);
        botaoEditar.title = "Editar site";
        botaoEditar.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>';

        const formularioEdicao = document.createElement("form");
        formularioEdicao.className = "formulario-edicao";
        formularioEdicao.hidden = true;

        const campoNome = document.createElement("input");
        campoNome.type = "text";
        campoNome.required = true;
        campoNome.value = nome;
        campoNome.setAttribute("aria-label", `Novo nome para ${nome}`);

        const campoUrl = document.createElement("input");
        campoUrl.type = "url";
        campoUrl.required = true;
        campoUrl.value = url || "";
        campoUrl.setAttribute("aria-label", `Link do site ${nome}`);
        campoUrl.addEventListener("input", () => campoUrl.setCustomValidity(""));

        const campoImagem = document.createElement("input");
        campoImagem.type = "text";
        campoImagem.value = img.dataset.originalImage;
        campoImagem.placeholder = "URL ou caminho da imagem";
        campoImagem.setAttribute("aria-label", `URL ou caminho da imagem de ${nome}`);
        campoImagem.addEventListener("input", () => campoImagem.setCustomValidity(""));

        const campoArquivo = document.createElement("input");
        campoArquivo.type = "file";
        campoArquivo.accept = "image/*";
        campoArquivo.setAttribute("aria-label", `Escolher uma imagem alternativa para ${nome}`);

        const rotuloImagem = document.createElement("label");
        rotuloImagem.textContent = "Imagem (URL ou caminho)";
        rotuloImagem.append(campoImagem);

        const rotuloArquivo = document.createElement("label");
        rotuloArquivo.textContent = "Ou escolha uma imagem alternativa";
        rotuloArquivo.append(campoArquivo);

        const ajudaImagem = document.createElement("small");
        ajudaImagem.className = "ajuda-edicao";
        ajudaImagem.textContent = "Se a imagem principal falhar, a imagem alternativa será usada.";

        const rotuloRemoverImagem = document.createElement("label");
        rotuloRemoverImagem.className = "opcao-remover-imagem";
        const campoRemoverImagem = document.createElement("input");
        campoRemoverImagem.type = "checkbox";
        campoRemoverImagem.checked = false;
        rotuloRemoverImagem.append(campoRemoverImagem, document.createTextNode(" Remover a imagem alternativa atual"));

        const campoModo = document.createElement("select");
        campoModo.append(
            new Option("Salvar neste navegador", "local"),
            new Option("Gerar código para publicar", "codigo")
        );

        const acoesEdicao = document.createElement("div");
        acoesEdicao.className = "acoes-edicao";

        const botaoSalvar = document.createElement("button");
        botaoSalvar.className = "btn-rodar";
        botaoSalvar.type = "submit";
        botaoSalvar.textContent = "Salvar";

        const botaoCancelar = document.createElement("button");
        botaoCancelar.className = "btn-cancelar";
        botaoCancelar.type = "button";
        botaoCancelar.textContent = "Cancelar";

        acoesEdicao.append(botaoSalvar, botaoCancelar);
        formularioEdicao.append(
            campoRotulado("Nome", campoNome),
            campoRotulado("Link do site", campoUrl),
            rotuloImagem,
            rotuloArquivo,
            ajudaImagem,
            rotuloRemoverImagem,
            campoRotulado("Como salvar as alterações?", campoModo),
            acoesEdicao
        );
        card.append(botaoEditar, formularioEdicao);

        botaoEditar.addEventListener("click", () => {
            campoNome.value = elementoNome.textContent;
            campoUrl.value = btn.dataset.url || elementoUrl.textContent.trim();
            campoImagem.value = img.dataset.originalImage;
            campoRemoverImagem.checked = false;
            campoModo.value = card.dataset.origem === "codigo" ||
                sitesRenomeados.some((item) => item.card === card)
                ? "codigo"
                : "local";
            formularioEdicao.hidden = false;
            botaoEditar.hidden = true;
            campoNome.focus();
            campoNome.select();
        });

        botaoCancelar.addEventListener("click", () => {
            formularioEdicao.hidden = true;
            botaoEditar.hidden = false;
        });

        campoArquivo.addEventListener("change", () => {
            campoArquivo.setCustomValidity("");
            if (campoArquivo.files.length > 0) {
                campoRemoverImagem.checked = false;
            }
        });

        formularioEdicao.addEventListener("submit", (evento) => {
            evento.preventDefault();
            const novoNome = campoNome.value.trim();
            if (!novoNome) {
                campoNome.value = "";
                campoNome.reportValidity();
                return;
            }

            const novoUrl = campoUrl.value.trim();
            const novaImagem = campoImagem.value.trim();
            const arquivo = campoArquivo.files[0];

            if (!urlHttpValida(novoUrl)) {
                campoUrl.setCustomValidity("Use um link que comece com http:// ou https://.");
                campoUrl.reportValidity();
                return;
            }
            campoUrl.setCustomValidity("");

            if (novaImagem && !imagemValida(novaImagem)) {
                campoImagem.setCustomValidity("Use uma URL segura ou um caminho de imagem válido.");
                campoImagem.reportValidity();
                return;
            }
            campoImagem.setCustomValidity("");

            if (arquivo && !arquivo.type.startsWith("image/")) {
                campoArquivo.setCustomValidity("Escolha um arquivo de imagem.");
                campoArquivo.reportValidity();
                return;
            }
            campoArquivo.setCustomValidity("");

            const salvarEdicao = (imagemPrincipal, imagemDeFallback) => {
                const dadosDoSite = {
                    nome: novoNome,
                    url: novoUrl,
                    imagem: imagemPrincipal,
                    imagemAlternativa: imagemDeFallback || ""
                };

                elementoNome.textContent = novoNome;
                elementoUrl.textContent = novoUrl;
                btn.dataset.url = novoUrl;
                img.dataset.originalImage = imagemPrincipal;
                if (imagemDeFallback) {
                    img.dataset.fallbackImage = imagemDeFallback;
                } else {
                    delete img.dataset.fallbackImage;
                }

                img.removeAttribute("src");
                if (imagemPrincipal) {
                    img.src = imagemPrincipal;
                }
                configurarImagem(img, novoNome, novoUrl);

                campoNome.value = novoNome;
                campoUrl.value = novoUrl;
                campoImagem.value = imagemPrincipal;
                campoArquivo.value = "";
                formularioEdicao.hidden = true;
                botaoEditar.hidden = false;
                botaoEditar.setAttribute("aria-label", `Editar ${novoNome}`);
                atualizarTrechoEditado(card, dadosDoSite, campoModo.value);
            };

            if (!arquivo) {
                let imagemPrincipal = novaImagem;
                let imagemDeFallback = campoRemoverImagem.checked ? "" : img.dataset.fallbackImage;
                if (!imagemPrincipal && imagemDeFallback) {
                    imagemPrincipal = imagemDeFallback;
                    imagemDeFallback = "";
                }
                salvarEdicao(imagemPrincipal, imagemDeFallback);
                return;
            }

            const leitor = new FileReader();
            leitor.addEventListener("load", () => {
                if (typeof leitor.result === "string") {
                    const imagemPrincipal = novaImagem || leitor.result;
                    const imagemDeFallback = novaImagem ? leitor.result : "";
                    salvarEdicao(imagemPrincipal, imagemDeFallback);
                } else {
                    campoArquivo.setCustomValidity("Não foi possível ler a imagem.");
                    campoArquivo.reportValidity();
                }
            });
            leitor.addEventListener("error", () => {
                campoArquivo.setCustomValidity("Não foi possível ler a imagem.");
                campoArquivo.reportValidity();
            });
            leitor.readAsDataURL(arquivo);
        });

        configurarImagem(img, nome, url);
    }

    function campoRotulado(rotulo, campo) {
        const label = document.createElement("label");
        label.textContent = rotulo;
        label.append(campo);
        return label;
    }

    function configurarImagem(img, nome, url) {
        img.onerror = () => {
            const imagemAlternativa = img.dataset.fallbackImage;
            if (imagemAlternativa && img.src !== imagemAlternativa) {
                img.src = imagemAlternativa;
                return;
            }

            img.onerror = null;
            img.src = gerarIconeLetra(nome);
        };

        if (!url || img.getAttribute("src")) return;

        try {
            const { hostname, protocol } = new URL(url);
            if (hostname === "localhost" || hostname === "127.0.0.1" || protocol === "file:") {
                img.src = gerarIconeLetra(nome);
            } else {
                const base = ["https:", "", "https://google.com", "s2", "favicons"].join("/");
                img.src = `${base}?domain=${hostname}&sz=128`;
            }
        } catch {
            img.src = gerarIconeLetra(nome);
        }
    }

    const botaoAdicionar = document.querySelector("#btn-adicionar");
    const formulario = document.querySelector("#formulario-site");
    const gradeSites = document.querySelector(".grid-sites");
    const campoNome = document.querySelector("#nome-novo-site");
    const campoUrl = document.querySelector("#url-novo-site");
    const campoImagem = document.querySelector("#imagem-novo-site");
    const campoArquivo = document.querySelector("#arquivo-novo-site");
    const campoModoNovoSite = document.querySelector("#modo-novo-site");
    const mensagemFormulario = document.querySelector("#mensagem-formulario");
    const mensagemPersistencia = document.querySelector("#mensagem-persistencia");
    const secaoCodigo = document.querySelector("#codigo-estatico");
    const blocoNovosSites = document.querySelector("#bloco-novos-sites");
    const trechoHtml = document.querySelector("#trecho-html");
    const mensagemCopia = document.querySelector("#mensagem-copia");
    const blocoNomesAlterados = document.querySelector("#bloco-nomes-alterados");
    const trechosRenomeados = document.querySelector("#trechos-renomeados");
    const mensagemCopiaRenomeados = document.querySelector("#mensagem-copia-renomeados");
    const novosSites = [];
    const sitesRenomeados = [];
    const chaveArmazenamento = "launcherSitesStudy";
    let armazenamentoDisponivel = true;
    let dadosLocais = { sites: [], edicoes: [] };

    function urlHttpValida(valor) {
        try {
            const protocolo = new URL(valor).protocol;
            return protocolo === "http:" || protocolo === "https:";
        } catch {
            return false;
        }
    }

    function imagemValida(valor) {
        if (/^data:image\/[a-z0-9.+-]+(?:;[^,]*)?,/i.test(valor)) {
            return true;
        }

        try {
            const protocolo = new URL(valor, window.location.href).protocol;
            return ["http:", "https:", "file:"].includes(protocolo);
        } catch {
            return false;
        }
    }

    function siteValido(site) {
        return site &&
            typeof site.nome === "string" &&
            site.nome.trim() !== "" &&
            urlHttpValida(site.url) &&
            typeof site.imagem === "string" &&
            (!site.imagem || imagemValida(site.imagem)) &&
            (typeof site.imagemAlternativa === "undefined" ||
                typeof site.imagemAlternativa === "string") &&
            (!site.imagemAlternativa || imagemValida(site.imagemAlternativa));
    }

    function carregarDadosLocais() {
        try {
            const conteudo = localStorage.getItem(chaveArmazenamento);
            if (!conteudo) return { sites: [], edicoes: [] };

            const dados = JSON.parse(conteudo);
            const dadosValidos = dados &&
                Array.isArray(dados.sites) &&
                Array.isArray(dados.edicoes) &&
                dados.sites.every((site) => typeof site.id === "string" && siteValido(site)) &&
                dados.edicoes.every((edicao) =>
                    typeof edicao.urlOriginal === "string" &&
                    urlHttpValida(edicao.urlOriginal) &&
                    siteValido(edicao.site)
                );

            if (!dadosValidos) {
                throw new Error("O formato dos sites salvos não é válido.");
            }

            return dados;
        } catch (erro) {
            armazenamentoDisponivel = false;
            console.error("Não foi possível ler os sites salvos neste navegador.", erro);
            mensagemPersistencia.textContent = "Não foi possível ler os sites salvos neste navegador. Escolha gerar código para não perder suas alterações.";
            return { sites: [], edicoes: [] };
        }
    }

    function salvarDadosLocais() {
        if (!armazenamentoDisponivel) return false;

        try {
            localStorage.setItem(chaveArmazenamento, JSON.stringify(dadosLocais));
            return true;
        } catch (erro) {
            armazenamentoDisponivel = false;
            console.error("Não foi possível salvar os sites neste navegador.", erro);
            mensagemPersistencia.textContent = "O navegador não permitiu salvar os dados localmente. Eles só permanecerão nesta página; use a opção de gerar código para guardá-los.";
            return false;
        }
    }

    function escaparHtml(valor) {
        return valor.replace(/[&<>"']/g, (caractere) => {
            const entidades = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return entidades[caractere];
        });
    }

    function criarCard(site, origem, idLocal) {
        const card = document.createElement("div");
        card.className = "card-site";
        card.dataset.origem = origem;
        if (idLocal) {
            card.dataset.idLocal = idLocal;
        }

        const imagem = document.createElement("img");
        imagem.className = "icone-site";
        imagem.alt = `Ícone ${site.nome}`;
        if (site.imagemAlternativa) {
            imagem.dataset.fallbackImage = site.imagemAlternativa;
        }
        imagem.src = site.imagem || site.imagemAlternativa || gerarIconeLetra(site.nome);

        const nome = document.createElement("div");
        nome.className = "nome-site";
        nome.textContent = site.nome;

        const url = document.createElement("div");
        url.className = "url-site";
        url.textContent = site.url;

        const botaoRodar = document.createElement("button");
        botaoRodar.className = "btn-rodar";
        botaoRodar.dataset.url = site.url;
        botaoRodar.textContent = "Rodar";

        card.append(imagem, nome, url, botaoRodar);
        prepararCard(card);
        return card;
    }

    function criarTrechoHtml(site) {
        const imagemPrincipal = site.imagem || site.imagemAlternativa || "";
        const atributoFallback = site.imagem && site.imagemAlternativa
            ? ` data-fallback-image="${escaparHtml(site.imagemAlternativa)}"`
            : "";

        return `<div class="card-site">
    <img src="${escaparHtml(imagemPrincipal)}" alt="Ícone ${escaparHtml(site.nome)}" class="icone-site"${atributoFallback}>
    <div class="nome-site">${escaparHtml(site.nome)}</div>
    <div class="url-site">${escaparHtml(site.url)}</div>
    <button class="btn-rodar" data-url="${escaparHtml(site.url)}">Rodar</button>
</div>`;
    }

    function criarTrechoCard(card, nome) {
        const img = card.querySelector(".icone-site");
        const btn = card.querySelector(".btn-rodar");
        const url = btn.dataset.url || card.querySelector(".url-site").textContent.trim();
        const imagem = img.dataset.originalImage;
        const atributoImagem = imagem ? ` src="${escaparHtml(imagem)}"` : "";
        const atributoFallback = img.dataset.fallbackImage
            ? ` data-fallback-image="${escaparHtml(img.dataset.fallbackImage)}"`
            : "";

        return `<div class="card-site">
    <img${atributoImagem} alt="Ícone ${escaparHtml(nome)}" class="icone-site"${atributoFallback}>
    <div class="nome-site">${escaparHtml(nome)}</div>
    <div class="url-site">${escaparHtml(url)}</div>
    <button class="btn-rodar" data-url="${escaparHtml(url)}">Rodar</button>
</div>`;
    }

    function adicionarOuAtualizarTrecho(card, dadosDoSite) {
        const siteExistente = sitesRenomeados.find((item) => item.card === card);
        if (siteExistente) {
            siteExistente.trecho = criarTrechoCard(card, dadosDoSite.nome);
        } else {
            sitesRenomeados.push({
                card,
                trecho: criarTrechoCard(card, dadosDoSite.nome)
            });
        }
    }

    function atualizarPainelCodigo() {
        trechoHtml.value = novosSites
            .map((item) => criarTrechoHtml(item.site))
            .join("\n\n");
        trechosRenomeados.value = sitesRenomeados
            .map((item) => item.trecho)
            .join("\n\n");
        blocoNovosSites.hidden = novosSites.length === 0;
        blocoNomesAlterados.hidden = sitesRenomeados.length === 0;
        secaoCodigo.hidden = novosSites.length === 0 && sitesRenomeados.length === 0;
    }

    function removerSiteDoCodigo(card) {
        const indice = novosSites.findIndex((item) => item.card === card);
        if (indice !== -1) {
            novosSites.splice(indice, 1);
        }

        const indiceEditado = sitesRenomeados.findIndex((item) => item.card === card);
        if (indiceEditado !== -1) {
            sitesRenomeados.splice(indiceEditado, 1);
        }
        atualizarPainelCodigo();
    }

    function aplicarDadosNoCard(card, site) {
        const nome = card.querySelector(".nome-site");
        const url = card.querySelector(".url-site");
        const botaoRodar = card.querySelector(".btn-rodar");
        const img = card.querySelector(".icone-site");

        nome.textContent = site.nome;
        url.textContent = site.url;
        botaoRodar.dataset.url = site.url;
        img.dataset.originalImage = site.imagem;
        if (site.imagemAlternativa) {
            img.dataset.fallbackImage = site.imagemAlternativa;
        } else {
            delete img.dataset.fallbackImage;
        }

        img.removeAttribute("src");
        if (site.imagem) {
            img.src = site.imagem;
        }
        configurarImagem(img, site.nome, site.url);
    }

    function guardarSiteNoNavegador(site, id) {
        const dados = { ...site, id };
        dadosLocais.sites = dadosLocais.sites.filter((item) => item.id !== id);
        dadosLocais.sites.push(dados);
    }

    function atualizarTrechoEditado(card, site, modo) {
        const origem = card.dataset.origem;
        let armazenamentoSalvo = true;

        if (modo === "local") {
            removerSiteDoCodigo(card);

            if (origem === "estatico") {
                const urlOriginal = card.dataset.urlOriginal;
                const edicao = { urlOriginal, site };
                const indice = dadosLocais.edicoes.findIndex((item) => item.urlOriginal === urlOriginal);
                if (indice === -1) {
                    dadosLocais.edicoes.push(edicao);
                } else {
                    dadosLocais.edicoes[indice] = edicao;
                }
            } else {
                const id = card.dataset.idLocal || criarIdLocal();
                card.dataset.idLocal = id;
                card.dataset.origem = "local";
                guardarSiteNoNavegador(site, id);
            }

            armazenamentoSalvo = salvarDadosLocais();
            if (armazenamentoSalvo) {
                mensagemPersistencia.textContent = "Alterações salvas neste navegador. Elas não aparecem automaticamente nos outros navegadores.";
            }
            return;
        }

        if (origem === "estatico") {
            const urlOriginal = card.dataset.urlOriginal;
            const totalAntes = dadosLocais.edicoes.length;
            dadosLocais.edicoes = dadosLocais.edicoes.filter((item) => item.urlOriginal !== urlOriginal);
            if (dadosLocais.edicoes.length !== totalAntes) {
                armazenamentoSalvo = salvarDadosLocais();
            }
            adicionarOuAtualizarTrecho(card, site);
        } else {
            if (origem === "local") {
                dadosLocais.sites = dadosLocais.sites.filter((item) => item.id !== card.dataset.idLocal);
                armazenamentoSalvo = salvarDadosLocais();
                card.dataset.origem = "codigo";
                delete card.dataset.idLocal;
            }

            const novoSite = novosSites.find((item) => item.card === card);
            if (novoSite) {
                novoSite.site = site;
            } else {
                novosSites.push({ site, card });
            }
        }

        atualizarPainelCodigo();
        if (!armazenamentoSalvo) return;
        mensagemPersistencia.textContent = "Código atualizado. Copie o trecho e publique o projeto para compartilhar as alterações.";
    }

    function criarIdLocal() {
        return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    const cardsEstaticos = [...document.querySelectorAll(".card-site")];
    cardsEstaticos.forEach((card) => {
        const botaoRodar = card.querySelector(".btn-rodar");
        card.dataset.origem = "estatico";
        card.dataset.urlOriginal = botaoRodar.dataset.url;
    });

    dadosLocais = carregarDadosLocais();
    dadosLocais.edicoes.forEach((edicao) => {
        const card = cardsEstaticos.find((item) => item.dataset.urlOriginal === edicao.urlOriginal);
        if (card) {
            aplicarDadosNoCard(card, edicao.site);
        }
    });
    dadosLocais.sites.forEach((site) => {
        gradeSites.append(criarCard(site, "local", site.id));
    });
    cardsEstaticos.forEach(prepararCard);

    function atualizarTrechoNovo(site, card) {
        const existente = novosSites.find((item) => item.card === card);
        if (existente) {
            existente.site = site;
        } else {
            novosSites.push({ site, card });
        }
        atualizarPainelCodigo();
    }

    botaoAdicionar.addEventListener("click", () => {
        const mostrarFormulario = formulario.hidden;
        formulario.hidden = !mostrarFormulario;
        botaoAdicionar.setAttribute("aria-expanded", String(mostrarFormulario));
        mensagemFormulario.textContent = "";
        if (mostrarFormulario) campoNome.focus();
    });

    document.querySelector("#btn-cancelar").addEventListener("click", () => {
        formulario.reset();
        formulario.hidden = true;
        botaoAdicionar.setAttribute("aria-expanded", "false");
        mensagemFormulario.textContent = "";
    });

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        mensagemFormulario.textContent = "";

        const arquivo = campoArquivo.files[0];
        const imagem = campoImagem.value.trim();
        const url = campoUrl.value.trim();

        if (!urlHttpValida(url) || (imagem && !urlHttpValida(imagem))) {
            mensagemFormulario.textContent = "Use links que comecem com http:// ou https://.";
            return;
        }

        if (!imagem && !arquivo) {
            mensagemFormulario.textContent = "Informe a URL de uma imagem ou escolha um arquivo.";
            return;
        }

        if (arquivo && !arquivo.type.startsWith("image/")) {
            mensagemFormulario.textContent = "Escolha um arquivo de imagem válido.";
            return;
        }

        const adicionarSite = (imagemAlternativa) => {
            const modo = campoModoNovoSite.value;
            const imagemPrincipal = imagem || imagemAlternativa;
            const site = {
                nome: campoNome.value.trim(),
                url,
                imagem: imagemPrincipal,
                imagemAlternativa: imagem ? imagemAlternativa : ""
            };

            let card;
            if (modo === "local") {
                const id = criarIdLocal();
                dadosLocais.sites.push({ ...site, id });
                card = criarCard(site, "local", id);
                if (salvarDadosLocais()) {
                    mensagemPersistencia.textContent = "Salvo neste navegador. Não é necessário fazer git push; os dados não são compartilhados com outros navegadores.";
                }
            } else {
                card = criarCard(site, "codigo");
                atualizarTrechoNovo(site, card);
                mensagemPersistencia.textContent = "Código gerado. Copie o trecho e publique o projeto para compartilhá-lo.";
            }

            gradeSites.append(card);
            formulario.reset();
            formulario.hidden = true;
            botaoAdicionar.setAttribute("aria-expanded", "false");
            if (modo === "codigo") {
                secaoCodigo.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                card.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        };

        if (!arquivo) {
            adicionarSite("");
            return;
        }

        const leitor = new FileReader();
        leitor.addEventListener("load", () => {
            if (typeof leitor.result === "string") {
                adicionarSite(leitor.result);
            } else {
                mensagemFormulario.textContent = "Não foi possível ler a imagem. Tente escolher o arquivo novamente.";
            }
        });
        leitor.addEventListener("error", () => {
            mensagemFormulario.textContent = "Não foi possível ler a imagem. Tente escolher outro arquivo.";
        });
        leitor.readAsDataURL(arquivo);
    });

    document.querySelector("#btn-copiar").addEventListener("click", async () => {
        await copiarTexto(trechoHtml, mensagemCopia, "Sites novos copiados.");
    });

    document.querySelector("#btn-copiar-renomeados").addEventListener("click", async () => {
        await copiarTexto(trechosRenomeados, mensagemCopiaRenomeados, "Cartões editados copiados.");
    });

    async function copiarTexto(campo, mensagem, sucesso) {
        try {
            await navigator.clipboard.writeText(campo.value);
            mensagem.textContent = `${sucesso} Cole o código em index.html e publique o projeto.`;
        } catch {
            campo.focus();
            campo.select();
            mensagem.textContent = "Selecione o código e pressione Ctrl+C para copiá-lo.";
        }
    }
});
