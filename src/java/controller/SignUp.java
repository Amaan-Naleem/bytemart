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
import model.DemoMode;
import model.PasswordUtil;
import model.Util;
import model.VerificationMail;
import org.hibernate.Session;
import org.hibernate.Transaction;

@WebServlet(name = "SignUp", urlPatterns = {"/SignUp"})
public class SignUp extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject user = gson.fromJson(request.getReader(), JsonObject.class);

        String fullName = str(user, "fullName");
        String email = str(user, "email").toLowerCase();
        String password = str(user, "password");

        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        if (fullName.isEmpty()) {
            responseObject.addProperty("message", "Yor Full Name Field Can Not Be Empty Man !");
        } else if (email.isEmpty()) {
            responseObject.addProperty("message", "Your Email Field Can Not Be Empty !");
        } else if (!Util.isEmailValid(email)) {
            responseObject.addProperty("message", "Your Email Was Not Valid!");
        } else if (password.isEmpty()) {
            responseObject.addProperty("message", "Your Password Field Can Not Be Empty !");
        } else if (!Util.ispasswordValid(password)) {
            responseObject.addProperty("message", "❌ Password is invalid!\nPassword must have:\n- Min 8 characters\n- At least 1 uppercase and 1 lowercase letter\n- At least 1 digit\n- At least 1 special character (@#$%^&+=)");
        } else {
            try {
                register(request, fullName, email, password, responseObject);
            } catch (RuntimeException e) {
                e.printStackTrace();
                responseObject.addProperty("status", false);
                responseObject.addProperty("message", "Could not create your account. Try again shortly.");
            }
        }

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(gson.toJson(responseObject));
    }

    private void register(HttpServletRequest request, String fullName, String email, String password, JsonObject out) {
        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            Long count = (Long) s.createQuery("select count(u.id) from User u where lower(u.email) = :e")
                    .setParameter("e", email)
                    .uniqueResult();

            if (count != null && count > 0) {
                out.addProperty("message", "User with this Email  already registered!");
                return;
            }

            String code = Util.generateCode();

            User u = new User();
            u.setFullName(fullName);
            u.setEmail(email);
            u.setPassword(PasswordUtil.hash(password));
            u.setDate(new Date());
            boolean demo = DemoMode.isOn();      // the free host cannot send email
            u.setVerification(demo ? "verified" : code);
            u.setVerificationExpires(demo ? null : Util.newCodeExpiry());

            Transaction tr = s.beginTransaction();
            try {
                s.save(u);
                tr.commit();
            } catch (RuntimeException e) {
                tr.rollback();
                throw e;
            }

            if (demo) {
                out.addProperty("status", true);
                out.addProperty("verified", true);
                out.addProperty("message", "Account created. You can sign in now.");
                return;
            }

            VerificationMail.sendAsync(email, code);

            request.getSession().setAttribute("email", email);
            out.addProperty("status", true);
            out.addProperty("message", "Resgistration Successs !  Please Check Your Email For The Verification Code !");
        } finally {
            s.close();
        }
    }

    private static String str(JsonObject o, String key) {
        return o != null && o.has(key) && !o.get(key).isJsonNull() ? o.get(key).getAsString().trim() : "";
    }
}