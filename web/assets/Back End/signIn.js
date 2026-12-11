/* Sign in — posts to the SignIn servlet. */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("signInForm");
    if (form) form.addEventListener("submit", signIn);
});

async function signIn(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email) { showToast("Enter your email address."); return; }
    if (!password) { showToast("Enter your password."); return; }

    veil(true, "Checking your details");
    try {
        const json = await postJson("SignIn", { email, password });

        if (!json.status) {
            veil(false);
            showToast(json.message || "Those details did not match.");
            return;
        }

        // The servlet answers "1" when the account still needs verifying.
        if (json.message === "1") {
            location.href = "verify-account.html";
            return;
        }
        location.href = "index.html";
    } catch (err) {
        veil(false);
        showToast("Could not reach the server. Try again shortly.");
    }
}

/* Kept because other pages still call these names. */
function SignIn(e) { return signIn(e || new Event("submit")); }
