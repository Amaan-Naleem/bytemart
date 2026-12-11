package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.User;
import hibernate.Wishlist;
import java.io.IOException;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Restrictions;

/** The signed-in customer's saved products, newest first. */
@WebServlet(name = "LoadWishlist", urlPatterns = {"/LoadWishlist"})
public class LoadWishlist extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            out.addProperty("message", "Sign in to see your wishlist.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            try {
                @SuppressWarnings("unchecked")
                List<Wishlist> items = s.createCriteria(Wishlist.class)
                        .add(Restrictions.eq("user", user))
                        .addOrder(Order.desc("id"))
                        .list();

                for (Wishlist w : items) {
                    w.setUser(null);
                    if (w.getProduct() != null) {
                        w.getProduct().setUser(null);
                    }
                }

                out.add("wishlist", gson.toJsonTree(items));
                out.addProperty("status", true);
            } catch (RuntimeException e) {
                out.addProperty("message", "Could not load your wishlist.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
