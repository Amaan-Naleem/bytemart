/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import hibernate.Cart;
import hibernate.HibernateUtil;
import hibernate.Product;
import hibernate.User;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.ArrayList;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "CheckSessionCart", urlPatterns = {"/CheckSessionCart"})
public class CheckSessionCart extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        User user = (User) request.getSession().getAttribute("user");
        if (user != null) {
            ArrayList<Cart> sessionCarts = (ArrayList<Cart>) request.getSession().getAttribute("sessionCart");
            if (sessionCarts != null) {
                SessionFactory sf = HibernateUtil.getSessionFactory();
                Session s = sf.openSession();
                Transaction tr = s.beginTransaction();
                try {
                    for (Cart sessionCart : sessionCarts) {
                        Product product = (Product) s.get(Product.class, sessionCart.getProduct().getId());
                        if (product == null) {
                            continue;
                        }
                        Cart dbCart = (Cart) s.createCriteria(Cart.class)
                                .add(Restrictions.eq("user", user))
                                .add(Restrictions.eq("product", product))
                                .setMaxResults(1).uniqueResult();
                        if (dbCart == null) {
                            sessionCart.setUser(user);
                            s.save(sessionCart);
                        } else {
                            int newQy = Integer.parseInt(sessionCart.getQty()) + Integer.parseInt(dbCart.getQty());
                            if (newQy <= Integer.parseInt(product.getQty())) {
                                dbCart.setQty(String.valueOf(newQy));
                            }
                        }
                    }
                    tr.commit();
                } catch (RuntimeException e) {
                    tr.rollback();
                    throw e;
                } finally {
                    s.close();
                }
                request.getSession().setAttribute("sessionCart", null);
            }
        }
    }
}
