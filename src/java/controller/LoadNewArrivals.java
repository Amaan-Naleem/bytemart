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
import org.hibernate.SessionFactory;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Restrictions;

/**
 * Newest available products for the home page "New Arrivals" section.
 */
@WebServlet(name = "LoadNewArrivals", urlPatterns = {"/LoadNewArrivals"})
public class LoadNewArrivals extends HttpServlet {

    private static final int NEW_ARRIVAL_LIMIT = 8;
    private static final int AVAILABLE_STATUS_ID = 2;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseObjet = new JsonObject();
        responseObjet.addProperty("status", false);

        SessionFactory sf = HibernateUtil.getSessionFactory();
        Session s = sf.openSession();
        try {
            Status status = (Status) s.get(Status.class, AVAILABLE_STATUS_ID);

            Criteria c1 = s.createCriteria(Product.class);
            c1.add(Restrictions.eq("status", status));
            c1.addOrder(Order.desc("id"));
            c1.setMaxResults(NEW_ARRIVAL_LIMIT);
            List<Product> productList = c1.list();

            for (Product product : productList) {
                product.setUser(null);
            }

            responseObjet.add("productList", gson.toJsonTree(productList));
            responseObjet.addProperty("message", "New Arrivals Successfully Loaded !");
            responseObjet.addProperty("status", true);
        } catch (Exception e) {
            e.printStackTrace();
            responseObjet.addProperty("message", "New Arrivals Loading Failed !");
        } finally {
            s.close();
        }

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(gson.toJson(responseObjet));
    }
}