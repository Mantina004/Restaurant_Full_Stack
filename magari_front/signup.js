document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signup-form');

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const address = document.getElementById('address').value.trim();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const payload = {
      name: name,
      phone: phone,
      password: password,
      address: address
    };

    fetch('http://127.0.0.1:8000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
      } else if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        
        const modalHtml = `
          <div id="authPopupOverlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9998;"></div>
          <div id="authPopup" style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:#F9F9F9; padding:40px; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.2); text-align:center; z-index:9999; font-family:'Inter', sans-serif; width: 350px;">
             <div style="background:#79A56E; color:white; width: 60px; height: 60px; border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size: 30px; margin: 0 auto 20px auto;">
               <i class="fa-solid fa-check"></i>
             </div>
             <h2 style="color:#11273F; margin-bottom:10px;">Account Created!</h2>
             <p style="margin-bottom:25px; color:#555; line-height: 1.5;">${data.message}</p>
             <button id="authDoneBtn" style="background:#79A56E; color:white; padding:12px 30px; border:none; border-radius:8px; cursor:pointer; font-weight:600; font-size: 16px; width: 100%;">Continue</button>
          </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        document.getElementById('authDoneBtn').addEventListener('click', () => {
            window.location.href = 'index.html';
        });
      }
    })
    .catch(error => {
      console.error(error);
      alert('An error occurred during signup.');
    });
  });
});
