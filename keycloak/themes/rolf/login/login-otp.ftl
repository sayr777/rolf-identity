<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sign In · РОЛЬФ Идентити</title>
  <link rel="stylesheet" href="${url.resourcesPath}/css/login.css">
</head>
<body>
  <main class="otp-page">
    <section class="auth-card otp-card" aria-labelledby="otp-title">
      <header class="otp-header">
        <span class="otp-brand">РОЛЬФ · ИДЕНТИТИ</span>
        <h1 id="otp-title" lang="en">Sign In</h1>
        <p>Шаг 2 из 2 · Подтверждение входа</p>
      </header>
      <div class="card-content">
        <#if auth.showUsername()>
          <div class="otp-account">
            <span lang="en">Username or email</span>
            <strong>${auth.attemptedUsername}</strong>
          </div>
        </#if>
        <form id="kc-otp-login-form" method="post" action="${url.loginAction}">
          <#if otpLogin.userOtpCredentials?size gt 1>
            <label>
              <span>Аутентификатор</span>
              <select name="selectedCredentialId">
                <#list otpLogin.userOtpCredentials as credential>
                  <option value="${credential.id}" <#if credential.id == (otpLogin.selectedCredentialId!'')>selected</#if>>${credential.userLabel}</option>
                </#list>
              </select>
            </label>
          <#else>
            <input type="hidden" name="selectedCredentialId" value="${otpLogin.selectedCredentialId!''}">
          </#if>
          <label for="otp"><span lang="en">One-time code</span>
            <input id="otp" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code"
                   aria-describedby="otp-hint<#if messagesPerField.existsError('totp')> otp-error</#if>"
                   aria-invalid="${messagesPerField.existsError('totp')?c}" required autofocus>
          </label>
          <p id="otp-hint">Введите текущий код из FreeOTP+.</p>
          <#if messagesPerField.existsError('totp')>
            <div class="alert" id="otp-error" role="alert">${kcSanitize(messagesPerField.get('totp'))?no_esc}</div>
          <#elseif message?has_content>
            <div class="alert" role="alert">${kcSanitize(message.summary)?no_esc}</div>
          </#if>
          <button id="kc-login" name="login" type="submit">Подтвердить вход <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </section>
  </main>
</body>
</html>
