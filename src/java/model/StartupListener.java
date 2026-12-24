package model;

import hibernate.Address;
import hibernate.Admin;
import hibernate.HibernateUtil;
import hibernate.OrderItem;
import hibernate.Orders;
import hibernate.Product;
import hibernate.User;
import java.util.Date;
import java.util.List;
import javax.servlet.ServletContextEvent;
import javax.servlet.ServletContextListener;
import javax.servlet.annotation.WebListener;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/**
 * Runs once when the app starts.
 *  - ADMIN_EMAIL + ADMIN_PASSWORD set: creates or updates that staff account (password stored hashed).
 *  - DEMO_MODE=true: creates the demo accounts and puts their cart, orders and stock back to a clean state.
 */
@WebListener
public class StartupListener implements ServletContextListener {

    private static final long DAY = 24L * 60 * 60 * 1000;

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        String email = AppConfig.get("ADMIN_EMAIL");
        String password = AppConfig.get("ADMIN_PASSWORD");
        boolean setAdmin = email != null && password != null;
        if (!setAdmin && !DemoMode.isOn()) {
            return;
        }

        try {
            Session s = HibernateUtil.getSessionFactory().openSession();
            Transaction tx = s.beginTransaction();
            try {
                if (setAdmin) {
                    saveAdmin(s, email, password, "Store", "Admin");
                }
                if (DemoMode.isOn()) {
                    saveAdmin(s, DemoMode.STAFF_EMAIL, DemoMode.PASSWORD, "Demo", "Staff");
                    resetDemo(s);
                }
                tx.commit();
            } catch (RuntimeException e) {
                tx.rollback();
                throw e;
            } finally {
                s.close();
            }
        } catch (Throwable e) {
            // the shop still starts; the log says what went wrong
            System.err.println("[Startup] Account setup failed: " + e);
        }
    }

    @Override
    public void contextDestroyed(ServletContextEvent sce) {
    }

    private static void saveAdmin(Session s, String email, String password, String first, String last) {
        Admin a = (Admin) s.createCriteria(Admin.class).add(Restrictions.eq("email", email)).setMaxResults(1).uniqueResult();
        if (a == null) {
            a = new Admin();
            a.setFirst_name(first);
            a.setLast_name(last);
            a.setEmail(email);
        }
        if (!PasswordUtil.isHashed(a.getPassword()) || !PasswordUtil.matches(password, a.getPassword())) {
            a.setPassword(PasswordUtil.hash(password));
        }
        a.setVerification_code("verified");
        s.saveOrUpdate(a);
    }

    @SuppressWarnings("unchecked")
    private static void resetDemo(Session s) {
        User u = (User) s.createCriteria(User.class)
                .add(Restrictions.eq("email", DemoMode.CUSTOMER_EMAIL)).setMaxResults(1).uniqueResult();
        if (u == null) {
            u = new User();
            u.setEmail(DemoMode.CUSTOMER_EMAIL);
            u.setDate(new Date());
        }
        u.setFullName("Demo Customer");
        if (!PasswordUtil.isHashed(u.getPassword()) || !PasswordUtil.matches(DemoMode.PASSWORD, u.getPassword())) {
            u.setPassword(PasswordUtil.hash(DemoMode.PASSWORD));
        }
        u.setVerification("verified");
        s.saveOrUpdate(u);
        s.flush();

        // clear what earlier visitors left in the shared account
        s.createSQLQuery("DELETE FROM order_item WHERE order_id IN (SELECT id FROM orders WHERE user_id = :u)")
                .setParameter("u", u.getId()).executeUpdate();
        for (String table : new String[]{"orders", "cart", "wishlist"}) {
            s.createSQLQuery("DELETE FROM " + table + " WHERE user_id = :u").setParameter("u", u.getId()).executeUpdate();
        }
        s.createSQLQuery("UPDATE product SET qty = '6' WHERE CAST(qty AS SIGNED) < 1").executeUpdate();

        List<Address> addresses = s.createCriteria(Address.class).add(Restrictions.eq("user", u)).list();
        Address address;
        if (addresses.isEmpty()) {
            address = new Address();
            address.setUser(u);
            address.setFullName("Demo Customer");
            address.setPhone("0770000000");
            address.setLine1("1 Sample Street");
            address.setCity("Colombo");
            address.setPostalCode("00100");
            address.setIsDefault(true);
            s.save(address);
        } else {
            address = addresses.get(0);
        }

        // a few sample orders, so the account page and staff panel are not empty
        String[] statuses = {"Delivered", "Shipped", "Processing", "Pending"};
        List<Product> products = s.createCriteria(Product.class)
                .add(Restrictions.eq("status.id", 2)).setMaxResults(statuses.length * 2).list();
        for (int i = 0; i < statuses.length && i < products.size(); i++) {
            Product p = products.get(products.size() - 1 - i);
            Orders o = new Orders();
            o.setUser(u);
            o.setAddress(address);
            o.setOrderStatus(statuses[i]);
            o.setPaymentMethod("Cash on Delivery");
            o.setPaymentStatus("Delivered".equals(statuses[i]) ? "Paid" : "Pending");
            double fee = p.getPrice() >= 50000 ? 0 : 850;
            o.setSubtotal(p.getPrice());
            o.setShippingFee(fee);
            o.setTotal(p.getPrice() + fee);
            o.setCreatedAt(new Date(System.currentTimeMillis() - (statuses.length - i) * 2 * DAY));
            s.save(o);

            OrderItem item = new OrderItem();
            item.setOrder(o);
            item.setProduct(p);
            item.setQty(1);
            item.setUnitPrice(p.getPrice());
            s.save(item);
        }
    }
}
