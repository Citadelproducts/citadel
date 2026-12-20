// Citadel core: tags <html> with the current screen (data-citadel-route="login", "home", "details", ...),
// so an option can style one screen without :has(), which older TV browsers (Tizen before 2024) lack.
// The web client changes routes with pushState (no hashchange event), so watch the DOM for page swaps.
(function () {
    var root = document.documentElement, last;
    function update() {
        var route = location.hash.replace(/^#\/?/, '').split(/[?/]/)[0] || 'home';
        if (route !== last) root.setAttribute('data-citadel-route', last = route);
    }
    new MutationObserver(update).observe(document, { childList: true, subtree: true });
    window.addEventListener('popstate', update);
    update();
})();
