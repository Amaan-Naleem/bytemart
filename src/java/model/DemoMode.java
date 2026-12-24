package model;

import hibernate.Admin;
import hibernate.User;

/**
 * Public demo switch (DEMO_MODE=true on the hosted copy, off everywhere else).
 *
 * When it is on:
 *  - visitors can use the shared customer and staff accounts below
 *  - the staff account is read-only and sees other customers' names masked
 *  - new accounts are verified straight away, because the free host cannot send email
 */
public final class DemoMode {

    public static final String CUSTOMER_EMAIL = "demo@example.com";
    public static final String STAFF_EMAIL = "staff@example.com";
    public static final String PASSWORD = "Demo@1234";

    private DemoMode() {
    }

    public static boolean isOn() {
        return "true".equalsIgnoreCase(AppConfig.get("DEMO_MODE"));
    }

    /** Checked by email even when demo mode is off: this login is public, so it never gets more rights. */
    public static boolean isDemoCustomer(User user) {
        return user != null && CUSTOMER_EMAIL.equalsIgnoreCase(user.getEmail());
    }

    public static boolean isDemoStaff(Admin admin) {
        return admin != null && STAFF_EMAIL.equalsIgnoreCase(admin.getEmail());
    }

    /** "Nimal Perera" becomes "N***". */
    public static String maskName(String name) {
        return name == null || name.trim().isEmpty() ? "" : name.trim().charAt(0) + "***";
    }
}
