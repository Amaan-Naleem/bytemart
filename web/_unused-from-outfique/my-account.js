async function getUserData() {
    const response = await fetch("MyAccount");
    if (response.ok) {
        const json = await response.json();
        console.log(json);
        document.getElementById("date").innerHTML = `${json.since}`;
        document.getElementById("profileName").innerHTML = `${json.fullname}`;
        document.getElementById("userName").innerHTML = `${json.fullname}`;
        document.getElementById("fullName").value = json.fullname;
        document.getElementById("currentPassword").value = json.password;
        document.getElementById("fullName").value = json.fullname;
        document.getElementById("fullName").value = json.fullname;

    } else {
    }
}



//async function UpdateProfile(){
//      document.getElementById("ofqVeil").classList.remove("hidden");
//
//    const fullName = document.getElementById("fullName").value;
//    const crntPassword  = document.getElementById("currentPassword").value;
//    const  newPassword = document.getElementById("newpassword").value;
//    const confirmPassword = document.getElementById("confirmPassword").value;
//    
//    
//    const userDataObject = {
//        fullName:fullName,
//        crntPassword:crntPassword,
//        newPassword:newPassword,
//        confirmPassword:confirmPassword
//    };
//    
//    const userDataJSON = JSON.stringify(userDataObject);
//    
//    
//    const response   = await fetch("MyAccount" , {
//        method:"PUT",
//        body:userDataJSON,
//        headers:{
//            "Content-Type":"application/json"
//        }
//    });
//     document.getElementById("ofqVeil").classList.add("hidden");
//    if (response.ok) {
//        const json = await response.json();
//        if (json.status) {
//            getUserData();
//        } else {
//            showNotify(json.message);
//        }
//    } else {
//    }
//}


async function saveChanges() {
    document.getElementById("ofqVeil").classList.remove("is-gone");
    const fullName = document.getElementById("fullName").value;
    const crntPassword = document.getElementById("currentPassword").value;
    const  newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;


    const userDataObject = {
        fullName: fullName,
        crntPassword: crntPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword
    };

    const userDataJSON = JSON.stringify(userDataObject);


    const response = await fetch("MyAccount", {
        method: "PUT",
        body: userDataJSON,
        headers: {
            "Content-Type": "application/json"
        }
    });
    document.getElementById("ofqVeil").classList.add("is-gone");
    if (response.ok) {
        const json = await response.json();
        if (json.status) {
            getUserData();
        } else {
            showNotify(json.message);
        }
    } else {
    }
}















function showNotify(message, type = "error") {
    let bar = document.getElementById("notifyBar");

    // create if not exists
    if (!bar) {
        bar = document.createElement("div");
        bar.id = "notifyBar";
        bar.className = "notify-bar";

        bar.innerHTML = `
      <div class="notify-inner">
        <div class="icon">⚠</div>
        <div>
          <div class="brand">OUTFIQUE</div>
          <div id="notifyMsg" class="notify-text"></div>
        </div>
        <div class="progress"></div>
      </div>
    `;

        document.body.appendChild(bar);
    }

    const msg = bar.querySelector("#notifyMsg");
    const icon = bar.querySelector(".icon");
    const progress = bar.querySelector(".progress");

    msg.innerText = message;

    bar.className = "notify-bar " + type + " show";

    if (type === "error")
        icon.innerText = "❌";
    if (type === "success")
        icon.innerText = "✔";
    if (type === "warning")
        icon.innerText = "⚠";

    // restart progress
    progress.style.animation = "none";
    progress.offsetHeight;
    progress.style.animation = "load 3s linear forwards";

    setTimeout(() => {
        bar.classList.add("hide");
    }, 2600);

    setTimeout(() => {
        bar.className = "notify-bar";
    }, 3200);
}














//ofq profile sync loader

function openOfqVeil() {
    const veil = document.getElementById("ofqVeil");
    if (!veil)
        return;

    const pane = document.getElementById("ofqPane");
    if (pane)
        pane.classList.remove("is-done");

    veil.classList.remove("is-gone");
    veil.style.animation = "ofqVeilIn 0.3s ease forwards";

    startOfqCaptions();
}

function closeOfqVeil( { success = false } = {}) {
    const veil = document.getElementById("ofqVeil");
    if (!veil)
        return;

    stopOfqCaptions();

    const finalize = () => {
        veil.style.animation = "ofqVeilOut 0.45s cubic-bezier(0.4, 0, 0.2, 1) forwards";
        setTimeout(() => veil.classList.add("is-gone"), 460);
    };

    if (success) {
        const pane = document.getElementById("ofqPane");
        const caption = document.querySelector(".ofq-caption");
        if (pane)
            pane.classList.add("is-done");
        if (caption)
            caption.textContent = "Profile updated";
        setTimeout(finalize, 850); // hold success state so user sees the tick
    } else {
        finalize();
}
}

/* ── Caption cycling ──────────────────────────────────────────────── */
const OFQ_CAPTION_LINES = [
    "Saving your changes",
    "Updating profile",
    "Syncing with server",
    "Almost done",
];
let ofqCaptionTimer = null;
let ofqCaptionIdx = 0;

function startOfqCaptions() {
    const caption = document.querySelector(".ofq-caption");
    if (!caption)
        return;

    ofqCaptionIdx = 0;
    caption.textContent = OFQ_CAPTION_LINES[0];

    ofqCaptionTimer = setInterval(() => {
        ofqCaptionIdx = (ofqCaptionIdx + 1) % OFQ_CAPTION_LINES.length;
        caption.style.opacity = "0";
        caption.style.transform = "translateY(4px)";
        caption.style.transition = "opacity 0.25s, transform 0.25s";

        setTimeout(() => {
            caption.textContent = OFQ_CAPTION_LINES[ofqCaptionIdx];
            caption.style.opacity = "1";
            caption.style.transform = "translateY(0)";
        }, 260);
    }, 1600);
}

function stopOfqCaptions() {
    clearInterval(ofqCaptionTimer);
    ofqCaptionTimer = null;
}

/* ── Flash (toast) helpers ────────────────────────────────────────── */
function flashOfqAlert(message) {
    document.querySelectorAll(".ofq-flash").forEach((t) => t.remove());

    const toast = document.createElement("div");
    toast.className = "ofq-flash ofq-flash--alert";
    toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <span>${message}</span>
  `;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => toast.classList.add("is-live"));
    });

    setTimeout(() => {
        toast.classList.remove("is-live");
        setTimeout(() => toast.remove(), 350);
    }, 4000);
}

function flashOfqCheer(message) {
    document.querySelectorAll(".ofq-flash").forEach((t) => t.remove());

    const toast = document.createElement("div");
    toast.className = "ofq-flash ofq-flash--cheer";
    toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
    <span>${message}</span>
  `;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => toast.classList.add("is-live"));
    });

    setTimeout(() => {
        toast.classList.remove("is-live");
        setTimeout(() => toast.remove(), 350);
    }, 3500);
}

/* ── saveOfqProfile — call this from your profile form ─────────── */
async function saveOfqProfile() {
    // Adjust the field IDs to match your actual profile form inputs
    const nameEl = document.getElementById("name");
    const emailEl = document.getElementById("email");
    const phoneEl = document.getElementById("phone");
    const addressEl = document.getElementById("address");

    const payload = {
        name: nameEl ? nameEl.value.trim() : "",
        email: emailEl ? emailEl.value.trim() : "",
        phone: phoneEl ? phoneEl.value.trim() : "",
        address: addressEl ? addressEl.value.trim() : "",
        // add more fields here as your profile form grows
    };

    // Basic required-field check (customize which fields are mandatory)
    if (!payload.name || !payload.email) {
        flashOfqAlert("Please fill in your name and email.");
        return;
    }

    openOfqVeil();

    try {
        const response = await fetch("UpdateProfile", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload),
        });

        if (response.ok) {
            const json = await response.json();

            if (json.status) {
                closeOfqVeil({success: true});
                setTimeout(() => flashOfqCheer("Profile updated successfully"), 900);
            } else {
                closeOfqVeil();
                flashOfqAlert(json.message || "Couldn't update profile. Please try again.");
            }
        } else {
            closeOfqVeil();
            flashOfqAlert("Update failed. Please try again later.");
        }
    } catch (err) {
        closeOfqVeil();
        flashOfqAlert("Network error. Please check your connection.");
        console.error("[saveOfqProfile]", err);
    }
}

/* ── Enter key binding on last form field (optional) ──────────────── */
document.addEventListener("DOMContentLoaded", () => {
    const lastField = document.getElementById("address") || document.getElementById("phone");
    if (lastField)
        lastField.addEventListener("keydown", (e) => e.key === "Enter" && saveOfqProfile());
});

//ofq profile sync loader

