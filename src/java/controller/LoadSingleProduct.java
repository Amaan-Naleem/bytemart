package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.Review;
import hibernate.Specification;
import java.io.IOException;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Restrictions;

/**
 * Everything the product page needs in one call: the product, its full
 * specification, its reviews with an average, and a few related products.
 */
@WebServlet(name = "LoadSingleProduct", urlPatterns = {"/LoadSingleProduct"})
public class LoadSingleProduct extends HttpServlet {

    private static final int RELATED_LIMIT = 4;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        String productId = request.getParameter("id");

        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            if (productId == null || !productId.matches("\\d+")) {
                out.addProperty("message", "No product was selected.");
            } else {
                Product product = (Product) s.get(Product.class, Integer.valueOf(productId));

                if (product == null) {
                    out.addProperty("message", "That product is no longer listed.");
                } else {
                    product.setUser(null);

                    // Related: same category first, falling back to anything published.
                    Criteria rel = s.createCriteria(Product.class);
                    rel.add(Restrictions.eq("status", product.getStatus()));
                    rel.add(Restrictions.ne("id", product.getId()));
                    if (product.getCategory() != null) {
                        rel.add(Restrictions.eq("category", product.getCategory()));
                    }
                    rel.addOrder(Order.desc("id"));
                    rel.setMaxResults(RELATED_LIMIT);
                    @SuppressWarnings("unchecked")
                    List<Product> related = rel.list();
                    for (Product p : related) {
                        p.setUser(null);
                    }

                    @SuppressWarnings("unchecked")
                    List<Specification> specs = s.createCriteria(Specification.class)
                            .add(Restrictions.eq("product", product))
                            .addOrder(Order.asc("sortOrder"))
                            .list();
                    for (Specification spec : specs) {
                        spec.setProduct(null);
                    }

                    @SuppressWarnings("unchecked")
                    List<Review> reviews = s.createCriteria(Review.class)
                            .add(Restrictions.eq("product", product))
                            .addOrder(Order.desc("id"))
                            .list();

                    double sum = 0;
                    for (Review r : reviews) {
                        sum += r.getRating();
                        r.setProduct(null);
                        if (r.getUser() != null) {
                            // Only the display name leaves the server.
                            r.getUser().setEmail(null);
                            r.getUser().setPassword(null);
                            r.getUser().setVerification(null);
                        }
                    }
                    double avg = reviews.isEmpty() ? 0 : sum / reviews.size();

                    out.add("product", gson.toJsonTree(product));
                    out.add("productList", gson.toJsonTree(related));
                    out.add("specList", gson.toJsonTree(specs));
                    out.add("reviewList", gson.toJsonTree(reviews));
                    out.addProperty("avgRating", avg);
                    out.addProperty("reviewCount", reviews.size());
                    out.addProperty("status", true);
                }
            }
        } catch (RuntimeException e) {
            out.addProperty("message", "Could not load this product.");
        } finally {
            s.close();
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
