// ==UserScript==
// @name         Projeto Retrabalho TESTE
// @namespace    https://erp.osirnet.com.br/
// @version      9.0.0
// @description  APOSENTADO em 28/11/2026. Use o script oficial (Projeto Retrabalho).
// @match        https://erp.osirnet.com.br/*
// @grant        none
// @downloadURL  https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/projeto-retrabalho-teste.user.js
// @updateURL    https://raw.githubusercontent.com/AlissonGuerreiro/meus-scripts/main/projeto-retrabalho-teste.user.js
// ==/UserScript==

// Esta versão de TESTE acabou. Ela não faz mais nada.
// Ligue o "Projeto Retrabalho" no Tampermonkey e apague (ou desligue) este.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  console.warn('[Projeto Retrabalho TESTE] aposentado: ligue o "Projeto Retrabalho" no Tampermonkey.');
  const avisar = () => {
    if (sessionStorage.getItem('aviso-projeto-retrabalho-teste.user.js')) return;
    sessionStorage.setItem('aviso-projeto-retrabalho-teste.user.js', '1');
    const d = document.createElement('div');
    d.textContent = '⚠ "Projeto Retrabalho TESTE" foi aposentado. Ligue o "Projeto Retrabalho" no Tampermonkey e apague este. (clique para fechar)';
    d.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;max-width:360px;background:#c62828;color:#fff;padding:12px 14px;border-radius:10px;font:14px/1.4 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer';
    d.onclick = () => d.remove();
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 20000);
  };
  if (document.body) avisar(); else document.addEventListener('DOMContentLoaded', avisar);
})();
