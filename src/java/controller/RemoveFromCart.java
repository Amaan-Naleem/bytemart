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
 * Deletes one cart row from the database.
 * Usage: RemoveFromCart?cartId=5
 */
@WebServlet(name = "RemoveFromCart", urlPatterns = {"/RemoveFromCart"})
public class RemoveFromCart extends HttpServlet {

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
            try {
                cartId = Integer.parseInt(request.getParameter("cartId"));
            } catch (NumberFormatException e) {
                cartId = -1;
            }

            if (cartId < 0) {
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
                        s.delete(cart);
                        tr.commit();
                        responseObject.addProperty("status", true);
                        responseObject.addProperty("message", "Item removed from cart.");
                    }
                } catch (Exception e) {
                    responseObject.addProperty("message", "Could not remove item.");
                } finally {
                    if (tr.isActive()) {
                        tr.rollback();
                    }
                    s.close();
                }
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }
}