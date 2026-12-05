(function () {
    'use strict';

    // 1. Легкая очистка при запуске (не ломает активные базы Lampa)
    function cleanOnStart() {
        try {
            var keys = [];
            for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (
                    k &&
                    (k.indexOf('cache_') === 0 ||
                        k.indexOf('tmdb_') === 0 ||
                        k.indexOf('online_cache') === 0 ||
                        k.indexOf('torrent_cache') === 0)
                ) {
                    keys.push(k);
                }
            }
            for (var j = 0; j < keys.length; j++) {
                localStorage.removeItem(keys[j]);
            }
            sessionStorage.clear();
        } catch (e) {}
    }

    // 2. Полная очистка при выходе/сворачивании (включая IndexedDB и Cache API)
    function purgeOnExit() {
        cleanOnStart();
        try {
            if (window.caches && caches.keys) {
                caches.keys().then(function (names) {
                    for (var i = 0; i < names.length; i++) {
                        caches.delete(names[i]);
                    }
                });
            }

            if (window.indexedDB && indexedDB.databases) {
                indexedDB.databases().then(function (dbs) {
                    for (var i = 0; i < dbs.length; i++) {
                        if (dbs[i].name) {
                            indexedDB.deleteDatabase(dbs[i].name);
                        }
                    }
                });
            }
        } catch (e) {}
    }

    // Запускаем легкую очистку сразу при старте плагина
    cleanOnStart();

    // Вешаем полную очистку на сворачивание вкладки ТВ
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') {
            purgeOnExit();
        }
    });

    // Вешаем полную очистку на штатный выход из Lampa
    if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'destroy' || e.type === 'exit') {
                purgeOnExit();
            }
        });
    }
})();
