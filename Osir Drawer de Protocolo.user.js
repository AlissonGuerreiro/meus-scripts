// ==UserScript==
// @name         Osir - Drawer de Protocolo no Atendimento
// @namespace    https://github.com/AlissonGuerreiro/meus-scripts
// @version      1.2
// @description  Deixa "Protocolo 1234567" clicável na tela de atendimento e abre o protocolo em Drawer (iframe), sem sair da tela atual.
// @author       Alisson Guerreiro
// @match        https://erp.osirnet.com.br/attendance*
// @license      MIT
// @homepageURL  https://github.com/AlissonGuerreiro/meus-scripts
// @downloadURL  https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Osir%20Drawer%20de%20Protocolo.user.js
// @updateURL    https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/Osir%20Drawer%20de%20Protocolo.user.js
// @supportURL   https://github.com/AlissonGuerreiro/meus-scripts/issues
// ==/UserScript==

(function () {
    'use strict';

    const CONFIG = {
        /*
         * Rota nativa do ERP (a mesma usada pelo "olho"
         * em Workspace > Ver solicitações).
         */
        PROTOCOL_ROUTE: '/attendance#/customer-attendance/',

        DRAWER_PERCENT: 0.90,

        /*
         * Usado no clique, para achar "Protocolo 1234567"
         * no meio de um texto maior.
         */
        INLINE_REGEX: /Protocolo\s+(\d{5,9})/g,
    };

    const IFRAME_ID = 'tm-osir-proto-iframe';

    /*
     * ============================================================
     * PROTEÇÃO CONTRA LOOP
     * ============================================================
     *
     * O iframe do Drawer também carrega /attendance, então o
     * Tampermonkey roda este script lá dentro também.
     * Dentro do Drawer não fazemos nada.
     */
    try {
        if (window.frameElement && window.frameElement.id === IFRAME_ID) {
            return;
        }
    } catch (_) {
        /* frame de outro domínio: segue normal */
    }

    /*
     * ============================================================
     * ESTADO
     * ============================================================
     */

    let iframeLoadedUrl = '';
    let drawerOpen = false;
    let loadingTimer = null;

    let overlay = null;
    let drawer = null;
    let iframe = null;
    let titleElement = null;
    let loadingElement = null;

    /*
     * ============================================================
     * URL
     * ============================================================
     */

    function buildProtocolUrl(protocol) {
        return window.location.origin + CONFIG.PROTOCOL_ROUTE + protocol;
    }

    /*
     * ============================================================
     * ESTILO
     * ============================================================
     */

    function injectStyles() {
        if (document.getElementById('tm-osir-proto-style')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'tm-osir-proto-style';

        style.textContent = `
            /* Número do protocolo com cara de link */
            ::highlight(tm-osir-protocolo) {
                color: #3377ca;
                text-decoration: underline;
            }

            html.tm-proto-hover,
            html.tm-proto-hover * {
                cursor: pointer !important;
            }

            #tm-osir-proto-overlay {
                position: fixed;
                inset: 0;
                z-index: 2147482990;
                display: none;
                align-items: center;
                justify-content: center;
                background: rgba(0,0,0,.42);
            }

            #tm-osir-proto-overlay.tm-visible {
                display: flex;
            }

            #tm-osir-proto-drawer {
                position: relative;
                width: 90vw;
                height: 90vh;
                min-width: 600px;
                min-height: 400px;
                background: #fff;
                border-radius: 6px;
                overflow: hidden;
                box-shadow:
                    0 18px 50px rgba(0,0,0,.35),
                    0 2px 8px rgba(0,0,0,.18);
                display: flex;
                flex-direction: column;
            }

            #tm-osir-proto-header {
                flex: 0 0 42px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0 12px 0 16px;
                background: #3377ca;
                color: #fff;
                font-family: Arial, Helvetica, sans-serif;
            }

            #tm-osir-proto-title {
                font-size: 14px;
                font-weight: 600;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            #tm-osir-proto-close {
                width: 30px;
                height: 30px;
                padding: 0;
                border: 0;
                border-radius: 4px;
                background: transparent;
                color: #fff;
                font-size: 22px;
                line-height: 30px;
                cursor: pointer;
            }

            #tm-osir-proto-close:hover {
                background: rgba(255,255,255,.15);
            }

            #tm-osir-proto-content {
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                background: #fff;
            }

            #${IFRAME_ID} {
                display: block;
                width: 100%;
                height: 100%;
                border: 0;
                margin: 0;
                padding: 0;
                background: #fff;
            }

            #tm-osir-proto-loading {
                position: absolute;
                inset: 0;
                z-index: 5;
                display: none;
                align-items: center;
                justify-content: center;
                background: #fff;
                font-family: Arial, Helvetica, sans-serif;
                font-size: 13px;
                color: #555;
            }
        `;

        document.head.appendChild(style);
    }

    /*
     * ============================================================
     * INTERFACE (overlay + drawer + iframe)
     * ============================================================
     */

    function createInterface() {
        if (document.getElementById('tm-osir-proto-overlay')) {
            return;
        }

        injectStyles();

        overlay = document.createElement('div');
        overlay.id = 'tm-osir-proto-overlay';

        overlay.addEventListener('click', function (event) {
            if (event.target === overlay) {
                closeDrawer();
            }
        });

        drawer = document.createElement('div');
        drawer.id = 'tm-osir-proto-drawer';

        /* Header */
        const header = document.createElement('div');
        header.id = 'tm-osir-proto-header';

        titleElement = document.createElement('div');
        titleElement.id = 'tm-osir-proto-title';
        titleElement.textContent = 'Protocolo';

        const closeButton = document.createElement('button');
        closeButton.id = 'tm-osir-proto-close';
        closeButton.type = 'button';
        closeButton.innerHTML = '&times;';
        closeButton.title = 'Fechar';
        closeButton.addEventListener('click', closeDrawer);

        header.appendChild(titleElement);
        header.appendChild(closeButton);

        /* Conteúdo */
        const content = document.createElement('div');
        content.id = 'tm-osir-proto-content';

        loadingElement = document.createElement('div');
        loadingElement.id = 'tm-osir-proto-loading';
        loadingElement.textContent = 'Carregando protocolo...';

        iframe = document.createElement('iframe');
        iframe.id = IFRAME_ID;
        iframe.title = 'Tela do protocolo';

        iframe.addEventListener('load', function () {
            /*
             * Ignora o about:blank usado para forçar o recarregamento.
             */
            try {
                if (iframe.contentWindow.location.href === 'about:blank') {
                    return;
                }
            } catch (_) { /* ignore */ }

            window.clearTimeout(loadingTimer);

            iframeLoadedUrl = iframe.dataset.tmLoadedUrl || iframe.src || '';

            if (loadingElement) {
                loadingElement.style.display = 'none';
            }

            /*
             * ESC dentro do iframe também fecha
             * (o teclado lá dentro não chega aqui).
             */
            try {
                iframe.contentWindow.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && drawerOpen) {
                        closeDrawer();
                    }
                });
            } catch (_) { /* ignore */ }

            [100, 500, 1000, 2000].forEach(function (delay) {
                window.setTimeout(adjustIframeLayout, delay);
            });
        });

        content.appendChild(iframe);
        content.appendChild(loadingElement);

        drawer.appendChild(header);
        drawer.appendChild(content);
        overlay.appendChild(drawer);

        /*
         * Nunca removemos o overlay nem o iframe.
         * Fechar = só esconder.
         */
        document.body.appendChild(overlay);

        window.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && drawerOpen) {
                closeDrawer();
            }
        });

        window.addEventListener('resize', function () {
            if (drawerOpen) {
                resizeDrawer();
            }
        });

        resizeDrawer();
    }

    function resizeDrawer() {
        if (!drawer) {
            return;
        }

        const width = Math.min(
            Math.floor(window.innerWidth * CONFIG.DRAWER_PERCENT),
            window.innerWidth - 30
        );

        const height = Math.min(
            Math.floor(window.innerHeight * CONFIG.DRAWER_PERCENT),
            window.innerHeight - 30
        );

        drawer.style.width = Math.max(600, width) + 'px';
        drawer.style.height = Math.max(400, height) + 'px';
    }

    function adjustIframeLayout() {
        try {
            iframe.contentWindow.dispatchEvent(new Event('resize'));
        } catch (_) { /* ignore */ }
    }

    /*
     * ============================================================
     * ABRIR / FECHAR
     * ============================================================
     */

    function openDrawer(protocol) {
        createInterface();

        const url = buildProtocolUrl(protocol);

        drawerOpen = true;
        resizeDrawer();

        titleElement.textContent = 'Protocolo ' + protocol;
        overlay.classList.add('tm-visible');

        /*
         * Mesmo protocolo já carregado: só mostra
         * do jeito que estava.
         */
        if (iframeLoadedUrl === url) {
            adjustIframeLayout();
            return;
        }

        loadingElement.style.display = 'flex';

        iframe.dataset.tmLoadedUrl = url;
        iframeLoadedUrl = '';

        /*
         * IMPORTANTE (correção v1.1):
         *
         * Entre um protocolo e outro só muda a parte depois do '#'.
         * Trocar só isso NÃO recarrega a página e o ERP lá dentro
         * continua no protocolo anterior.
         *
         * Por isso passamos por about:blank antes: assim a tela
         * de atendimento carrega do zero com o protocolo novo.
         */
        iframe.src = 'about:blank';

        window.setTimeout(function () {
            iframe.src = url;
        }, 50);

        /*
         * Segurança: se por algum motivo o load não vier,
         * tira o "Carregando..." depois de 20s.
         */
        window.clearTimeout(loadingTimer);
        loadingTimer = window.setTimeout(function () {
            loadingElement.style.display = 'none';
        }, 20000);
    }

    function closeDrawer() {
        drawerOpen = false;

        /*
         * NÃO limpamos nem removemos o iframe.
         */
        if (overlay) {
            overlay.classList.remove('tm-visible');
        }
    }

    /*
     * ============================================================
     * PINTAR "Protocolo 1234567" DE AZUL
     * ============================================================
     *
     * A tela é React. Para não quebrar nada, NÃO mexemos no
     * texto da página. Usamos o CSS Custom Highlight API:
     * o navegador "pinta" só o pedaço do número, sem criar
     * nem trocar elementos.
     */

    const HIGHLIGHT_NAME = 'tm-osir-protocolo';

    function markProtocolLines(root) {
        if (!root || !window.CSS || !CSS.highlights || typeof Highlight === 'undefined') {
            return;
        }

        const ranges = [];

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT
        );

        let node;

        while ((node = walker.nextNode())) {
            const text = node.nodeValue || '';

            if (text.indexOf('Protocolo') === -1) {
                continue;
            }

            const parent = node.parentElement;

            if (
                !parent ||
                parent.closest('#tm-osir-proto-overlay') ||
                parent.closest('script, style, textarea, input')
            ) {
                continue;
            }

            CONFIG.INLINE_REGEX.lastIndex = 0;

            let match;

            while ((match = CONFIG.INLINE_REGEX.exec(text))) {
                /*
                 * Pinta só o número (não a palavra "Protocolo").
                 */
                const numberStart =
                    match.index + match[0].length - match[1].length;

                const range = document.createRange();
                range.setStart(node, numberStart);
                range.setEnd(node, numberStart + match[1].length);

                ranges.push(range);
            }
        }

        CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges));
    }

    /*
     * Mãozinha do mouse em cima do número.
     */
    let hoverFrame = 0;

    function handleMouseMove(event) {
        if (hoverFrame) {
            return;
        }

        hoverFrame = window.requestAnimationFrame(function () {
            hoverFrame = 0;

            const inOverlay =
                event.target.closest &&
                event.target.closest('#tm-osir-proto-overlay');

            const over = !inOverlay && Boolean(getProtocolFromClickPoint(event));

            document.documentElement.classList.toggle('tm-proto-hover', over);
        });
    }

    /*
     * Quando a linha está no meio de um texto maior,
     * descobrimos pelo ponto do clique se foi em cima de
     * "Protocolo 1234567".
     */
    function getProtocolFromClickPoint(event) {
        let textNode = null;
        let offset = 0;

        if (document.caretRangeFromPoint) {
            const range = document.caretRangeFromPoint(event.clientX, event.clientY);
            if (range) {
                textNode = range.startContainer;
                offset = range.startOffset;
            }
        } else if (document.caretPositionFromPoint) {
            const pos = document.caretPositionFromPoint(event.clientX, event.clientY);
            if (pos) {
                textNode = pos.offsetNode;
                offset = pos.offset;
            }
        }

        if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
            return null;
        }

        const text = textNode.nodeValue || '';
        CONFIG.INLINE_REGEX.lastIndex = 0;

        let match;
        while ((match = CONFIG.INLINE_REGEX.exec(text))) {
            const start = match.index;
            const end = start + match[0].length;

            if (offset >= start && offset <= end) {
                return match[1];
            }
        }

        return null;
    }

    function handleClick(event) {
        if (event.target.closest && event.target.closest('#tm-osir-proto-overlay')) {
            return;
        }

        /* Não atrapalha quem está selecionando texto */
        const selection = window.getSelection();
        if (selection && String(selection).length > 0) {
            return;
        }

        const protocol = getProtocolFromClickPoint(event);

        if (!protocol) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        openDrawer(protocol);
    }

    /*
     * ============================================================
     * BOOT
     * ============================================================
     */

    function boot() {
        if (!document.body) {
            window.setTimeout(boot, 300);
            return;
        }

        injectStyles();
        markProtocolLines(document.body);

        document.addEventListener('click', handleClick, true);
        document.addEventListener('mousemove', handleMouseMove, true);

        /*
         * O React troca a tela o tempo todo (abas, gavetas,
         * descrição). Remarcamos sempre que algo muda.
         */
        let pending = false;

        const observer = new MutationObserver(function () {
            if (pending) {
                return;
            }

            pending = true;

            window.setTimeout(function () {
                pending = false;
                markProtocolLines(document.body);
            }, 250);
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
        boot();
    }

})();
