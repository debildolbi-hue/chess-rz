// ------------------------------------------------------------
//  Мост для Android-обёртки Capacitor.
//  В обычном браузере ничего не делает.
// ------------------------------------------------------------
(function () {
    'use strict';

    const cap = window.Capacitor;
    if (!cap) return;
    const plugins = cap.Plugins || {};
    const App = plugins.App;
    const StatusBar = plugins.StatusBar;
    const SplashScreen = plugins.SplashScreen;

    function visible(sel) {
        const el = document.querySelector(sel);
        return !!(el && !el.hidden);
    }
    function click(sel) {
        const el = document.querySelector(sel);
        if (el && !el.disabled) { el.click(); return true; }
        return false;
    }

    function handleBack() {
        if (visible('#cutscene')) { click('#cutsceneSkip'); return; }
        if (visible('#inviteModal')) { click('#inviteDecline'); return; }
        if (visible('#playerModal')) { click('#playerClose'); return; }
        if (visible('#playerSearch')) { click('#playerSearchClose'); return; }
        if (visible('#reviewScreen')) { click('#rsClose'); return; }
        if (visible('#newsModal')) { click('#newsClose'); return; }
        if (visible('#mobileMore')) { click('#mobileMoreClose'); return; }
        if (visible('#settingsModal')) { click('#btnSettingsClose'); return; }
        if (visible('#accountModal')) { click('#accountClose'); return; }
        if (visible('#promo')) {
            document.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Escape', bubbles: true
            }));
            return;
        }
        if (document.body.classList.contains('on-home')) {
            if (App && App.exitApp) App.exitApp();
            return;
        }
        if (click('#btnHome')) return;
        if (window.history.length > 1) window.history.back();
        else if (App && App.exitApp) App.exitApp();
    }

    if (App && App.addListener) {
        App.addListener('backButton', handleBack);
    }

    if (StatusBar) {
        try {
            StatusBar.setStyle({ style: 'LIGHT' });
            StatusBar.setBackgroundColor({ color: '#23262a' });
            StatusBar.setOverlaysWebView({ overlay: false });
        } catch (e) { /* не критично */ }
    }

    if (SplashScreen) {
        const hide = () => {
            try { SplashScreen.hide(); } catch (e) { /* ignore */ }
        };
        if (document.readyState === 'complete') setTimeout(hide, 120);
        else window.addEventListener('load', () => setTimeout(hide, 120));
    }
})();
