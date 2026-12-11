///*
// * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
// * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
// */
//package controller;
//
//import com.google.gson.Gson;
//import com.google.gson.JsonObject;
//import hibernate.HibernateUtil;
//import hibernate.User;
//import java.io.IOException;
//import java.io.PrintWriter;
//import javax.servlet.ServletException;
//import javax.servlet.annotation.WebServlet;
//import javax.servlet.http.HttpServlet;
//import javax.servlet.http.HttpServletRequest;
//import javax.servlet.http.HttpServletResponse;
//import javax.servlet.http.HttpSession;
//import org.hibernate.Criteria;
//import org.hibernate.Session;
//import org.hibernate.SessionFactory;
//import org.hibernate.criterion.Criterion;
//import org.hibernate.criterion.Restrictions;
//
//
//@WebServlet(name = "verifyAccount", urlPatterns = {"/verifyAccount"})
//public class verifyAccount extends HttpServlet {
//
//    @Override
//    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
//            Gson gson = new Gson();
//
//        JsonObject responseObject = new JsonObject();
//        responseObject.addProperty("status", false);
//
//        HttpSession ses = request.getSession();
//
//        if (ses.getAttribute("email") == null) {
//            responseObject.addProperty("message", "Email Not Found !");
//        } else {
//            String email = ses.getAttribute("email").toString();
//            JsonObject verification = gson.fromJson(request.getReader(), JsonObject.class);
//            String verificationCode = verification.get("fullCode").getAsString();
//
//            SessionFactory sf = HibernateUtil.getSessionFactory();
//            Session s = sf.openSession();
//
//            Criteria c1 = s.createCriteria(User.class);
//
//            Criterion crt1 = Restrictions.eq("email", email);
//            Criterion crt2 = Restrictions.eq("verification", verificationCode);
//
//            c1.add(crt1);
//            c1.add(crt2);
//
//            if (c1.list().isEmpty()) {
//                responseObject.addProperty("message", "Invalid Verification Code !");
//            } else {
//
//                User user = (User) c1.list().get(0);
//                user.setVerification("verified");
//
//                s.update(user);
//                s.beginTransaction().commit();
//
//                responseObject.addProperty("status", true);
//                responseObject.addProperty("message", "Verification Successsfull  !");
//
//            }
//
//        }
//        String resposneText = gson.toJson(responseObject);
//        response.setContentType("application/json");
//        response.getWriter().write(resposneText);
//    }
//
//}
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import model.Util;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@WebServlet(name = "verifyAccount", urlPatterns = {"/verifyAccount"})
public class verifyAccount extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        HttpSession ses = request.getSession(false);
        Object email = ses == null ? null : ses.getAttribute("email");

        if (email == null) {
            responseObject.addProperty("message", "Email Not Found !");
        } else {
            JsonObject body = gson.fromJson(request.getReader(), JsonObject.class);
            String code = (body != null && body.has("fullCode") && !body.get("fullCode").isJsonNull())
                    ? body.get("fullCode").getAsString().trim()
                    : "";

            if (!Util.isCodeValid(code)) {
                responseObject.addProperty("message", "Invalid Verification Code !");
            } else {
                verify(email.toString(), code, responseObject);
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }

    private void verify(String email, String code, JsonObject out) {
        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            User user = (User) s.createCriteria(User.class)
                    .add(Restrictions.eq("email", email))
                    .add(Restrictions.eq("verification", code))
                    .uniqueResult();

            if (user == null) {
                out.addProperty("message", "Invalid Verification Code !");
            } else if (user.getVerificationExpires() == null || new Date().after(user.getVerificationExpires())) {
                out.addProperty("message", "This code has expired. Sign in again to get a new one.");
            } else {
                Transaction tr = s.beginTransaction();
                try {
                    user.setVerification("verified");
                    user.setVerificationExpires(null);
                    tr.commit();
                } catch (RuntimeException e) {
                    tr.rollback();
                    throw e;
                }
                out.addProperty("status", true);
                out.addProperty("message", "Verification Successsfull  !");
            }
        } finally {
            s.close();
        }
    }
}