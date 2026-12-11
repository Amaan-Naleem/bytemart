package controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import hibernate.Brand;
import hibernate.Category;
import hibernate.HibernateUtil;
import hibernate.Product;
import java.io.IOException;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.criterion.Projections;
import org.hibernate.criterion.Restrictions;

/**
 * Catalogue summary for the home page: how many products sit in each
 * category, which brands are stocked, and the catalogue total.
 */
@WebServlet(name = "LoadCatalogueStats", urlPatterns = {"/LoadCatalogueStats"})
public class LoadCatalogueStats extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            @SuppressWarnings("unchecked")
            List<Category> categories = s.createCriteria(Category.class).list();

            JsonArray counts = new JsonArray();
            for (Category c : categories) {
                Long n = (Long) s.createCriteria(Product.class)
                        .add(Restrictions.eq("category", c))
                        .setProjection(Projections.rowCount())
                        .uniqueResult();
                JsonObject row = new JsonObject();
                row.addProperty("name", c.getName());
                row.addProperty("count", n == null ? 0 : n.intValue());
                counts.add(row);
            }

            JsonArray brands = new JsonArray();
            @SuppressWarnings("unchecked")
            List<Brand> brandList = s.createCriteria(Brand.class).list();
            for (Brand b : brandList) {
                brands.add(b.getName());
            }

            Long total = (Long) s.createCriteria(Product.class)
                    .setProjection(Projections.rowCount())
                    .uniqueResult();

            out.add("categoryCounts", counts);
            out.add("brands", brands);
            out.addProperty("totalProducts", total == null ? 0 : total.intValue());
            out.addProperty("status", true);
        } catch (RuntimeException e) {
            out.addProperty("message", "Could not load catalogue statistics.");
        } finally {
            s.close();
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
