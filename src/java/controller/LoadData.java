/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Brand;
import hibernate.Category;
import hibernate.Color;
import hibernate.Condition;
import hibernate.Configuration;
import hibernate.HibernateUtil;
import hibernate.Model;
import hibernate.Product;
import hibernate.Size;
import hibernate.Status;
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
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "LoadData", urlPatterns = {"/LoadData"})
public class LoadData extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        SessionFactory sf = HibernateUtil.getSessionFactory();
        Session s = sf.openSession();
        try {
            //get brandss
            Criteria c1 = s.createCriteria(Brand.class);
            List<Brand> brandList = c1.list();
            //get brands

            //get models
            Criteria c2 = s.createCriteria(Model.class);
            List<Model> modelList = c2.list();
            //get models

            // get colors
            Criteria c3 = s.createCriteria(Color.class);
            List<Color> colorList = c3.list();
            //   get colors

            // get Condition
            Criteria c4 = s.createCriteria(Condition.class);
            List<Condition> conditionList = c4.list();
            //get condition

            //get category
            Criteria c5 = s.createCriteria(Category.class);
            List<Category> categoryList = c5.list();
            //get category

            //get size
            Criteria c6 = s.createCriteria(Size.class);
            List<Size> sizeList = c6.list();
            //get size
        
            //get configuration
            Criteria c9 = s.createCriteria(Configuration.class);
            c9.addOrder(Order.asc("id"));
            List<Configuration> configurationList = c9.list();
            //get configuration

            //get status
            Criteria c8 = s.createCriteria(Status.class);
            List<Status> statusList = c8.list();
            //get Status

            //load product data
            Status status   = (Status) s.get(Status.class, 2);
            Criteria c7  = s.createCriteria(Product.class);
            c7.addOrder(Order.desc("id"));
            c7.add(Restrictions.eq("status", status));
        
            responseObject.addProperty("allProductCount", c7.list().size());

        
            List<Product> productList = c7.list();
            for (Product product : productList) {
                product.setUser(null);
            }
            //load product data
            Gson gson = new Gson();

            responseObject.addProperty("status", true);

            responseObject.add("brandList", gson.toJsonTree(brandList));
            responseObject.add("categoryList", gson.toJsonTree(categoryList));
            responseObject.add("modelList", gson.toJsonTree(modelList));
            responseObject.add("colorList", gson.toJsonTree(colorList));
            responseObject.add("conditionList", gson.toJsonTree(conditionList));
            responseObject.add("sizeList", gson.toJsonTree(sizeList));
            responseObject.add("configurationList", gson.toJsonTree(configurationList));
            responseObject.add("statusList", gson.toJsonTree(statusList));
            responseObject.addProperty("allProductCount", productList.size());
            responseObject.add("productList", gson.toJsonTree(productList));
            responseObject.addProperty("status", true);
        
            String toJson = gson.toJson(responseObject);
            response.setContentType("application/json");
            response.getWriter().write(gson.toJson(responseObject));
        } finally {
            s.close();
        }
    }

}