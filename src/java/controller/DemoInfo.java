package controller;

import com.google.gson.JsonObject;
import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.DemoMode;

/** Tells the sign-in pages whether to offer the shared demo accounts. */
@WebServlet(name = "DemoInfo", urlPatterns = {"/DemoInfo"})
public class DemoInfo extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        JsonObject out = new JsonObject();
        out.addProperty("demo", DemoMode.isOn());
        if (DemoMode.isOn()) {
            out.addProperty("customerEmail", DemoMode.CUSTOMER_EMAIL);
            out.addProperty("staffEmail", DemoMode.STAFF_EMAIL);
            out.addProperty("password", DemoMode.PASSWORD);
        }
        response.setContentType("application/json");
        response.getWriter().write(out.toString());
    }
}
