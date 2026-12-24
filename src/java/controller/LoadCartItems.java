/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Cart;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "LoadCartItems", urlPatterns = {"/LoadCartItems"})
public class LoadCartItems extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseObjet = new JsonObject();
        responseObjet.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        if (user != null) {
            SessionFactory sf = HibernateUtil.getSessionFactory();
            Session s = sf.openSession();
            try {
                Criteria c1 = s.createCriteria(Cart.class);
                c1.add(Restrictions.eq("user", user));
                List<Cart> cartList = c1.list();
                if (cartList.isEmpty()) {
                    responseObjet.addProperty("message", "Your cart Is Empty !");
                } else {
                    for (Cart cart : cartList) {
                        cart.getProduct().setUser(null);
                        cart.setUser(null);
                    }
                    responseObjet.addProperty("status", true);
                    responseObjet.addProperty("message", "Cart Item Successfully Loaded !");
                    responseObjet.add("cartItem", gson.toJsonTree(cartList));
                }
            } finally {
                s.close();
            }
        } else {
            ArrayList<Cart> sessionCarts = (ArrayList<Cart>) request.getSession().getAttribute("sessionCart");
            if (sessionCarts != null) {
                if (sessionCarts.isEmpty()) {
                    responseObjet.addProperty("message", "Your cart Is Empty !");
                } else {
                    for (Cart sessionCart : sessionCarts) {
                        sessionCart.getProduct().setUser(null);
                        sessionCart.setUser(null);
                    }
                    responseObjet.addProperty("status", true);
                    responseObjet.addProperty("message", "Cart Item Successfully Loaded !");
                    responseObjet.add("cartItem", gson.toJsonTree(sessionCarts));
                }
            } else {
                responseObjet.addProperty("message", "Your cart Is Empty !");
            }
        }
        response.setContentType("application/json");
        String toJson = gson.toJson(responseObjet);
        response.getWriter().write(toJson);
    }

}