//package controller;
//
//import com.google.gson.Gson;
//import com.google.gson.JsonObject;
//import hibernate.Cart;
//import hibernate.HibernateUtil;
//import hibernate.Product;
//import hibernate.User;
//import java.io.IOException;
//import java.util.ArrayList;
//import java.util.List;
//import javax.servlet.ServletException;
//import javax.servlet.annotation.WebServlet;
//import javax.servlet.http.HttpServlet;
//import javax.servlet.http.HttpServletRequest;
//import javax.servlet.http.HttpServletResponse;
//import javax.servlet.http.HttpSession;
//import model.Util;
//import org.hibernate.Criteria;
//import org.hibernate.Session;
//import org.hibernate.SessionFactory;
//import org.hibernate.Transaction;
//import org.hibernate.criterion.Criterion;
//import org.hibernate.criterion.Restrictions;
//
//@WebServlet(name = "SignIn", urlPatterns = {"/SignIn"})
//public class SignIn extends HttpServlet {
//    
//    @Override
//    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
//        Gson gson = new Gson();
//        HttpSession ses = request.getSession();
//        
//        JsonObject signIn = gson.fromJson(request.getReader(), JsonObject.class);
//        
//        String email = signIn.has("email") ? signIn.get("email").getAsString() : "";
//        String password = signIn.has("password") ? signIn.get("password").getAsString() : "";
//        
//        JsonObject responseObject = new JsonObject();
//        responseObject.addProperty("status", false);
//        
//        if (email.isEmpty()) {
//            responseObject.addProperty("message", "Email Field Can Not Be Empty!");
//        } else if (!Util.isEmailValid(email)) {
//            responseObject.addProperty("message", "Your Email Was Not Valid!");
//        } else if (password.isEmpty()) {
//            responseObject.addProperty("message", "Password Field Can Not Be Empty !");
//        } else if (!Util.ispasswordValid(password)) {
//            responseObject.addProperty("message", "❌ Password is invalid!\nPassword must have:\n- Min 8 characters\n- At least 1 uppercase and 1 lowercase letter\n- At least 1 digit\n- At least 1 special character (@#$%^&+=)");
//        } else {
//            SessionFactory sf = HibernateUtil.getSessionFactory();
//            Session s = sf.openSession();
//            
//            Criteria criteria = s.createCriteria(User.class);
//            
//            Criterion crt1 = Restrictions.eq("email", email);
//            Criterion crt2 = Restrictions.eq("password", password);
//            
//            criteria.add(crt1);
//            criteria.add(crt2);
//            
//            List list = criteria.list();
//            
//            if (list.isEmpty()) {
//                responseObject.addProperty("message", "Invalid Credentials!");
//            } else {
//                User u = (User) list.get(0);
//                
//                if (!u.getVerification().equals("verified")) {
//                    ses.setAttribute("email", email);
//                    responseObject.addProperty("status", true);
//                    responseObject.addProperty("message", "1");
//                } else {
//                    ses.setAttribute("user", u);
//
//                  
//                    ArrayList<Cart> sessionCart = (ArrayList<Cart>) ses.getAttribute("sessionCart");
//                    if (sessionCart != null) {
//                        Transaction tr = s.beginTransaction();
//                        for (Cart sc : sessionCart) {
//                            Product product = (Product) s.get(Product.class, sc.getProduct().getId());
//                            Criteria c1 = s.createCriteria(Cart.class);
//                            c1.add(Restrictions.eq("user", u));
//                            c1.add(Restrictions.eq("product", product));
//                            if (c1.list().isEmpty()) {
//                                Cart cart = new Cart();
//                                cart.setQty(sc.getQty());
//                                cart.setUser(u);
//                                cart.setProduct(product);
//                                s.save(cart);
//                            } else {
//                                Cart cart = (Cart) c1.list().get(0);
//                                int newQty = Integer.parseInt(cart.getQty()) + Integer.parseInt(sc.getQty());
//                                cart.setQty(String.valueOf(newQty));
//                                s.update(cart);
//                            }
//                        }
//                        tr.commit();
//                        ses.removeAttribute("sessionCart");
//                    }
//                    responseObject.addProperty("status", true);
//                    responseObject.addProperty("message", "Login Success");
//                }
//            }
//            s.close();
//        }
//        
//        String responseText = gson.toJson(responseObject);
//        response.setContentType("application/json");
//        response.getWriter().write(responseText);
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
import java.util.Date;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import model.PasswordUtil;
import model.Util;
import model.VerificationMail;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@WebServlet(name = "SignIn", urlPatterns = {"/SignIn"})
public class SignIn extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        HttpSession ses = request.getSession();

        JsonObject signIn = gson.fromJson(request.getReader(), JsonObject.class);
        String email = str(signIn, "email");
        String password = str(signIn, "password");

        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        if (email.isEmpty()) {
            responseObject.addProperty("message", "Email Field Can Not Be Empty!");
        } else if (!Util.isEmailValid(email)) {
            responseObject.addProperty("message", "Your Email Was Not Valid!");
        } else if (password.isEmpty()) {
            responseObject.addProperty("message", "Password Field Can Not Be Empty !");
        } else {
            authenticate(request, ses, email, password, responseObject);
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }

    @SuppressWarnings("unchecked")
    private void authenticate(HttpServletRequest request, HttpSession ses, String email, String password, JsonObject out) {
        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            User u = (User) s.createCriteria(User.class)
                    .add(Restrictions.eq("email", email))
                    .uniqueResult();

            if (u == null || !PasswordUtil.matches(password, u.getPassword())) {
                out.addProperty("message", "Invalid Credentials!");
                return;
            }

            // Upgrade a legacy plaintext password to a hash now that it has been verified.
            if (!PasswordUtil.isHashed(u.getPassword())) {
                Transaction tr = s.beginTransaction();
                try {
                    u.setPassword(PasswordUtil.hash(password));
                    tr.commit();
                } catch (RuntimeException e) {
                    tr.rollback();
                    throw e;
                }
            }

            if (!"verified".equals(u.getVerification())) {
                ses.setAttribute("email", email);

                // Expired or missing code: issue a fresh one and email it.
                if (u.getVerificationExpires() == null || new Date().after(u.getVerificationExpires())) {
                    String code = Util.generateCode();
                    Transaction tr = s.beginTransaction();
                    try {
                        u.setVerification(code);
                        u.setVerificationExpires(Util.newCodeExpiry());
                        tr.commit();
                    } catch (RuntimeException e) {
                        tr.rollback();
                        throw e;
                    }
                    VerificationMail.sendAsync(email, code);
                }

                out.addProperty("status", true);
                out.addProperty("message", "1");
                return;
            }

            // Keep the guest cart before the session is replaced.
            List<Cart> guestCart = (List<Cart>) ses.getAttribute("sessionCart");

            // New session id on login to prevent session fixation.
            ses.invalidate();
            HttpSession newSes = request.getSession(true);
            newSes.setAttribute("user", u);

            if (guestCart != null && !guestCart.isEmpty()) {
                mergeGuestCart(s, u, guestCart);
            }

            out.addProperty("status", true);
            out.addProperty("message", "Login Success");
        } finally {
            s.close();
        }
    }

    @SuppressWarnings("unchecked")
    private void mergeGuestCart(Session s, User u, List<Cart> guestCart) {
        Transaction tr = s.beginTransaction();
        try {
            for (Cart sc : guestCart) {
                Product product = (Product) s.get(Product.class, sc.getProduct().getId());
                if (product == null) {
                    continue;
                }
                List<Cart> existing = s.createCriteria(Cart.class)
                        .add(Restrictions.eq("user", u))
                        .add(Restrictions.eq("product", product))
                        .list();

                if (existing.isEmpty()) {
                    Cart cart = new Cart();
                    cart.setQty(sc.getQty());
                    cart.setUser(u);
                    cart.setProduct(product);
                    s.save(cart);
                } else {
                    Cart cart = existing.get(0);
                    int newQty = toInt(cart.getQty()) + toInt(sc.getQty());
                    cart.setQty(String.valueOf(newQty));
                }
            }
            tr.commit();
        } catch (RuntimeException e) {
            tr.rollback();
            throw e;
        }
    }

    private static int toInt(String value) {
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static String str(JsonObject o, String key) {
        return o.has(key) && !o.get(key).isJsonNull() ? o.get(key).getAsString().trim() : "";
    }
}