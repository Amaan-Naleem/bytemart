//package controller;
//
//import com.google.gson.Gson;
//import com.google.gson.JsonObject;
//import hibernate.Cart;
//import hibernate.HibernateUtil;
//import hibernate.Product;
//import hibernate.User;
//import java.io.IOException;
//import java.io.PrintWriter;
//import java.util.ArrayList;
//import java.util.List;
//import javax.servlet.ServletException;
//import javax.servlet.annotation.WebServlet;
//import javax.servlet.http.HttpServlet;
//import javax.servlet.http.HttpServletRequest;
//import javax.servlet.http.HttpServletResponse;
//import javax.servlet.http.HttpSession;
//import org.hibernate.Criteria;
//import org.hibernate.Session;
//import org.hibernate.SessionFactory;
//import org.hibernate.Transaction;
//import org.hibernate.criterion.Restrictions;
//
//@WebServlet(name = "AddToCart", urlPatterns = {"/AddToCart"})
//public class AddToCart extends HttpServlet {
//
//    @Override
//    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
//        String prId = request.getParameter("prId");
//        String qty = request.getParameter("qty");
//        System.out.println(prId);
//
//        Gson gson = new Gson();
//        JsonObject responseObject = new JsonObject();
//        responseObject.addProperty("status", false);
//
//     
//        SessionFactory sf = HibernateUtil.getSessionFactory();
//        Session s = sf.openSession();
//        Transaction tr = s.beginTransaction();
//
//        Product product = (Product) s.get(Product.class, Integer.valueOf(prId));
//
//        HttpSession ses = request.getSession();
//
//        User user = (User) ses.getAttribute("user");
//
//        if (user != null) {
//            Criteria c1 = s.createCriteria(Cart.class);
//            c1.add(Restrictions.eq("user", user));
//            c1.add(Restrictions.eq("product", product));
//
//            if (c1.list().isEmpty()) {
//                Cart cart = new Cart();
//                cart.setQty(qty);
//                cart.setUser(user);
//                cart.setProduct(product);
//                s.save(cart);
//                responseObject.addProperty("message", "Product Added To the cart!");
//            } else {
//                Cart cart = (Cart) c1.list().get(0);
//                int newQty = Integer.parseInt(cart.getQty()) + Integer.parseInt(qty);
//                cart.setQty(String.valueOf(newQty));
//                s.update(cart);
//                responseObject.addProperty("message", "Product cart Updated");
//            }
//            tr.commit();
//            responseObject.addProperty("status", true);
//
//        } else if (ses.getAttribute("sessionCart") == null) {
//            ArrayList<Cart> sessCarts = new ArrayList<>();
//            Cart cart = new Cart();
//            cart.setQty(qty);
//            cart.setUser(null);
//            cart.setProduct(product);
//            sessCarts.add(cart);
//            ses.setAttribute("sessionCart", sessCarts);
//            responseObject.addProperty("status", true);
//            responseObject.addProperty("message", "Product Added To the cart!");
//
//        } else {
//             ArrayList<Cart> SesssionList = (ArrayList<Cart>) ses.getAttribute("sessionCart");
//           Cart foundedCart = null;
//            for (Cart cart : SesssionList) {
//                if (cart.getProduct().getId() == product.getId()) {
//                    foundedCart = cart;
//                    break;
//                }
//            }
//            if (foundedCart != null) {
//                int newQty = Integer.parseInt(foundedCart.getQty()) + Integer.parseInt(qty);
//                foundedCart.setQty(String.valueOf(newQty));
//            } else {
//                foundedCart = new Cart();
//                foundedCart.setQty(qty);
//                foundedCart.setProduct(product);
//                SesssionList.add(foundedCart);
//            }
//            responseObject.addProperty("status", true);
//            responseObject.addProperty("message", "Product cart Updated");
//        }
//
//        s.close();
//   
//
//        response.setContentType("application/json");
//        String toJson = gson.toJson(responseObject);
//        response.getWriter().write(toJson);
//    }
//
//}
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Cart;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.User;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@WebServlet(name = "AddToCart", urlPatterns = {"/AddToCart"})
public class AddToCart extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        Integer productId = parsePositive(request.getParameter("prId"));
        Integer qty = parsePositive(request.getParameter("qty"));

        if (productId == null) {
            responseObject.addProperty("message", "Invalid product.");
        } else if (qty == null) {
            responseObject.addProperty("message", "Quantity must be a whole number of at least 1.");
        } else {
            addToCart(request.getSession(), productId, qty, responseObject);
        }

        response.setContentType("application/json");
        response.getWriter().write(new Gson().toJson(responseObject));
    }

    private void addToCart(HttpSession ses, int productId, int qty, JsonObject out) {
        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            Product product = (Product) s.get(Product.class, productId);
            if (product == null) {
                out.addProperty("message", "Product not found.");
                return;
            }

            Integer stock = parseStock(product.getQty());
            User user = (User) ses.getAttribute("user");

            if (user != null) {
                addToDbCart(s, user, product, qty, stock, out);
            } else {
                addToGuestCart(ses, product, qty, stock, out);
            }
        } finally {
            s.close();
        }
    }

    private void addToDbCart(Session s, User user, Product product, int qty, Integer stock, JsonObject out) {
        @SuppressWarnings("unchecked")
        List<Cart> found = s.createCriteria(Cart.class)
                .add(Restrictions.eq("user", user))
                .add(Restrictions.eq("product", product))
                .list();

        if (found.isEmpty()) {
            if (exceeds(qty, stock)) {
                out.addProperty("message", "Only " + stock + " available in stock.");
                return;
            }
            Transaction tr = s.beginTransaction();
            try {
                Cart cart = new Cart();
                cart.setQty(String.valueOf(qty));
                cart.setUser(user);
                cart.setProduct(product);
                s.save(cart);
                tr.commit();
            } catch (RuntimeException e) {
                tr.rollback();
                throw e;
            }
            out.addProperty("message", "Product Added To the cart!");
        } else {
            Cart cart = found.get(0);
            int newQty = toInt(cart.getQty()) + qty;
            if (exceeds(newQty, stock)) {
                out.addProperty("message", "Only " + stock + " available in stock.");
                return;
            }
            Transaction tr = s.beginTransaction();
            try {
                cart.setQty(String.valueOf(newQty));
                s.update(cart);
                tr.commit();
            } catch (RuntimeException e) {
                tr.rollback();
                throw e;
            }
            out.addProperty("message", "Product cart Updated");
        }
        out.addProperty("status", true);
    }

    private void addToGuestCart(HttpSession ses, Product product, int qty, Integer stock, JsonObject out) {
        @SuppressWarnings("unchecked")
        List<Cart> guestCart = (List<Cart>) ses.getAttribute("sessionCart");
        if (guestCart == null) {
            guestCart = new ArrayList<>();
            ses.setAttribute("sessionCart", guestCart);
        }

        Cart existing = null;
        for (Cart c : guestCart) {
            if (c.getProduct().getId() == product.getId()) {
                existing = c;
                break;
            }
        }

        int newQty = (existing == null ? 0 : toInt(existing.getQty())) + qty;
        if (exceeds(newQty, stock)) {
            out.addProperty("message", "Only " + stock + " available in stock.");
            return;
        }

        if (existing == null) {
            Cart cart = new Cart();
            cart.setQty(String.valueOf(newQty));
            cart.setUser(null);
            cart.setProduct(product);
            guestCart.add(cart);
            out.addProperty("message", "Product Added To the cart!");
        } else {
            existing.setQty(String.valueOf(newQty));
            out.addProperty("message", "Product cart Updated");
        }
        out.addProperty("status", true);
    }

    private static boolean exceeds(int requested, Integer stock) {
        return stock != null && requested > stock;
    }

    private static Integer parsePositive(String value) {
        if (value == null) {
            return null;
        }
        try {
            int n = Integer.parseInt(value.trim());
            return n > 0 ? n : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Integer parseStock(String value) {
        try {
            return Integer.parseInt(value.trim());
        } catch (NullPointerException | NumberFormatException e) {
            return null;
        }
    }

    private static int toInt(String value) {
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException | NullPointerException e) {
            return 0;
        }
    }
}