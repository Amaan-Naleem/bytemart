package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.User;
import hibernate.Wishlist;
import java.io.IOException;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/** Adds a product to the signed-in customer's wishlist, or removes it. */
@WebServlet(name = "ToggleWishlist", urlPatterns = {"/ToggleWishlist"})
public class ToggleWishlist extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        String prId = request.getParameter("prId");

        if (user == null) {
            out.addProperty("message", "Sign in to save products.");
        } else if (prId == null || !prId.matches("\\d+")) {
            out.addProperty("message", "That product could not be identified.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                Product product = (Product) s.get(Product.class, Integer.valueOf(prId));
                if (product == null) {
                    tx.rollback();
                    out.addProperty("message", "That product is no longer listed.");
                } else {
                    Wishlist existing = (Wishlist) s.createCriteria(Wishlist.class)
                            .add(Restrictions.eq("user", user))
                            .add(Restrictions.eq("product", product))
                            .uniqueResult();

                    if (existing != null) {
                        s.delete(existing);
                        tx.commit();
                        out.addProperty("inWishlist", false);
                        out.addProperty("message", "Removed from your wishlist.");
                    } else {
                        Wishlist w = new Wishlist();
                        w.setUser(user);
                        w.setProduct(product);
                        w.setCreatedAt(new Date());
                        s.save(w);
                        tx.commit();
                        out.addProperty("inWishlist", true);
                        out.addProperty("message", "Saved to your wishlist.");
                    }
                    out.addProperty("status", true);
                }
            } catch (RuntimeException e) {
                if (tx.isActive()) {
                    tx.rollback();
                }
                out.addProperty("message", "Could not update your wishlist.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
