async function SignOut() {
    const response = await fetch(
            "SignOut");

    
        if (response.ok) {
            const json = await response.json();
            if (json.status) {
                window.location = "signIn.html";
            } else {
                window.location.reload();
            }
        } else {
            console.log("Log Out Failed!");
        }
    


}
