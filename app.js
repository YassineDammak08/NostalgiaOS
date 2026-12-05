(async () => {
    const loginForm = document.getElementById('login-form');
    const loginUser = document.getElementById('login-username');
    const loginTheme = document.getElementById('login-theme');
    const loginShutdown = document.getElementById('login-shutdown');
    const powerOnBtn = document.getElementById('poweron-btn');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            window.RetroKernel.login(loginUser.value, loginTheme.value);
        });
    }

    if (loginShutdown) {
        loginShutdown.addEventListener('click', () => {
            window.RetroKernel.shutdown('shutdown');
        });
    }

    if (powerOnBtn) {
        powerOnBtn.addEventListener('click', () => {
            window.RetroKernel.startBootSequence(false);
        });
    }

    await window.RetroWM.init();
    window.RetroKernel.startBootSequence(Boolean(window.RetroOS.getState().skipBoot));
})();
