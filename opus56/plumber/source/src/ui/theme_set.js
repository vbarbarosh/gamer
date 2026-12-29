// Puts a theme on the page and in the picture, and keeps it for next time.
function theme_set(app, theme)
{
    document.documentElement.dataset.theme = theme;
    app.game.is_dark = (theme === 'dark');
    try {
        localStorage.setItem('theme', theme);
    }
    catch (error) {
        console.log(`[theme_set] ${error.message}`);
    }
}

export default theme_set;
