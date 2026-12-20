// Citadel option "home-hero": a featured banner at the top of Home: the newest film's backdrop, logo,
// synopsis, Play and Details. Uses only the public API (latest items; Play = the server's own "play on this
// device" remote-control command, the same one the Cast menu uses), so Jellyfin itself is unchanged.
// shortcut: one featured film and English button labels; rotate several and use the client's translations if approved.
(function () {
    var loading = false;

    function playHere(id) {
        var api = window.ApiClient;
        api.getSessions({ deviceId: api.deviceId() }).then(function (sessions) {
            if (sessions[0]) api.sendPlayCommand(sessions[0].Id, { ItemIds: id, PlayCommand: 'PlayNow' });
        });
    }

    function render(tab, item) {
        var api = window.ApiClient, id = item.Id;
        var image = function (type, width) { return api.getUrl('Items/' + id + '/Images/' + type, { maxWidth: width, quality: 90 }); };
        var hero = document.createElement('section');
        hero.className = 'citadel-hero';
        hero.innerHTML = '<div class="citadel-hero-art"></div><div class="citadel-hero-body"><div class="citadel-hero-title"></div>'
            + '<div class="citadel-hero-meta"></div><p class="citadel-hero-overview"></p><div class="citadel-hero-actions">'
            + '<button type="button" class="citadel-hero-play"><span class="material-icons play_arrow" aria-hidden="true"></span>Play</button>'
            + '<a class="citadel-hero-more"><span class="material-icons info_outline" aria-hidden="true"></span>Details</a></div></div>';
        if (item.BackdropImageTags && item.BackdropImageTags.length) {
            hero.querySelector('.citadel-hero-art').style.backgroundImage = 'url("' + image('Backdrop', 1920) + '")';
        }
        var title = hero.querySelector('.citadel-hero-title');
        if (item.ImageTags && item.ImageTags.Logo) {
            var logo = document.createElement('img');
            logo.src = image('Logo', 900);
            logo.alt = item.Name;
            title.appendChild(logo);
        } else {
            title.textContent = item.Name;
        }
        var minutes = item.RunTimeTicks ? Math.round(item.RunTimeTicks / 6e8) + ' min' : '';
        hero.querySelector('.citadel-hero-meta').textContent = [item.ProductionYear, minutes, item.OfficialRating,
            (item.Genres || []).slice(0, 2).join(', ')].filter(Boolean).join('   ·   ');
        hero.querySelector('.citadel-hero-overview').textContent = item.Overview || '';
        hero.querySelector('.citadel-hero-more').href = '#/details?id=' + id + '&serverId=' + api.serverId();
        hero.querySelector('.citadel-hero-play').addEventListener('click', function () { playHere(id); });
        tab.prepend(hero);
    }

    function update() {
        var tab = document.querySelector('#indexPage:not(.hide) #homeTab');
        var api = window.ApiClient;
        if (!tab || loading || tab.querySelector('.citadel-hero') || !api || !api.getCurrentUserId()) return;
        loading = true;
        api.getJSON(api.getUrl('Users/' + api.getCurrentUserId() + '/Items/Latest', {
            IncludeItemTypes: 'Movie', Limit: 1, Fields: 'Overview,Genres,ProductionYear,OfficialRating,RunTimeTicks'
        })).then(function (items) {
            if (items[0]) render(tab, items[0]);
        }).finally(function () { loading = false; });
    }

    new MutationObserver(update).observe(document, { childList: true, subtree: true });
})();
