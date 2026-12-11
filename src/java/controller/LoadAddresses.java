package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Address;
import hibernate.HibernateUtil;
import hibernate.User;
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

/** The signed-in customer's saved delivery addresses. */
@WebServlet(name = "LoadAddresses", urlPatterns = {"/LoadAddresses"})
public class LoadAddresses extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            out.addProperty("message", "Sign in to continue to checkout.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            try {
                @SuppressWarnings("unchecked")
                List<Address> list = s.createCriteria(Address.class)
                        .add(Restrictions.eq("user", user))
                        .addOrder(Order.desc("isDefault"))
                        .addOrder(Order.desc("id"))
                        .list();
                for (Address a : list) {
                    a.setUser(null);
                }
                out.add("addressList", gson.toJsonTree(list));
                out.addProperty("status", true);
            } catch (RuntimeException e) {
                out.addProperty("message", "Could not load your addresses.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}
