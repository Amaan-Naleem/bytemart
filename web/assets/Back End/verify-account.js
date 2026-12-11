/* Account verification — six single-character boxes that behave like one field. */

document.addEventListener("DOMContentLoaded", () => {
    const row = document.getElementById("codeRow");
    if (!row) return;

    const boxes = Array.from(row.querySelectorAll("input"));

    boxes.forEach((box, i) => {
        box.addEventListener("input", () => {
            box.value = box.value.replace(/\D/g, "").slice(0, 1);
            if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
        });
        box.addEventListener("keydown", (e) => {
            if (e.key === "Backspace" && !box.value && i > 0) boxes[i - 1].focus();
        });
    });

    // Pasting the whole code into any box fills the row.
    row.addEventListener("paste", (e) => {
        const digits = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
        if (!digits) return;
        e.preventDefault();
        digits.split("").forEach((d, i) => { if (boxes[i]) boxes[i].value = d; });
        boxes[Math.min(digits.length, boxes.length - 1)].focus();
    });

    document.getElementById("verifyForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullCode = boxes.map((b) => b.value).join("");

        if (fullCode.length !== 6) { showToast("Enter all six digits."); return; }

        veil(true, "Verifying");
        try {
            const json = await postJson("verifyAccount", { fullCode });
            veil(false);
            showToast(json.message || "");
            if (json.status) {
                setTimeout(() => { location.href = "index.html"; }, 900);
            }
        } catch (err) {
            veil(false);
            showToast("Could not reach the server. Try again shortly.");
        }
    });
});
