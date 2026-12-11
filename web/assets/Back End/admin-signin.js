/* Staff sign in — posts to the AdminSignin servlet. */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("adminForm");
    if (form) form.addEventListener("submit", adminSignIn);
});

async function adminSignIn(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) { showToast("Enter your work email and password."); return; }

    veil(true, "Signing you in");
    try {
        const json = await postJson("AdminSignin", { email, password });
        if (json.status) {
            location.href = "admin.html";
        } else {
            veil(false);
            showToast(json.message || "Those details did not match.");
        }
    } catch (err) {
        veil(false);
        showToast("Could not reach the server. Try again shortly.");
    }
}
