package model;

/** Builds and sends the account verification email. */
public final class VerificationMail {

    private VerificationMail() {
    }

    public static void sendAsync(final String email, final String code) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Mail.sendMail(email, "Verify your Outfique account", buildHtml(code));
                } catch (RuntimeException e) {
                    System.err.println("Could not send verification email: " + e.getMessage());
                }
            }
        }).start();
    }

    static String buildHtml(String verificationCode) {
        return "<!DOCTYPE html>"
                + "<html><head><meta charset='UTF-8'></head><body>"
                + "<div style='background:#f4f1ee;padding:2rem;font-family:Georgia,serif;'>"
                + "<div style='max-width:560px;margin:0 auto;background:#fff;border-radius:2px;overflow:hidden;'>"
                + "<div style='background:#1a1a1a;padding:2.5rem 2rem 2rem;text-align:center;'>"
                + "<div style='letter-spacing:0.35em;font-size:11px;color:#9b8f82;font-family:Arial,sans-serif;margin-bottom:10px;'>EST. 2024</div>"
                + "<div style='font-family:Georgia,serif;font-size:36px;color:#fff;letter-spacing:0.18em;font-weight:400;margin-bottom:6px;'>OUTFIQUE</div>"
                + "<div style='width:40px;height:1px;background:#c5a882;margin:0 auto 8px;'></div>"
                + "<div style='letter-spacing:0.22em;font-size:9px;color:#9b8f82;font-family:Arial,sans-serif;'>CLOTHING STORE</div>"
                + "</div>"
                + "<div style='height:4px;background:linear-gradient(90deg,#c5a882 0%,#e8d5bf 50%,#c5a882 100%);'></div>"
                + "<div style='padding:3rem 2.5rem 2rem;text-align:center;'>"
                + "<div style='font-family:Georgia,serif;font-size:22px;color:#1a1a1a;letter-spacing:0.06em;margin-bottom:0.6rem;font-weight:400;'>Verify Your Account</div>"
                + "<div style='width:28px;height:1px;background:#c5a882;margin:0 auto 1.5rem;'></div>"
                + "<p style='font-family:Arial,sans-serif;font-size:14px;color:#6b6b6b;line-height:1.8;margin:0 0 2rem;'>"
                + "Welcome to Outfique. Please use the verification code below to confirm your email address and begin your journey with us."
                + "</p>"
                + "<div style='background:#faf8f5;border:1px solid #e8ddd3;border-radius:2px;padding:2rem 1.5rem;margin:0 0 1.5rem;'>"
                + "<div style='font-family:Arial,sans-serif;font-size:10px;letter-spacing:0.3em;color:#9b8f82;margin-bottom:1rem;'>YOUR CODE</div>"
                + "<div style='font-family:Courier New,monospace;font-size:42px;letter-spacing:0.25em;color:#1a1a1a;font-weight:700;margin-bottom:0.6rem;'>" + verificationCode + "</div>"
                + "<div style='font-family:Arial,sans-serif;font-size:11px;color:#9b8f82;letter-spacing:0.1em;'>Valid for 15 minutes</div>"
                + "</div>"
                + "</div>"
                + "<div style='padding:1.5rem 2.5rem;background:#faf8f5;border-top:1px solid #e8ddd3;text-align:center;'>"
                + "<p style='font-family:Arial,sans-serif;font-size:11px;color:#6b6b6b;letter-spacing:0.12em;'>New arrivals weekly &nbsp;|&nbsp; Members-only exclusives &nbsp;|&nbsp; Free delivery</p>"
                + "</div>"
                + "<div style='padding:1.5rem 2.5rem;text-align:center;background:#1a1a1a;'>"
                + "<div style='font-family:Georgia,serif;font-size:14px;color:#9b8f82;letter-spacing:0.12em;margin-bottom:0.8rem;font-style:italic;'>\"Style is a way to say who you are without speaking.\"</div>"
                + "<div style='width:24px;height:0.5px;background:#c5a882;margin:0 auto 1rem;'></div>"
                + "<div style='font-family:Arial,sans-serif;font-size:10px;color:#555;letter-spacing:0.15em;line-height:1.8;'>"
                + "If you didn't create this account, ignore this email.<br>"
                + "&copy; 2024 Outfique Clothing Store. All rights reserved."
                + "</div>"
                + "</div>"
                + "</div></div></body></html>";
    }
}