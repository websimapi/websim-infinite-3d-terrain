export function createLogger() {
    const debugLogElement = document.getElementById('debug-log');
    
    function log(message) {
        if (typeof message === 'object') {
            message = JSON.stringify(message, null, 2);
        }
        debugLogElement.textContent += `> ${message}\n`;
        debugLogElement.scrollTop = debugLogElement.scrollHeight;
    }

    // Redirect console.log to our debug panel
    const originalConsoleLog = console.log;
    console.log = function(...args) {
        originalConsoleLog.apply(console, args);
        log(args.join(' '));
    };

    return { log };
}

