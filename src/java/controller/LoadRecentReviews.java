package controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Review;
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

/**
 * The newest customer reviews, for the home page. Only the reviewer's
 * display name is exposed — never their email.
 */
@WebServlet(name = "LoadRecentReviews", urlPatterns = {"/LoadRecentReviews"})
public class LoadRecentReviews extends HttpServlet {

    private static final int LIMIT = 6;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            @SuppressWarnings("unchecked")
            List<Review> reviews = s.createCriteria(Review.class)
                    .add(Restrictions.isNotNull("comment"))
                    .addOrder(Order.desc("id"))
                    .setMaxResults(LIMIT)
                    .list();

            JsonArray arr = new JsonArray();
            for (Review r : reviews) {
                if (r.getComment() == null || r.getComment().trim().isEmpty()) {
                    continue;
                }
                JsonObject row = new JsonObject();
                row.addProperty("rating", r.getRating());
                row.addProperty("comment", r.getComment());
                row.addProperty("userName", r.getUser() == null ? "Verified buyer" : r.getUser().getFullName());
                row.addProperty("productName", r.getProduct() == null ? "" : r.getProduct().getName());
                arr.add(row);
            }

            out.add("reviewList", arr);
            out.addProperty("status", true);
        } catch (RuntimeException e) {
            out.addProperty("message", "Could not load reviews.");
        } finally {
            s.close();
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
