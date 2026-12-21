
        document.addEventListener('DOMContentLoaded', () => {
            const botoes = document.querySelectorAll('.btn-rodar');
            
            botoes.forEach(botao => {
                botao.addEventListener('click', (e) => {
                    const url = e.target.getAttribute('data-url');
                    if (url) {
                        window.open(url, '_blank');
                    }
                });
            });
        });



        document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".card-site");

    // Gera um ícone SVG com a inicial do site caso não exista favicon
    function gerarIconeLetra(nome) {
        const letra = (nome.trim()[0] || "?").toUpperCase();
        const svg = `
            <svg xmlns="http://w3.org" width="64" height="64" viewBox="0 0 64 64">
                <rect width="64" height="64" rx="14" fill="#2563eb"/>
                <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
                      fill="#ffffff" font-family="sans-serif" font-size="30" font-weight="bold">
                    ${letra}
                </text>
            </svg>`;
        return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
    }

    cards.forEach((card) => {
        const img = card.querySelector(".icone-site");
        const nome = card.querySelector(".nome-site")?.textContent || "Site";
        const btn = card.querySelector(".btn-rodar");
        const url = btn?.dataset.url || card.querySelector(".url-site")?.textContent.trim();

        // Ação do botão Rodar
        if (btn && url) {
            btn.addEventListener("click", () => {
                window.open(url, "_blank");
            });
        }

        if (!img || !url) return;

        // Se a imagem falhar ao carregar, usa o ícone gerado com a inicial
        img.onerror = () => {
            img.onerror = null;
            img.src = gerarIconeLetra(nome);
        };

        // Se o <img> não tiver src definido, busca o favicon automaticamente pelo domínio
        if (!img.getAttribute("src")) {
            try {
                const dominio = new URL(url).hostname;
                if (dominio === "localhost" || dominio === "127.0.0.1") {
                    img.src = gerarIconeLetra(nome);
                } else {
                    img.src = `https://google.com{dominio}&sz=128`;
                }
            } catch {
                img.src = gerarIconeLetra(nome);
            }
        }
    });
});
