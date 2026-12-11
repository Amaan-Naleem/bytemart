package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.Status;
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
import org.hibernate.criterion.Projections;
import org.hibernate.criterion.Restrictions;
import org.hibernate.sql.JoinType;

/**
 * Catalogue search for the shop page.
 *
 * GET /SearchProducts with any of:
 *   q, category, brand, model, color, condition, size,
 *   minPrice, maxPrice, sort (newest|price-asc|price-desc|az), page, pageSize
 *
 * Only products with status id 2 (Published) are ever returned.
 */
@WebServlet(name = "SearchProducts", urlPatterns = {"/SearchProducts"})
public class SearchProducts extends HttpServlet {

    private static final int PUBLISHED_STATUS_ID = 2;
    private static final int DEFAULT_PAGE_SIZE = 12;
    private static final int MAX_PAGE_SIZE = 48;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            Status published = (Status) s.get(Status.class, PUBLISHED_STATUS_ID);

            Criteria c = s.createCriteria(Product.class, "p");
            c.createAlias("p.category", "cat", JoinType.LEFT_OUTER_JOIN);
            c.createAlias("p.brand", "br", JoinType.LEFT_OUTER_JOIN);
            c.createAlias("p.model", "mo", JoinType.LEFT_OUTER_JOIN);
            c.createAlias("p.color", "co", JoinType.LEFT_OUTER_JOIN);
            c.createAlias("p.condition", "cond", JoinType.LEFT_OUTER_JOIN);
            c.createAlias("p.size", "sz", JoinType.LEFT_OUTER_JOIN);

            if (published != null) {
                c.add(Restrictions.eq("p.status", published));
            }

            String q = trimmed(request.getParameter("q"));
            if (q != null) {
                c.add(Restrictions.disjunction()
                        .add(Restrictions.ilike("p.name", q, org.hibernate.criterion.MatchMode.ANYWHERE))
                        .add(Restrictions.ilike("p.description", q, org.hibernate.criterion.MatchMode.ANYWHERE))
                        .add(Restrictions.ilike("br.name", q, org.hibernate.criterion.MatchMode.ANYWHERE))
                        .add(Restrictions.ilike("mo.name", q, org.hibernate.criterion.MatchMode.ANYWHERE)));
            }

            eq(c, "cat.name", request.getParameter("category"));
            eq(c, "br.name", request.getParameter("brand"));
            eq(c, "mo.name", request.getParameter("model"));
            eq(c, "co.name", request.getParameter("color"));
            eq(c, "cond.name", request.getParameter("condition"));
            eq(c, "sz.name", request.getParameter("size"));

            Double min = asDouble(request.getParameter("minPrice"));
            Double max = asDouble(request.getParameter("maxPrice"));
            if (min != null) c.add(Restrictions.ge("p.price", min));
            if (max != null) c.add(Restrictions.le("p.price", max));

            // Total before paging, so the page count is right.
            c.setProjection(Projections.rowCount());
            Long totalL = (Long) c.uniqueResult();
            int total = totalL == null ? 0 : totalL.intValue();
            c.setProjection(null);
            c.setResultTransformer(Criteria.DISTINCT_ROOT_ENTITY);

            String sort = request.getParameter("sort");
            if ("price-asc".equals(sort))       c.addOrder(Order.asc("p.price"));
            else if ("price-desc".equals(sort)) c.addOrder(Order.desc("p.price"));
            else if ("az".equals(sort))         c.addOrder(Order.asc("p.name"));
            else                                c.addOrder(Order.desc("p.id"));

            int pageSize = clamp(asInt(request.getParameter("pageSize"), DEFAULT_PAGE_SIZE), 1, MAX_PAGE_SIZE);
            int page = Math.max(1, asInt(request.getParameter("page"), 1));
            c.setFirstResult((page - 1) * pageSize);
            c.setMaxResults(pageSize);

            @SuppressWarnings("unchecked")
            List<Product> productList = c.list();
            for (Product p : productList) {
                p.setUser(null);
            }

            out.add("productList", gson.toJsonTree(productList));
            out.addProperty("total", total);
            out.addProperty("page", page);
            out.addProperty("pageSize", pageSize);
            out.addProperty("pageCount", (int) Math.ceil(total / (double) pageSize));
            out.addProperty("status", true);
        } catch (RuntimeException e) {
            out.addProperty("message", "Could not run that search.");
        } finally {
            s.close();
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }

    /** The shop page used to POST a JSON body; keep that working. */
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        doGet(request, response);
    }

    private static void eq(Criteria c, String path, String value) {
        String v = trimmed(value);
        if (v != null) {
            c.add(Restrictions.eq(path, v));
        }
    }

    private static String trimmed(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }

    private static Double asDouble(String v) {
        try {
            return v == null || v.trim().isEmpty() ? null : Double.valueOf(v.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static int asInt(String v, int fallback) {
        try {
            return v == null || v.trim().isEmpty() ? fallback : Integer.parseInt(v.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static int clamp(int v, int lo, int hi) {
        return Math.max(lo, Math.min(hi, v));
    }
}
