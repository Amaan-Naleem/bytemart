/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Admin;
import hibernate.HibernateUtil;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import model.Util;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.criterion.Criterion;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "AdminSignin", urlPatterns = {"/AdminSignin"})
public class AdminSignin extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        SessionFactory sf = HibernateUtil.getSessionFactory();
        HttpSession ses = request.getSession();
        Gson gson = new Gson();
        JsonObject admin = gson.fromJson(request.getReader(), JsonObject.class);

        String email = admin.get("email").getAsString();
        String password = admin.get("password").getAsString();

        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        if (email.isEmpty()) {
            responseObject.addProperty("message", "You forgot to enter your email.");
        } else if (!Util.isEmailValid(email)) {
            responseObject.addProperty("message", "Email Not Valid ");
        } else if (password.isEmpty()) {
            responseObject.addProperty("message", "You forgot to enter your password.");
        } else {

            Session s = sf.openSession();

            Criteria criteria = s.createCriteria(Admin.class);

            Criterion crt1 = Restrictions.eq("email", email);
            Criterion crt2 = Restrictions.eq("password", password);

            criteria.add(crt1);
            criteria.add(crt2);

            List list = criteria.list();

            if (list.isEmpty()) {
                responseObject.addProperty("message", "Invalid Credentials!");
            } else {
                Admin admin1 = (Admin) list.get(0);

                if (!admin1.getVerification_code().equals("verified")) {
                    ses.setAttribute("email", email);
                    responseObject.addProperty("status", true);
                    responseObject.addProperty("message", "1");
                } else {
                    ses.setAttribute("admin", admin1);
                    responseObject.addProperty("status", true);
                    responseObject.addProperty("message", "Login Success");
                }
            }
            s.close();
        }
        String responseText = gson.toJson(responseObject);
        response.setContentType("application/json");
        response.getWriter().write(responseText);

    }

}
