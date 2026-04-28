// ----------HERO-----------------------------------------------------------------------------------
var entryPositions = {
    "hero1": { x: 0, y: -300 },   // From Top
    "hero2": { x: 0, y: -300 },   // From Top
    "hero3": { x: 0, y: -300 },   // From Top
    "hero4": { x: 0, y: -300 },   // From Top
    "hero5": { x: 300, y: 0 },    // From Right
    "hero6": { x: -300, y: 0 },   // From Left
    "hero7": { x: -300, y: 0 },   // From Left
    "hero8": { x: 300, y: 0 },    // From Right
    "hero9": { x: -300, y: 0 },   // From Left
    "hero10": { x: 0, y: 300 },   // From Bottom
    "hero11": { x: -300, y: 0 },  // From Left
    "hero12": { x: 0, y: 300 },   // From Bottom
    "hero13": { x: 0, y: 300 },   // From Bottom
    "hero14": { x: 300, y: 0 }    // From Right
};

function animateImages() {
    var animationOrder = [
        "hero11", "hero3", "hero7", "hero8",  // Group 1 (First to come)
        "hero6", "hero4", "hero2", "hero13",  // Group 2
        "hero10", "hero13", "hero1", "hero5", // Group 3
        "hero9", "hero12", "hero14"           // Group 4 (Last to come)
    ];

    for (var i = 0; i < animationOrder.length; i++) {
        animateImage(animationOrder[i], i);
    }
}

function animateImage(className, index) {
    var img = document.querySelector("." + className);
    if (img) {
        var position = entryPositions[className] || { x: 0, y: 0 };

        // Set initial position (off-screen)
        gsap.set(img, { x: position.x, y: position.y, opacity: 0 });

        // Animate into position with staggered effect
        gsap.to(img, {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power2.out",
            delay: index * 0.1 // Custom stagger effect (0.1s between each image)
        });
    }
}

document.addEventListener("DOMContentLoaded", animateImages);



// ------SPECIALITY------------------------------------------------------------------------------
var pizza= document.querySelectorAll(".pizza img")
var pizzaArray= [...pizza]
var pizzaDesc= document.querySelectorAll(".pizzaDesc img")
var descArray= [...pizzaDesc]

for(let i=0; i<7; i++){
    pizza[i].addEventListener("mouseover",function(){
        showDesc(i)
    });
    pizza[i].addEventListener("mouseout",function(){
        hideDesc(i)
    });
}

function showDesc(i) {
    descArray[i].style.display="block";
}

function hideDesc(i) {
    descArray[i].style.display="none";
}

// --------GALLERY------------------------------------------------------------------------------------


// Auto Horizontal Scroll for Gallery
document.addEventListener("DOMContentLoaded", function() {
    const galImgs = document.querySelector(".gal_imgs");

    setInterval(() => {
        galImgs.scrollLeft += 3;
        if (galImgs.scrollLeft + galImgs.clientWidth >= galImgs.scrollWidth) {
            galImgs.scrollLeft = 0;
        }
    }, 15);
});

// --------RESERVATION POPUP------------------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", function() {
    const reserveBtn = document.getElementById("reserveBtn");
    if (reserveBtn) {
        reserveBtn.addEventListener("click", function(e) {
            e.preventDefault();
            
            // Validate basic fields
            const name = document.getElementById("full_name").value;
            const phone = document.getElementById("phone_no").value;
            const date = document.getElementById("date").value;
            const count = document.getElementById("count").value;
            
            if (!name || !phone || !date || !count) {
                alert("Please fill in all the reservation details before booking.");
                return;
            }
            
            // Generate random table number between 1 and 30
            const tableNumber = Math.floor(Math.random() * 30) + 1;
            
            // Show success modal matching order-placed design
            const modalHtml = `
              <div id="bookingPopupOverlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9998;"></div>
              <div id="bookingPopup" style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:#F9F9F9; padding:40px; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.2); text-align:center; z-index:9999; font-family:'Inter', sans-serif; width: 350px;">
                 <div style="background:#79A56E; color:white; width: 60px; height: 60px; border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size: 30px; margin: 0 auto 20px auto;">
                   <i class="fa-solid fa-check"></i>
                 </div>
                 <h2 style="color:#11273F; margin-bottom:10px;">Table Booked!</h2>
                 <p style="margin-bottom:25px; color:#555; line-height: 1.5;">Your reservation for Table <strong>#${tableNumber}</strong> has been confirmed. For any queries, please contact <strong>230 665 6758</strong>.</p>
                 <button onclick="document.getElementById('bookingPopupOverlay').remove(); document.getElementById('bookingPopup').remove(); document.getElementById('full_name').value=''; document.getElementById('phone_no').value=''; document.getElementById('date').value=''; document.getElementById('time').value=''; document.getElementById('count').value='';" style="background:#79A56E; color:white; padding:12px 30px; border:none; border-radius:8px; cursor:pointer; font-weight:600; font-size: 16px; width: 100%;">Done</button>
              </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        });
    }
});


