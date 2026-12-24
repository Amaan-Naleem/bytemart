package controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import hibernate.Admin;
import hibernate.HibernateUtil;
import hibernate.OrderItem;
import hibernate.Orders;
import hibernate.Product;
import hibernate.User;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.DemoMode;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Projections;
import org.hibernate.criterion.Restrictions;

/**
 * Admin order desk.
 *   GET  /AdminOrders                      every order, newest first
 *   GET  /AdminOrders?view=customers       customers with order count and spend
 *   GET  /AdminOrders?view=stats           dashboard figures
 *   POST /AdminOrders  orderId=&status=    change an order's status
 */
@WebServlet(name = "AdminOrders", urlPatterns = {"/AdminOrders"})
public class AdminOrders extends HttpServlet {

    private static final List<String> STATUSES =
            Arrays.asList("Pending", "Processing", "Shipped", "Delivered", "Cancelled");

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        Admin staff = (Admin) request.getSession().getAttribute("admin");
        boolean mask = DemoMode.isDemoStaff(staff);   // demo visitors must not see real people's details
        if (staff == null) {
            out.addProperty("auth", false);
            out.addProperty("message", "Sign in as staff to view this.");
        } else {
            out.addProperty("auth", true);
            Session s = HibernateUtil.getSessionFactory().openSession();
            try {
                String view = request.getParameter("view");

                if ("customers".equals(view)) {
                    @SuppressWarnings("unchecked")
                    List<User> users = s.createCriteria(User.class).list();
                    JsonArray arr = new JsonArray();
                    for (User u : users) {
                        @SuppressWarnings("unchecked")
                        List<Orders> theirs = s.createCriteria(Orders.class)
                                .add(Restrictions.eq("user", u)).list();
                        double spend = 0;
                        for (Orders o : theirs) {
                            spend += o.getTotal();
                        }
                        JsonObject row = new JsonObject();
                        row.addProperty("id", u.getId());
                        boolean hide = mask && !DemoMode.isDemoCustomer(u);
                        row.addProperty("fullName", hide ? DemoMode.maskName(u.getFullName()) : u.getFullName());
                        row.addProperty("email", hide ? "hidden in demo" : u.getEmail());
                        row.addProperty("orderCount", theirs.size());
                        row.addProperty("spend", spend);
                        arr.add(row);
                    }
                    out.add("customerList", arr);

                } else if ("stats".equals(view)) {
                    Long products = (Long) s.createCriteria(Product.class)
                            .setProjection(Projections.rowCount()).uniqueResult();
                    Long orders = (Long) s.createCriteria(Orders.class)
                            .setProjection(Projections.rowCount()).uniqueResult();
                    Long customers = (Long) s.createCriteria(User.class)
                            .setProjection(Projections.rowCount()).uniqueResult();

                    @SuppressWarnings("unchecked")
                    List<Orders> all = s.createCriteria(Orders.class).list();
                    double revenue = 0;
                    int pending = 0;
                    for (Orders o : all) {
                        revenue += o.getTotal();
                        if ("Pending".equals(o.getOrderStatus())) {
                            pending++;
                        }
                    }

                    // Anything at five units or fewer needs reordering.
                    @SuppressWarnings("unchecked")
                    List<Product> stock = s.createCriteria(Product.class).list();
                    JsonArray lowStock = new JsonArray();
                    for (Product p : stock) {
                        int q;
                        try {
                            q = Integer.parseInt(p.getQty().trim());
                        } catch (RuntimeException e) {
                            continue;
                        }
                        if (q <= 5) {
                            JsonObject row = new JsonObject();
                            row.addProperty("id", p.getId());
                            row.addProperty("name", p.getName());
                            row.addProperty("qty", q);
                            lowStock.add(row);
                        }
                    }

                    out.addProperty("products", products == null ? 0 : products);
                    out.addProperty("orders", orders == null ? 0 : orders);
                    out.addProperty("customers", customers == null ? 0 : customers);
                    out.addProperty("revenue", revenue);
                    out.addProperty("pendingOrders", pending);
                    out.add("lowStock", lowStock);

                } else {
                    @SuppressWarnings("unchecked")
                    List<Orders> orders = s.createCriteria(Orders.class)
                            .addOrder(Order.desc("id")).list();

                    JsonArray arr = new JsonArray();
                    for (Orders o : orders) {
                        @SuppressWarnings("unchecked")
                        List<OrderItem> items = s.createCriteria(OrderItem.class)
                                .add(Restrictions.eq("order", o)).list();

                        JsonObject row = new JsonObject();
                        row.addProperty("id", o.getId());
                        boolean hide = mask && !DemoMode.isDemoCustomer(o.getUser());
                        row.addProperty("customer", o.getUser() == null ? "—"
                                : hide ? DemoMode.maskName(o.getUser().getFullName()) : o.getUser().getFullName());
                        row.addProperty("email", o.getUser() == null ? "" : hide ? "hidden in demo" : o.getUser().getEmail());
                        row.addProperty("city", o.getAddress() == null || hide ? "" : o.getAddress().getCity());
                        row.addProperty("itemCount", items.size());
                        row.addProperty("total", o.getTotal());
                        row.addProperty("orderStatus", o.getOrderStatus());
                        row.addProperty("paymentMethod", o.getPaymentMethod());
                        row.addProperty("paymentStatus", o.getPaymentStatus());
                        row.addProperty("createdAt", o.getCreatedAt() == null ? 0 : o.getCreatedAt().getTime());
                        arr.add(row);
                    }
                    out.add("orderList", arr);
                }

                out.addProperty("status", true);
            } catch (RuntimeException e) {
                e.printStackTrace();
                out.addProperty("message", "Could not load the staff data.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        Admin admin = (Admin) request.getSession().getAttribute("admin");
        String orderId = request.getParameter("orderId");
        String status = request.getParameter("status");

        if (admin == null) {
            out.addProperty("message", "Sign in as staff to change orders.");
        } else if (DemoMode.isDemoStaff(admin)) {
            out.addProperty("message", "The demo staff account is read-only.");
        } else if (orderId == null || !orderId.matches("\\d+")) {
            out.addProperty("message", "That order could not be identified.");
        } else if (status == null || !STATUSES.contains(status)) {
            out.addProperty("message", "That is not a valid order status.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                Orders order = (Orders) s.get(Orders.class, Integer.valueOf(orderId));
                if (order == null) {
                    tx.rollback();
                    out.addProperty("message", "That order no longer exists.");
                } else {
                    order.setOrderStatus(status);
                    if ("Delivered".equals(status) && "Pending".equals(order.getPaymentStatus())) {
                        order.setPaymentStatus("Paid");
                    }
                    s.update(order);
                    tx.commit();
                    out.addProperty("status", true);
                    out.addProperty("message", "Order marked as " + status + ".");
                }
            } catch (RuntimeException e) {
                if (tx.isActive()) {
                    tx.rollback();
                }
                out.addProperty("message", "Could not update that order.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }
}