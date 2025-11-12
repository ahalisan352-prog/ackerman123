// Configuration
const CONFIG = {
    PASSWORD: "hackerman123", // Change this password
    APPS: {
        TERMINAL: {
            name: "Terminal",
            commands: {
                help: "Available commands: help, clear, whoami, date, neofetch, hack",
                clear: function() { 
                    document.getElementById('terminal-output').innerHTML = ''; 
                    return '';
                },
                whoami: "user: root@hacker-os",
                date: () => new Date().toString(),
                neofetch: `
HACKER OS v2.0
-----------------
OS: Hacker OS Simulator
User: root@hacker-os
Shell: JavaScript Terminal
Theme: Matrix Green
                `,
                hack: "Initiating hack sequence... Just kidding! This is a simulator.",
                ls: "file1.txt  file2.md  secret/  documents/",
                pwd: "/home/root/hacker-os",
                echo: (args) => args.join(' ')
            }
        },
        BROWSER: {
            name: "Web Browser",
            homepage: "https://www.google.com"
        }
    }
};

// State management
let state = {
    currentUser: null,
    openApps: [],
    zIndex: 1000
};

// Login system
function login() {
    const passwordInput = document.getElementById('password-input');
    const errorElement = document.getElementById('login-error');
    
    if (passwordInput.value === CONFIG.PASSWORD) {
        state.currentUser = 'root';
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('os-screen').classList.remove('hidden');
        updateTime();
        setInterval(updateTime, 1000);
    } else {
        errorElement.textContent = "Access denied! Invalid password.";
        passwordInput.value = '';
    }
}

function logout() {
    state.currentUser = null;
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('os-screen').classList.add('hidden');
    state.openApps = [];
    document.getElementById('app-windows').innerHTML = '';
}

function updateTime() {
    document.getElementById('time').textContent = new Date().toLocaleTimeString();
}

// App management
function openApp(appType) {
    const appId = `${appType}-${Date.now()}`;
    
    if (appType === 'terminal') {
        createTerminal(appId);
    } else if (appType === 'browser') {
        createBrowser(appId);
    }
    
    state.openApps.push({ id: appId, type: appType });
    updateTaskbar();
    toggleStartMenu();
}

function createTerminal(appId) {
    const windowHtml = `
        <div class="app-window" id="${appId}" style="top: 100px; left: 100px; width: 600px; height: 400px; z-index: ${state.zIndex++}">
            <div class="window-header">
                <span class="window-title">Terminal - root@hacker-os</span>
                <div class="window-controls">
                    <button onclick="minimizeApp('${appId}')">_</button>
                    <button onclick="closeApp('${appId}')">×</button>
                </div>
            </div>
            <div class="window-body">
                <div class="terminal-output" id="${appId}-output">
                    <div>Welcome to Hacker OS Terminal v2.0</div>
                    <div>Type 'help' for available commands</div>
                </div>
                <div class="terminal-input-line">
                    <span class="prompt">root@hacker-os:~#</span>
                    <input type="text" class="terminal-input" id="${appId}-input" onkeypress="handleTerminalInput(event, '${appId}')">
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('app-windows').insertAdjacentHTML('beforeend', windowHtml);
    document.getElementById(`${appId}-input`).focus();
}

function createBrowser(appId) {
    const windowHtml = `
        <div class="app-window" id="${appId}" style="top: 150px; left: 200px; width: 800px; height: 500px; z-index: ${state.zIndex++}">
            <div class="window-header">
                <span class="window-title">Web Browser</span>
                <div class="window-controls">
                    <button onclick="minimizeApp('${appId}')">_</button>
                    <button onclick="closeApp('${appId}')">×</button>
                </div>
            </div>
            <div class="window-body">
                <div class="browser-url-bar">
                    <input type="text" id="${appId}-url" value="${CONFIG.BROWSER.homepage}" onkeypress="handleBrowserUrl(event, '${appId}')">
                    <button onclick="navigateBrowser('${appId}')">Go</button>
                </div>
                <iframe class="browser-content" id="${appId}-content" src="${CONFIG.BROWSER.homepage}"></iframe>
            </div>
        </div>
    `;
    
    document.getElementById('app-windows').insertAdjacentHTML('beforeend', windowHtml');
}

// Terminal functionality
function handleTerminalInput(event, appId) {
    if (event.key === 'Enter') {
        const inputElement = document.getElementById(`${appId}-input`);
        const outputElement = document.getElementById(`${appId}-output`);
        const command = inputElement.value.trim();
        
        // Add command to output
        outputElement.innerHTML += `<div><span class="prompt">root@hacker-os:~#</span> ${command}</div>`;
        
        // Process command
        let response = processCommand(command);
        outputElement.innerHTML += `<div>${response}</div>`;
        
        // Clear input and scroll to bottom
        inputElement.value = '';
        outputElement.scrollTop = outputElement.scrollHeight;
    }
}

function processCommand(command) {
    const [cmd, ...args] = command.split(' ');
    const commandHandler = CONFIG.APPS.TERMINAL.commands[cmd];
    
    if (!commandHandler) {
        return `Command not found: ${cmd}. Type 'help' for available commands.`;
    }
    
    if (typeof commandHandler === 'function') {
        return commandHandler(args);
    }
    
    return commandHandler;
}

// Browser functionality
function handleBrowserUrl(event, appId) {
    if (event.key === 'Enter') {
        navigateBrowser(appId);
    }
}

function navigateBrowser(appId) {
    const urlInput = document.getElementById(`${appId}-url`);
    const contentFrame = document.getElementById(`${appId}-content`);
    let url = urlInput.value;
    
    if (!url.startsWith('http')) {
        url = 'https://' + url;
    }
    
    contentFrame.src = url;
}

// Window management
function closeApp(appId) {
    document.getElementById(appId).remove();
    state.openApps = state.openApps.filter(app => app.id !== appId);
    updateTaskbar();
}

function minimizeApp(appId) {
    document.getElementById(appId).style.display = 'none';
}

function updateTaskbar() {
    const openAppsElement = document.getElementById('open-apps');
    openAppsElement.innerHTML = state.openApps.map(app => 
        `<div class="taskbar-app" onclick="focusApp('${app.id}')">${app.type}</div>`
    ).join('');
}

function focusApp(appId) {
    const appElement = document.getElementById(appId);
    appElement.style.zIndex = state.zIndex++;
    appElement.style.display = 'block';
}

function toggleStartMenu() {
    const startMenu = document.getElementById('start-menu');
    startMenu.classList.toggle('hidden');
}

// Make windows draggable (basic implementation)
document.addEventListener('mousedown', function(e) {
    if (e.target.classList.contains('window-header')) {
        const window = e.target.closest('.app-window');
        let offsetX = e.clientX - window.offsetLeft;
        let offsetY = e.clientY - window.offsetTop;
        
        function mouseMoveHandler(e) {
            window.style.left = (e.clientX - offsetX) + 'px';
            window.style.top = (e.clientY - offsetY) + 'px';
        }
        
        function mouseUpHandler() {
            document.removeEventListener('mousemove', mouseMoveHandler);
            document.removeEventListener('mouseup', mouseUpHandler);
        }
        
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    }
});

// Close start menu when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('#start-menu') && !e.target.closest('.start-menu')) {
        document.getElementById('start-menu').classList.add('hidden');
    }
});

// Handle Enter key on login
document.getElementById('password-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        login();
    }
});