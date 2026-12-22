(function () {
    'use strict';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.title = 'Toggle light / dark theme';
    document.body.appendChild(button);

    function setTheme(light) {
        document.body.classList.toggle('light', light);
        button.textContent = light ? '☾' : '☀';
        localStorage.setItem('leadPredictor.theme', light ? 'light' : 'dark');
    }

    button.addEventListener('click', function () {
        setTheme(!document.body.classList.contains('light'));
    });

    setTheme(localStorage.getItem('leadPredictor.theme') === 'light');
})();
