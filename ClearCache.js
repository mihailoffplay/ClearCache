(function () {
    'use strict';

    function purgeHeavyStorage() {
        try {
            // 1. Удаляем только временный кэш из localStorage (настройки и закладки не трогаем)
            var keys = [];
            for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (k && (k.indexOf('cache_') === 0 || k.indexOf('tmdb_') === 0 || k.indexOf('online_cache') === 0 || k.indexOf('torrent_cache') === 0)) {
                    keys.push(k);
                }
            }
            for (var j = 0; j < keys.length; j++) {
                localStorage.removeItem(keys[j]);
            }

            // 2. Чистим Cache Storage (кэш ресурсов движка Tizen)
            if (window.caches && caches.keys) {
                caches.keys().then(function (names) {
                    names.forEach(function (name) {
                        caches.delete(name);
                    });
                });
            }

            // 3. Чистим IndexedDB (именно там накапливаются тяжелые данные, вызывающие краш на Tizen)
            if (window.indexedDB && indexedDB.databases) {
                indexedDB.databases().then(function (dbs) {
                    dbs.forEach(function (db) {
                        if (db.name) indexedDB.deleteDatabase(db.name);
                    });
                });
            }
        } catch (e) {}
    }

    // Запускаем очистку при сворачивании или штатном выходе из приложения
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') {
            purgeHeavyStorage();
        }
    });

    if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'destroy' || e.type === 'exit') {
                purgeHeavyStorage();
            }
        });
    }
})();
