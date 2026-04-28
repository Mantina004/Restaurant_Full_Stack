document.addEventListener("DOMContentLoaded", () => {
    const userStr = localStorage.getItem('user');
    const signinBtn = document.getElementById('nav-signin-btn');
    const userMenu = document.getElementById('nav-user-menu');
    const userAvatar = document.getElementById('nav-user-avatar');
    const userDropdown = document.getElementById('nav-user-dropdown');
    const logoutBtn = document.getElementById('nav-logout-btn');

    if (userStr) {
        const user = JSON.parse(userStr);
        if (signinBtn) signinBtn.style.display = 'none';
        if (userMenu) {
            userMenu.style.display = 'block';
            if (userAvatar) {
                userAvatar.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';
            }
        }
    } else {
        if (signinBtn) signinBtn.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }

    if (userAvatar && userDropdown) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            if (userDropdown.style.display === 'none') {
                userDropdown.style.display = 'block';
            } else {
                userDropdown.style.display = 'none';
            }
        });
    }

    document.addEventListener('click', () => {
        if (userDropdown) {
            userDropdown.style.display = 'none';
        }
    });

    if (userDropdown) {
        userDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }
});
