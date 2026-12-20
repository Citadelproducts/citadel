// Citadel option "cards-ambient": copy a card's poster into --cit-poster when it gains focus or the mouse,
// so cards-ambient.css can paint the glow. Images load lazily, so read it at that moment, not earlier.
(function () {
    function light(e) {
        var card = e.target && e.target.closest && e.target.closest('.card');
        var img = card && card.querySelector('.cardImageContainer');
        if (img && img.style.backgroundImage) card.style.setProperty('--cit-poster', img.style.backgroundImage);
    }
    document.addEventListener('focusin', light);
    document.addEventListener('mouseover', light);
})();
