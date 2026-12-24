package model;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Settings that must never be committed (passwords, email login).
 * Looked up in this order:
 *   1. environment variable   (Render, Docker)
 *   2. -D JVM option          (GlassFish)
 *   3. src/java/local.properties, which is git-ignored (your own computer)
 */
public final class AppConfig {

    private static final Properties LOCAL = new Properties();

    static {
        try (InputStream in = AppConfig.class.getResourceAsStream("/local.properties")) {
            if (in != null) {
                LOCAL.load(in);
            }
        } catch (IOException e) {
            System.err.println("[Config] local.properties could not be read: " + e.getMessage());
        }
    }

    private AppConfig() {
    }

    /** The value, or null when it is not set. */
    public static String get(String name) {
        String v = System.getenv(name);
        if (v == null || v.trim().isEmpty()) {
            v = System.getProperty(name);
        }
        if (v == null || v.trim().isEmpty()) {
            v = LOCAL.getProperty(name);
        }
        return v == null || v.trim().isEmpty() ? null : v.trim();
    }
}
