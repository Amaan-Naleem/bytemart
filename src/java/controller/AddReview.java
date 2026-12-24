package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.Review;
import hibernate.User;
import java.io.IOException;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.DemoMode;
import org.hibernate.Session;
import org.hibernate.Transaction;

/** Records a rating and comment against a product. Requires a signed-in user. */
@WebServlet(name = "AddReview", urlPatterns = {"/AddReview"})
public class AddReview extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        String prId = request.getParameter("prId");
        String ratingStr = request.getParameter("rating");
        String comment = request.getParameter("comment");

        int rating = 0;
        try {
            rating = Integer.parseInt(ratingStr == null ? "" : ratingStr.trim());
        } catch (NumberFormatException ignored) {
            // handled by the validation below
        }

        if (user == null) {
            out.addProperty("message", "Sign in to leave a review.");
        } else if (DemoMode.isDemoCustomer(user)) {
            out.addProperty("message", "Create your own account to leave a review.");
        } else if (prId == null || !prId.matches("\\d+")) {
            out.addProperty("message", "That product could not be identified.");
        } else if (rating < 1 || rating > 5) {
            out.addProperty("message", "Choose a rating between 1 and 5.");
        } else if (comment != null && comment.length() > 1000) {
            out.addProperty("message", "Keep the review under 1000 characters.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                Product product = (Product) s.get(Product.class, Integer.valueOf(prId));
                if (product == null) {
                    tx.rollback();
                    out.addProperty("message", "That product is no longer listed.");
                } else {
                    Review review = new Review();
                    review.setProduct(product);
                    review.setUser(user);
                    review.setRating(rating);
                    review.setComment(comment == null ? "" : comment.trim());
                    review.setCreatedAt(new Date());
                    s.save(review);
                    tx.commit();

                    out.addProperty("status", true);
                    out.addProperty("message", "Thanks — your review is live.");
                }
            } catch (RuntimeException e) {
                if (tx.isActive()) {
                    tx.rollback();
                }
                out.addProperty("message", "Could not save your review.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
