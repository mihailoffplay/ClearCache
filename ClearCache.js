(function () {
    'use strict';

    function cleanLampaCache() {
        try {
            var keysToRemove = [];
            for (var i = 0; i < localStorage.length; i++) {
                var key = localStorage.key(i);
                if (!key) continue;

                // Удаляем исключительно временный кэш карточек и запросов
                if (
                    key.indexOf('cache_') === 0 ||
                    key.indexOf('tmdb_') === 0 ||
                    key.indexOf('online_cache') === 0 ||
                    key.indexOf('torrent_cache') === 0
                ) {
                    keysToRemove.push(key);
                }
            }

            for (var j = 0; j < keysToRemove.length; j++) {
                localStorage.removeItem(keysToRemove[j]);
            }
        } catch (e) {}
    }

    cleanLampaCache();

    window.addEventListener('beforeunload', cleanLampaCache);
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') {
            cleanLampaCache();
        }
    });

    if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'destroy' || e.type === 'exit') {
                cleanLampaCache();
            }
        });
    }
})();