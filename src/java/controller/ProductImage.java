package controller;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.ProductImages;

/** Serves a product photo: /ProductImage?id=37&view=front|back|side. 404 when there is none. */
@WebServlet(name = "ProductImage", urlPatterns = {"/ProductImage"})
public class ProductImage extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        String id = request.getParameter("id");
        String view = request.getParameter("view");
        if (id == null || !id.matches("\\d{1,9}")) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        int productId = Integer.parseInt(id);
        File file;
        if ("back".equals(view)) {
            file = ProductImages.find(getServletContext(), productId, "back", false, "Back View.png");
        } else if ("side".equals(view)) {
            file = ProductImages.find(getServletContext(), productId, "side", false, "Side View.png", "Folded View.png");
        } else {
            file = ProductImages.find(getServletContext(), productId, "front", true, "Front View.png");
        }
        if (file == null) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        byte[] bytes = Files.readAllBytes(file.toPath());
        String type = ProductImages.sniffType(bytes, bytes.length);
        if (!type.startsWith("image/")) {           // an upload that is not really an image
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        response.setContentType(type);
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Cache-Control", "public, max-age=3600");
        response.setContentLength(bytes.length);
        response.getOutputStream().write(bytes);
    }
}
