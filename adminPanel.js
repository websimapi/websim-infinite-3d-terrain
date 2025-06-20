import { createLogger } from './logger.js';
import { setupShaderControls } from './shaderControls.js';

// removed createLogger() function
// removed setupShaderControls() function

export function setupAdminPanelToggle(logger) {
    const adminPanel = document.getElementById('admin-panel');
    
    window.addEventListener('keydown', (event) => {
        if (event.key === '`' || event.key === '~') {
            event.preventDefault();
            const isHidden = adminPanel.style.display === 'none';
            adminPanel.style.display = isHidden ? 'block' : 'none';
            logger.log(`Admin panel ${isHidden ? 'opened' : 'closed'}.`);
        }
    });
}

// Re-export functions for backward compatibility
export { createLogger, setupShaderControls };

