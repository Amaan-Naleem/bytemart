package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Cart;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.Transaction;

/**
 * Increases or decreases the quantity of one cart row in the database.
 * Usage: UpdateCartQty?cartId=5&step=1  (or step=-1)
 */
@WebServlet(name = "UpdateCartQty", urlPatterns = {"/UpdateCartQty"})
public class UpdateCartQty extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        if (user == null) {
            responseObject.addProperty("message", "Please sign in to update your cart.");
        } else {
            int cartId;
            int step;
            try {
                cartId = Integer.parseInt(request.getParameter("cartId"));
                step = Integer.parseInt(request.getParameter("step"));
            } catch (NumberFormatException e) {
                cartId = -1;
                step = 0;
            }

            if (cartId < 0 || (step != 1 && step != -1)) {
                responseObject.addProperty("message", "Invalid request.");
            } else {
                Session s = HibernateUtil.getSessionFactory().openSession();
                Transaction tr = s.beginTransaction();
                try {
                    Cart cart = (Cart) s.get(Cart.class, cartId);
                    if (cart == null || cart.getUser() == null
                            || !cart.getUser().getId().equals(user.getId())) {
                        responseObject.addProperty("message", "Cart item not found.");
                    } else {
                        int current = Integer.parseInt(cart.getQty());
                        int stock = Integer.parseInt(cart.getProduct().getQty());
                        int newQty = current + step;

                        if (newQty < 1) {
                            // Minimum is 1: nothing to change, not an error.
                            responseObject.addProperty("status", true);
                            responseObject.addProperty("message", "Minimum quantity is 1.");
                        } else if (newQty > stock) {
                            responseObject.addProperty("message", "Only " + stock + " available in stock.");
                        } else {
                            cart.setQty(String.valueOf(newQty));
                            s.update(cart);
                            tr.commit();
                            responseObject.addProperty("status", true);
                            responseObject.addProperty("message", "Quantity updated.");
                        }
                    }
                } catch (Exception e) {
                    responseObject.addProperty("status", false);
                    responseObject.addProperty("message", "Could not update quantity.");
                } finally {
                    if (tr.isActive()) {
                        tr.rollback(); // nothing was committed
                    }
                    s.close();
                }
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }
}