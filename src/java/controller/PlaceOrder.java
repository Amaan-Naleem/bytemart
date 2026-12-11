package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Address;
import hibernate.Cart;
import hibernate.HibernateUtil;
import hibernate.OrderItem;
import hibernate.Orders;
import hibernate.Product;
import hibernate.User;
import java.io.IOException;
import java.util.Date;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/**
 * Turns the signed-in customer's cart into an order.
 *
 * Stock is checked for every line before anything is written, then the order,
 * its items and the stock decrements all commit together — so a sold-out
 * product can never leave a half-written order behind.
 */
@WebServlet(name = "PlaceOrder", urlPatterns = {"/PlaceOrder"})
public class PlaceOrder extends HttpServlet {

    private static final double FREE_DELIVERY_OVER = 50000;
    private static final double DELIVERY_FEE = 850;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        String addressIdStr = request.getParameter("addressId");
        String paymentMethod = request.getParameter("paymentMethod");

        if (user == null) {
            out.addProperty("message", "Sign in to place your order.");
        } else if (addressIdStr == null || !addressIdStr.matches("\\d+")) {
            out.addProperty("message", "Choose a delivery address.");
        } else if (paymentMethod == null || paymentMethod.trim().isEmpty()) {
            out.addProperty("message", "Choose how you would like to pay.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                Address address = (Address) s.get(Address.class, Integer.valueOf(addressIdStr));

                if (address == null || address.getUser() == null
                        || !address.getUser().getId().equals(user.getId())) {
                    tx.rollback();
                    out.addProperty("message", "That delivery address could not be found.");
                } else {
                    @SuppressWarnings("unchecked")
                    List<Cart> cartItems = s.createCriteria(Cart.class)
                            .add(Restrictions.eq("user", user))
                            .list();

                    if (cartItems.isEmpty()) {
                        tx.rollback();
                        out.addProperty("message", "Your cart is empty.");
                    } else {
                        String shortfall = firstShortfall(cartItems);
                        if (shortfall != null) {
                            tx.rollback();
                            out.addProperty("message", shortfall);
                        } else {
                            double subtotal = 0;
                            for (Cart c : cartItems) {
                                subtotal += c.getProduct().getPrice() * toInt(c.getQty());
                            }
                            double shipping = subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;

                            Orders order = new Orders();
                            order.setUser(user);
                            order.setAddress(address);
                            order.setOrderStatus("Pending");
                            order.setPaymentMethod(paymentMethod);
                            order.setPaymentStatus("Card".equalsIgnoreCase(paymentMethod) ? "Paid" : "Pending");
                            order.setSubtotal(subtotal);
                            order.setShippingFee(shipping);
                            order.setTotal(subtotal + shipping);
                            order.setCreatedAt(new Date());
                            int orderId = (int) s.save(order);

                            for (Cart c : cartItems) {
                                Product p = c.getProduct();
                                int wanted = toInt(c.getQty());

                                OrderItem item = new OrderItem();
                                item.setOrder(order);
                                item.setProduct(p);
                                item.setQty(wanted);
                                item.setUnitPrice(p.getPrice());
                                s.save(item);

                                p.setQty(String.valueOf(Math.max(0, toInt(p.getQty()) - wanted)));
                                s.update(p);

                                s.delete(c);
                            }

                            tx.commit();

                            out.addProperty("orderId", orderId);
                            out.addProperty("total", subtotal + shipping);
                            out.addProperty("status", true);
                            out.addProperty("message", "Order placed.");
                        }
                    }
                }
            } catch (RuntimeException e) {
                if (tx.isActive()) {
                    tx.rollback();
                }
                out.addProperty("message", "Could not place your order. Nothing was charged.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }

    /** Returns a message naming the first line we cannot fulfil, or null if all are fine. */
    private static String firstShortfall(List<Cart> cartItems) {
        for (Cart c : cartItems) {
            int stock = toInt(c.getProduct().getQty());
            int wanted = toInt(c.getQty());
            if (wanted > stock) {
                return stock == 0
                        ? c.getProduct().getName() + " has just sold out. Remove it to continue."
                        : "Only " + stock + " of " + c.getProduct().getName() + " left. Reduce the quantity to continue.";
            }
        }
        return null;
    }

    private static int toInt(String v) {
        try {
            return Integer.parseInt(v.trim());
        } catch (RuntimeException e) {
            return 0;
        }
    }
}
