package model;

import java.io.File;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import javax.servlet.ServletContext;

/**
 * Resolves where product images live on disk.
 *
 * NetBeans serves the app from build/web, but uploads and hand-copied folders
 * end up in the source folder web/product-images. Until the next Clean and
 * Build those files are invisible to the server, which is why images showed
 * the placeholder. Every lookup here checks both folders, and every save
 * writes to both, so images appear immediately without a rebuild.
 */
public final class ProductImages {

    public static final String FOLDER = "product-images";

    private ProductImages() {
    }

    /** Deployed folder first, then the project's source web folder (if found). */
    public static List<File> roots(ServletContext ctx) {
        Set<File> roots = new LinkedHashSet<>();

        String deployed = ctx.getRealPath("/" + FOLDER);
        if (deployed != null) {
            roots.add(new File(deployed).getAbsoluteFile());
        }

        String appPath = ctx.getRealPath("/");
        if (appPath != null) {
            File app = new File(appPath).getAbsoluteFile();
            // .../<project>/build/web  ->  .../<project>/web
            File parent = app.getParentFile();
            if (app.getName().equals("web") && parent != null && parent.getName().equals("build")
                    && parent.getParentFile() != null) {
                roots.add(new File(new File(parent.getParentFile(), "web"), FOLDER));
            }
        }
        return new ArrayList<>(roots);
    }

    /**
     * Finds an existing image in the product's folder. Tries the exact names
     * first, then any image whose name contains the keyword (any case, any
     * extension), and for the front view falls back to the first image found,
     * so every product folder that has a photo gets one on its card.
     */
    public static File find(ServletContext ctx, int productId, String... names) {
        return find(ctx, productId, null, false, names);
    }

    public static File find(ServletContext ctx, int productId, String keyword,
            boolean anyAsLastResort, String... names) {
        List<File> dirs = new ArrayList<>();
        for (File root : roots(ctx)) {
            File dir = new File(root, String.valueOf(productId));
            if (dir.isDirectory()) {
                dirs.add(dir);
            }
        }
        // 1. Exact names.
        for (File dir : dirs) {
            for (String name : names) {
                File f = new File(dir, name);
                if (f.isFile() && f.length() > 0) {
                    return f;
                }
            }
        }
        // 2. Same names in a different case or extension, or containing the keyword.
        for (File dir : dirs) {
            File[] files = imagesIn(dir);
            for (String name : names) {
                String base = stripExt(name).toLowerCase();
                for (File f : files) {
                    if (stripExt(f.getName()).toLowerCase().equals(base)) {
                        return f;
                    }
                }
            }
            if (keyword != null) {
                for (File f : files) {
                    if (f.getName().toLowerCase().contains(keyword)) {
                        return f;
                    }
                }
            }
        }
        // 3. Any image in the folder.
        if (anyAsLastResort) {
            for (File dir : dirs) {
                File[] files = imagesIn(dir);
                if (files.length > 0) {
                    return files[0];
                }
            }
        }
        return null;
    }

    private static File[] imagesIn(File dir) {
        File[] files = dir.listFiles((d, n) -> n.toLowerCase().matches(".*\\.(png|jpe?g|webp|gif|avif)$"));
        if (files == null) {
            return new File[0];
        }
        java.util.Arrays.sort(files);
        List<File> ok = new ArrayList<>();
        for (File f : files) {
            if (f.isFile() && f.length() > 0) {
                ok.add(f);
            }
        }
        return ok.toArray(new File[0]);
    }

    private static String stripExt(String name) {
        int dot = name.lastIndexOf('.');
        return dot > 0 ? name.substring(0, dot) : name;
    }

    /** Folders a new upload should be written to (created if missing). */
    public static List<File> targetDirs(ServletContext ctx, int productId) {
        List<File> dirs = new ArrayList<>();
        for (File root : roots(ctx)) {
            File parent = root.getParentFile();
            if (parent != null && parent.isDirectory()) {
                File dir = new File(root, String.valueOf(productId));
                dir.mkdirs();
                if (dir.isDirectory()) {
                    dirs.add(dir);
                }
            }
        }
        return dirs;
    }

    /** Content type from the file's magic bytes; extensions here are not reliable. */
    public static String sniffType(byte[] h, int n) {
        if (n >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (n >= 8 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G') {
            return "image/png";
        }
        if (n >= 6 && h[0] == 'G' && h[1] == 'I' && h[2] == 'F') {
            return "image/gif";
        }
        if (n >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P') {
            return "image/webp";
        }
        if (n >= 12 && h[4] == 'f' && h[5] == 't' && h[6] == 'y' && h[7] == 'p'
                && h[8] == 'a' && h[9] == 'v' && h[10] == 'i' && h[11] == 'f') {
            return "image/avif";
        }
        return "application/octet-stream";
    }
}