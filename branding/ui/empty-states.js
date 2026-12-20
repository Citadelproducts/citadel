// Citadel option "empty-states": Favorites shows a blank screen when nothing is a favorite. Once the tab has
// loaded and every section stayed hidden, add a short message (styled in empty-states.css).
// shortcut: English text only; use the client's translations if approved.
(function () {
    var timer;
    function check() {
        var tab = document.querySelector('#favoritesTab.is-active');
        if (!tab) return;
        var sections = tab.querySelectorAll('.sections > .verticalSection');
        var shown = tab.querySelectorAll('.sections > .verticalSection:not(.hide)').length;
        var note = tab.querySelector('.citadel-empty');
        if (shown && note) note.remove();
        if (!sections.length || shown || note) return;
        note = document.createElement('div');
        note.className = 'citadel-empty citadel-empty-favorites';
        note.innerHTML = '<div class="citadel-empty-title">No favorites yet</div>'
            + '<div class="citadel-empty-text">Press the heart on any film to keep it here.</div>';
        tab.appendChild(note);
    }
    // Sections start hidden and appear as their data arrives: wait for the page to settle before deciding.
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(check, 700); })
        .observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();
