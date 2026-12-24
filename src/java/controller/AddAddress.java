package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Address;
import hibernate.HibernateUtil;
import hibernate.User;
import java.io.IOException;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.DemoMode;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/** Saves a delivery address for the signed-in customer. */
@WebServlet(name = "AddAddress", urlPatterns = {"/AddAddress"})
public class AddAddress extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        Gson gson = new Gson();
        JsonObject out = new JsonObject();
        out.addProperty("status", false);

        User user = (User) request.getSession().getAttribute("user");
        String fullName = trim(request.getParameter("fullName"));
        String phone = trim(request.getParameter("phone"));
        String line1 = trim(request.getParameter("line1"));
        String line2 = trim(request.getParameter("line2"));
        String city = trim(request.getParameter("city"));
        String postalCode = trim(request.getParameter("postalCode"));
        boolean makeDefault = "true".equalsIgnoreCase(request.getParameter("isDefault"));

        if (user == null) {
            out.addProperty("message", "Sign in to save an address.");
        } else if (DemoMode.isDemoCustomer(user)) {
            out.addProperty("message", "The demo account uses a sample address. Create your own account to add one.");
        } else if (fullName.isEmpty() || phone.isEmpty() || line1.isEmpty()
                || city.isEmpty() || postalCode.isEmpty()) {
            out.addProperty("message", "Fill in the name, phone, address, city and postcode.");
        } else {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                @SuppressWarnings("unchecked")
                List<Address> existing = s.createCriteria(Address.class)
                        .add(Restrictions.eq("user", user))
                        .list();

                // The first address saved becomes the default automatically.
                boolean isDefault = makeDefault || existing.isEmpty();
                if (isDefault) {
                    for (Address a : existing) {
                        if (a.isIsDefault()) {
                            a.setIsDefault(false);
                            s.update(a);
                        }
                    }
                }

                Address addr = new Address();
                addr.setUser(user);
                addr.setFullName(fullName);
                addr.setPhone(phone);
                addr.setLine1(line1);
                addr.setLine2(line2.isEmpty() ? null : line2);
                addr.setCity(city);
                addr.setPostalCode(postalCode);
                addr.setIsDefault(isDefault);

                int id = (int) s.save(addr);
                tx.commit();

                out.addProperty("addressId", id);
                out.addProperty("status", true);
                out.addProperty("message", "Address saved.");
            } catch (RuntimeException e) {
                if (tx.isActive()) {
                    tx.rollback();
                }
                out.addProperty("message", "Could not save that address.");
            } finally {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(out));
    }

    private static String trim(String v) {
        return v == null ? "" : v.trim();
    }
}
