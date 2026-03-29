/// env-config.js — заглушка для dev; в контейнере перезаписывается entrypoint-скриптом из docker/app-env.sh.
(function (window) {
  window.app = window.app || {}
  window.app.env = window.app.env || {}
})(window)
