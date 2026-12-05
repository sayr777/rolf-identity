<!doctype html>
<html lang="${(locale.currentLanguageTag)!'ru'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Вход — РОЛЬФ Идентити</title>
  <link rel="stylesheet" href="${url.resourcesPath}/css/login.css">
</head>
<body>
  <main class="app-shell">
    <aside class="brand-panel">
      <a class="brand" href="http://localhost:3000/" aria-label="РОЛЬФ Идентити">
        <span class="brand-mark"><i></i><i></i><i></i></span>
        <span>
          <strong>РОЛЬФ</strong>
          <small>ИДЕНТИТИ</small>
        </span>
      </a>

      <div class="brand-copy">
        <span class="secure-badge">◇ ЕДИНЫЙ ВХОД</span>
        <h1>Безопасный доступ.<br><em>На любом устройстве.</em></h1>
        <p>Современная мультиплатформенная аутентификация на базе Keycloak.</p>
      </div>

      <div class="security-note">
        <span class="lock-icon">▣</span>
        <span><strong>Защищено Keycloak</strong><small>OpenID Connect · OAuth 2.0</small></span>
      </div>
    </aside>

    <section class="auth-area">
      <header>
        <span class="demo-status"><i></i> DEMO REALM · РОЛЬФ ИДЕНТИТИ</span>
        <a class="help-link" href="${properties.helpUrl!'http://localhost:3000/wiki/'}">?&nbsp; Помощь</a>
      </header>

      <div class="auth-layout">
        <nav class="method-nav" aria-label="Способы входа">
          <p>СПОСОБ ВХОДА</p>
          <span class="method active"><b>▣</b><span><strong>Логин и пароль</strong><small>Классический вход</small></span></span>
          <span class="method"><b>▦</b><span><strong>QR-код</strong><small>USB / Bluetooth сканер</small></span></span>
          <span class="method"><b>◫</b><span><strong>Мобильный 2FA</strong><small>Одноразовый код</small></span></span>
          <span class="method"><b>◎</b><span><strong>Face ID</strong><small>Web и Mobile</small></span></span>
          <span class="method"><b>◉</b><span><strong>Отпечаток</strong><small>Мобильное устройство</small></span></span>
          <span class="method"><b>)))</b><span><strong>NFC-ключ</strong><small>Аппаратный ключ</small></span></span>
        </nav>

        <section class="auth-card">
          <div class="card-heading">
            <span class="heading-icon">▣</span>
            <span>
              <h2>Войти в аккаунт</h2>
              <p>Используйте корпоративные данные</p>
            </span>
          </div>

          <div class="card-content">
            <#if message?has_content && message.type != 'warning'>
              <div class="alert ${message.type}" role="alert">${kcSanitize(message.summary)?no_esc}</div>
            </#if>

            <form id="kc-form-login" action="${url.loginAction}" method="post">
              <label>
                <span>Логин</span>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value="${(login.username!'')}"
                  autocomplete="username"
                  autofocus
                  required
                >
              </label>

              <label>
                <span>Пароль</span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autocomplete="current-password"
                  required
                >
              </label>

              <div class="form-options">
                <#if realm.rememberMe && !usernameHidden??>
                  <label class="remember">
                    <input
                      id="rememberMe"
                      name="rememberMe"
                      type="checkbox"
                      <#if login.rememberMe??>checked</#if>
                    >
                    <span>Запомнить меня</span>
                  </label>
                <#else>
                  <span></span>
                </#if>
                <#if realm.resetPasswordAllowed>
                  <a href="${url.loginResetCredentialsUrl}">Забыли пароль?</a>
                </#if>
              </div>

              <input type="hidden" name="credentialId" value="">
              <button id="kc-login" name="login" type="submit">
                Войти в систему <span>→</span>
              </button>
            </form>
          </div>

          <footer>▣ &nbsp; Ваши данные зашифрованы и защищены</footer>
        </section>
      </div>

      <footer class="page-footer">
        <span>© 2026 РОЛЬФ Идентити</span>
        <span>
          <a href="http://localhost:3000/?info=privacy">Конфиденциальность</a>
          &nbsp;&nbsp;
          <a href="http://localhost:3000/?info=security">Безопасность</a>
        </span>
      </footer>
    </section>
  </main>
</body>
</html>
