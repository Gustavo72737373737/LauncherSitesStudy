document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".card-site");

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

    cards.forEach((card) => {
        const img = card.querySelector(".icone-site");
        const nome = card.querySelector(".nome-site")?.textContent || "Site";
        const btn = card.querySelector(".btn-rodar");
        const url = btn?.dataset.url || card.querySelector(".url-site")?.textContent.trim();

        // Clique único no botão Rodar
        if (btn && url) {
            btn.addEventListener("click", () => {
                window.open(url, "_blank");
            });
        }

        if (!img || !url) return;

        // Se qualquer imagem falhar, gera o ícone com a letra inicial
        img.onerror = () => {
            img.onerror = null;
            img.src = gerarIconeLetra(nome);
        };

        // Se o <img> estiver sem src no HTML, busca favicon ou gera a letra
        if (!img.getAttribute("src")) {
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
    });
});
