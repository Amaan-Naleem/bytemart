package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.OrderItem;
import hibernate.Orders;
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

/**
 * The signed-in customer's own orders.
 * With ?orderId=n, returns that single order and its line items instead.
 */
@WebServlet(name = "LoadOrders", urlPatterns = {"/LoadOrders"})
public class LoadOrders extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        String orderId = request.getParameter("orderId");

        if (user == null) {
            out.addProperty("message", "Sign in to see your orders.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            try {
                if (orderId != null && orderId.matches("\\d+")) {
                    Orders order = (Orders) s.get(Orders.class, Integer.valueOf(orderId));

                    if (order == null || order.getUser() == null
                            || !order.getUser().getId().equals(user.getId())) {
                        out.addProperty("message", "That order could not be found.");
                    } else {
                        @SuppressWarnings("unchecked")
                        List<OrderItem> items = s.createCriteria(OrderItem.class)
                                .add(Restrictions.eq("order", order))
                                .list();
                        for (OrderItem i : items) {
                            i.setOrder(null);
                            if (i.getProduct() != null) {
                                i.getProduct().setUser(null);
                            }
                        }
                        scrub(order);
                        out.add("order", gson.toJsonTree(order));
                        out.add("itemList", gson.toJsonTree(items));
                        out.addProperty("status", true);
                    }
                } else {
                    @SuppressWarnings("unchecked")
                    List<Orders> orders = s.createCriteria(Orders.class)
                            .add(Restrictions.eq("user", user))
                            .addOrder(Order.desc("id"))
                            .list();

                    for (Orders o : orders) {
                        scrub(o);
                    }

                    out.add("orderList", gson.toJsonTree(orders));
                    out.addProperty("status", true);
                }
            } catch (RuntimeException e) {
                out.addProperty("message", "Could not load your orders.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }

    /** Strips anything that should not travel to the browser. */
    private static void scrub(Orders o) {
        if (o.getUser() != null) {
            o.getUser().setPassword(null);
            o.getUser().setVerification(null);
        }
        if (o.getAddress() != null) {
            o.getAddress().setUser(null);
        }
    }
}
