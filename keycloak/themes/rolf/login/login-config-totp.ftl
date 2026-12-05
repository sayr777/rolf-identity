<#import "password-commons.ftl" as passwordCommons>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Подключение FreeOTP+ · РОЛЬФ Идентити</title>
  <link rel="stylesheet" href="${url.resourcesPath}/css/login.css">
</head>
<body>
  <main class="otp-page">
    <section class="auth-card otp-card" aria-labelledby="setup-title">
      <header class="otp-header">
        <span class="otp-brand">РОЛЬФ · ИДЕНТИТИ</span>
        <h1 id="setup-title">Подключение FreeOTP+</h1>
        <p>Один раз для этого устройства</p>
      </header>
      <div class="card-content otp-setup">
        <h2>1. Добавьте токен</h2>
        <#if mode?? && mode == "manual">
          <p>В FreeOTP+ выберите ручное добавление и введите ключ:</p>
          <code id="kc-totp-secret-key">${totp.totpSecretEncoded}</code>
          <p>${totp.policy.type?upper_case} · ${totp.policy.getAlgorithmKey()} · ${totp.policy.digits} цифр ·
            <#if totp.policy.type == "totp">${totp.policy.period} с<#else>счётчик ${totp.policy.initialCounter}</#if></p>
          <a id="mode-barcode" href="${totp.qrUrl}">Показать QR-код</a>
        <#else>
          <p>Откройте сканер в FreeOTP+ на телефоне и наведите камеру на этот код.</p>
          <img id="kc-totp-secret-qr-code" src="data:image/png;base64,${totp.totpSecretQrCode}" alt="QR-код для добавления токена в FreeOTP+">
          <a id="mode-manual" href="${totp.manualUrl}">Я на этом телефоне — ввести ключ вручную</a>
        </#if>
        <h2>2. Подтвердите подключение</h2>
        <p>Введите первый код из FreeOTP+. При следующих входах понадобится только новый код.</p>
        <#if message?has_content && !messagesPerField.existsError('totp', 'userLabel')>
          <div class="alert" role="alert">${kcSanitize(message.summary)?no_esc}</div>
        </#if>
        <form action="${url.loginAction}" id="kc-totp-settings-form" method="post">
          <input type="hidden" id="totpSecret" name="totpSecret" value="${totp.totpSecret}">
          <#if mode??><input type="hidden" name="mode" value="${mode}"></#if>
          <label><span>Одноразовый код</span>
            <input id="totp" name="totp" type="text" inputmode="numeric" autocomplete="one-time-code" required>
          </label>
          <#if messagesPerField.existsError('totp')>
            <div class="alert" role="alert">${kcSanitize(messagesPerField.get('totp'))?no_esc}</div>
          </#if>
          <label><span>Название устройства</span>
            <input id="userLabel" name="userLabel" type="text" placeholder="Например, мой телефон"
                   <#if totp.otpCredentials?size gte 1>required</#if>>
          </label>
          <#if messagesPerField.existsError('userLabel')>
            <div class="alert" role="alert">${kcSanitize(messagesPerField.get('userLabel'))?no_esc}</div>
          </#if>
          <@passwordCommons.logoutOtherSessions/>
          <button type="submit" id="saveTOTPBtn">Подключить устройство</button>
          <#if isAppInitiatedAction??>
            <button type="submit" id="cancelTOTPBtn" name="cancel-aia" value="true" formnovalidate>Отмена</button>
          </#if>
        </form>
      </div>
    </section>
  </main>
</body>
</html>
