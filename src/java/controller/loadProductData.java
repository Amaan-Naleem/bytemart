/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.HibernateUtil;
import hibernate.Brand;
import hibernate.Category;
import hibernate.Color;
import hibernate.Condition;
import hibernate.Model;
import hibernate.Size;
import hibernate.Status;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.SessionFactory;

/**
 *
 * @author Amaan
 */
@WebServlet(name = "loadProductData", urlPatterns = {"/loadProductData"})
public class loadProductData extends HttpServlet {
    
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
        
             //get status
            Criteria c7 = s.createCriteria(Status.class);
            List<Status> statusList = c7.list();
            //get Status
            Gson gson = new Gson();
        
            responseObject.addProperty("status", true);
        
            responseObject.add("brandList", gson.toJsonTree(brandList));
            responseObject.add("categoryList", gson.toJsonTree(categoryList));
            responseObject.add("modelList", gson.toJsonTree(modelList));
            responseObject.add("colorList", gson.toJsonTree(colorList));
            responseObject.add("conditionList", gson.toJsonTree(conditionList));
            responseObject.add("sizeList", gson.toJsonTree(sizeList));
            responseObject.add("statusList", gson.toJsonTree(statusList));
            response.setContentType("application/json");
            response.getWriter().write(gson.toJson(responseObject));
        } finally {
            s.close();
        }
    }
    
}
