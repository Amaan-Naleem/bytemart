//package controller;
//
//import com.google.gson.Gson;
//import com.google.gson.JsonObject;
//import hibernate.HibernateUtil;
//import hibernate.User;
//import java.io.IOException;
//import java.text.SimpleDateFormat;
//import javax.servlet.ServletException;
//import javax.servlet.annotation.WebServlet;
//import javax.servlet.http.HttpServlet;
//import javax.servlet.http.HttpServletRequest;
//import javax.servlet.http.HttpServletResponse;
//import javax.servlet.http.HttpSession;
//import org.hibernate.Criteria;
//import org.hibernate.Session;
//import org.hibernate.SessionFactory;
//import org.hibernate.criterion.Restrictions;
//
//@WebServlet(name = "MyAccount", urlPatterns = {"/MyAccount"})
//public class MyAccount extends HttpServlet {
//
//    @Override
//    protected void doGet(HttpServletRequest request, HttpServletResponse response)
//            throws ServletException, IOException {
//
//        HttpSession ses = request.getSession(false);
//
//        response.setContentType("application/json");
//
//        if (ses != null && ses.getAttribute("user") != null) {
//
//            User user = (User) ses.getAttribute("user");
//
//            JsonObject responseObject = new JsonObject();
//            responseObject.addProperty("fullname", user.getFullName());
//            responseObject.addProperty("email", user.getEmail());
//            responseObject.addProperty("password", user.getPassword());
//
//            String since = new SimpleDateFormat("MMM yyyy").format(user.getDate());
//            responseObject.addProperty("since", since);
//
//            Gson gson = new Gson();
//            String toJson = gson.toJson(responseObject);
//            response.getWriter().write(toJson);
//        }
//    }
//
//    @Override
//    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
//        Gson gson = new Gson();
//        JsonObject userData = gson.fromJson(request.getReader(), JsonObject.class);
//
//        String fullName = userData.get("fullName").getAsString();
//        String crntPassword = userData.get("crntPassword").getAsString();
//        String newpassword = userData.get("newPassword").getAsString();
//        String confirmPassword = userData.get("confirmPassword").getAsString();
//
//        System.out.println(fullName);
//        System.out.println(crntPassword);
//        System.out.println(newpassword);
//        System.out.println(confirmPassword);
//
//        JsonObject responseObject = new JsonObject();
//        responseObject.addProperty("status", false);
//
//        if (fullName.isEmpty()) {
//            responseObject.addProperty("message", "You forgot to enter your first name.");
//        } else if (crntPassword.isEmpty()) {
//            responseObject.addProperty("message", "You forgot to enter your  crnt password.");
//        } else if (newpassword.isEmpty()) {
//            responseObject.addProperty("message", "You forgot to enter your new password");
//        } else if (!confirmPassword.equals(newpassword)) {
//            responseObject.addProperty("message", "The passwords you entered do not match.");
//        } else {
//            HttpSession ses = request.getSession();
//
//            if (ses.getAttribute("user") != null) {
//                User u = (User) ses.getAttribute("user");
//
//                SessionFactory sf = HibernateUtil.getSessionFactory();
//                Session s = sf.openSession();
//
//                Criteria c = s.createCriteria(User.class);
//                c.add(Restrictions.eq("email", u.getEmail()));
//
//                if (!c.list().isEmpty()) {
//                    User u1 = (User) c.list().get(0);
//
//                    u1.setFullName(fullName);
//
//                    if (!confirmPassword.isEmpty()) {
//                        u1.setPassword(confirmPassword);
//                    } else {
//                        u1.setPassword(crntPassword);
//                    }
//
//                    s.beginTransaction().commit();
//                    s.merge(u1);
//
//                    ses.setAttribute("user", u1);
//
//                    responseObject.addProperty("status", true);
//                    responseObject.addProperty("message", "User profile Details update successfully!");
//
//                    s.close();
//                }
//            }
//        }
//
//        String toJson = gson.toJson(responseObject);
//        response.setContentType("application/json");
//        response.getWriter().write(toJson);
//    }
//
//}
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import java.text.SimpleDateFormat;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import model.DemoMode;
import model.PasswordUtil;
import model.Util;
import org.hibernate.Session;
import org.hibernate.Transaction;

@WebServlet(name = "MyAccount", urlPatterns = {"/MyAccount"})
public class MyAccount extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        HttpSession ses = request.getSession(false);
        User user = ses == null ? null : (User) ses.getAttribute("user");

        JsonObject responseObject = new JsonObject();
        if (user == null) {
            responseObject.addProperty("status", false);
            responseObject.addProperty("message", "Please sign in first.");
        } else {
            responseObject.addProperty("fullname", user.getFullName());
            responseObject.addProperty("email", user.getEmail());
            if (user.getDate() != null) {
                responseObject.addProperty("since", new SimpleDateFormat("MMM yyyy").format(user.getDate()));
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(new Gson().toJson(responseObject));
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject body = gson.fromJson(request.getReader(), JsonObject.class);

        String fullName = str(body, "fullName");
        String crntPassword = str(body, "crntPassword");
        String newPassword = str(body, "newPassword");
        String confirmPassword = str(body, "confirmPassword");

        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        HttpSession ses = request.getSession(false);
        User sessionUser = ses == null ? null : (User) ses.getAttribute("user");

        if (sessionUser == null) {
            responseObject.addProperty("message", "Please sign in first.");
        } else if (DemoMode.isDemoCustomer(sessionUser)) {
            responseObject.addProperty("message", "The demo account cannot be changed.");
        } else if (fullName.isEmpty()) {
            responseObject.addProperty("message", "You forgot to enter your first name.");
        } else if (crntPassword.isEmpty()) {
            responseObject.addProperty("message", "You forgot to enter your current password.");
        } else if (newPassword.isEmpty()) {
            responseObject.addProperty("message", "You forgot to enter your new password.");
        } else if (!newPassword.equals(confirmPassword)) {
            responseObject.addProperty("message", "The passwords you entered do not match.");
        } else if (!Util.ispasswordValid(newPassword)) {
            responseObject.addProperty("message", "❌ Password is invalid!\nPassword must have:\n- Min 8 characters\n- At least 1 uppercase and 1 lowercase letter\n- At least 1 digit\n- At least 1 special character (@#$%^&+=)");
        } else {
            updateProfile(ses, sessionUser.getId(), fullName, crntPassword, newPassword, responseObject);
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }

    private void updateProfile(HttpSession ses, Long userId, String fullName, String crntPassword,
            String newPassword, JsonObject out) {
        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            User u = (User) s.get(User.class, userId);
            if (u == null) {
                out.addProperty("message", "Account not found.");
                return;
            }

            // The current password must be correct before anything can change.
            if (!PasswordUtil.matches(crntPassword, u.getPassword())) {
                out.addProperty("message", "Your current password is incorrect.");
                return;
            }

            Transaction tr = s.beginTransaction();
            try {
                u.setFullName(fullName);
                u.setPassword(PasswordUtil.hash(newPassword));
                tr.commit();
            } catch (RuntimeException e) {
                tr.rollback();
                throw e;
            }

            ses.setAttribute("user", u);
            out.addProperty("status", true);
            out.addProperty("message", "User profile Details update successfully!");
        } finally {
            s.close();
        }
    }

    private static String str(JsonObject o, String key) {
        return o.has(key) && !o.get(key).isJsonNull() ? o.get(key).getAsString().trim() : "";
    }
}