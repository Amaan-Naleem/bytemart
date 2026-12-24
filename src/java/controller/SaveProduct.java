/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import hibernate.Admin;
import hibernate.Brand;
import hibernate.Category;
import hibernate.Color;
import hibernate.Condition;
import hibernate.HibernateUtil;
import hibernate.Model;
import hibernate.Product;
import hibernate.Size;
import hibernate.Configuration;
import hibernate.Specification;
import hibernate.Status;

import hibernate.User;
import java.io.File;
import java.io.IOException;
import java.io.PrintWriter;
import static java.lang.Integer.parseInt;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.Date;

import javax.servlet.ServletException;
import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.Part;
import model.DemoMode;
import model.ProductImages;
import model.Util;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author Amaan
 */
@MultipartConfig
@WebServlet(name = "SaveProduct", urlPatterns = {"/SaveProduct"})
public class SaveProduct extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseObject = new JsonObject();
        responseObject.addProperty("status", false);

        String brandId = request.getParameter("brandId");
        String modelId = request.getParameter("modelId");
        String title = request.getParameter("title");
        String price = request.getParameter("price");
        String categoryId = request.getParameter("categoryId");
        String description = request.getParameter("description");
        String conditionId = request.getParameter("condition");
        String colorId = request.getParameter("colorId");
        String qty = request.getParameter("qty");
        String sizeId = request.getParameter("sizeId");
        String configurationId = request.getParameter("configurationId");
        String statusId = request.getParameter("status");

        // Specification rows arrive as parallel arrays: specKey[i] / specValue[i].
        String[] specKeys = request.getParameterValues("specKey");
        String[] specValues = request.getParameterValues("specValue");

        Part part1 = request.getPart("image1");
        Part part2 = request.getPart("image2");
        Part part3 = request.getPart("image3");

        Session s = HibernateUtil.getSessionFactory().openSession();
        try {
            Admin admin = (Admin) request.getSession().getAttribute("admin");
            if (admin == null) {
                responseObject.addProperty("message", "Sign in as staff to add products.");
            } else if (DemoMode.isDemoStaff(admin)) {
                responseObject.addProperty("message", "The demo staff account is read-only.");
            } else if (title == null || title.trim().isEmpty()) {
                responseObject.addProperty("message", "Please enter a product name !");
            } else if (title.length() > 45) {
                responseObject.addProperty("message", "Name too long (max 45) !");
            } else if (description == null || description.trim().isEmpty()) {
                responseObject.addProperty("message", "Please enter a description !");
            } else if (description.length() > 200) {
                responseObject.addProperty("message", "Description too long (max 200) !");
            } else if (price == null || !price.matches("^\\d+(\\.\\d+)?$") || Double.parseDouble(price) <= 0) {
                responseObject.addProperty("message", "Invalid price !");
            } else if (categoryId == null || !Util.isInteger(categoryId)) {
                responseObject.addProperty("message", "Please select a category !");
            } else if (brandId == null || !Util.isInteger(brandId) || Integer.parseInt(brandId) == 0) {
                responseObject.addProperty("message", "Please select a brand !");
            } else if (modelId == null || !Util.isInteger(modelId) || Integer.parseInt(modelId) == 0) {
                responseObject.addProperty("message", "Please select a model !");
            } else if (conditionId == null || !Util.isInteger(conditionId)) {
                responseObject.addProperty("message", "Please select a badge !");
            } else if (colorId == null || !Util.isInteger(colorId)) {
                responseObject.addProperty("message", "Please select a color !");
            } else if (sizeId == null || !Util.isInteger(sizeId)) {
                responseObject.addProperty("message", "Please select a size !");
            } else if (configurationId == null || !Util.isInteger(configurationId)) {
                responseObject.addProperty("message", "Please select a configuration !");
            } else if (statusId == null || !Util.isInteger(statusId)) {
                responseObject.addProperty("message", "Please select a status !");
            } else if (qty == null || !Util.isInteger(qty)) {
                responseObject.addProperty("message", "Invalid quantity !");
            } else if (part1.getSubmittedFileName() == null) {
                responseObject.addProperty("message", "Product Image one is required!");

            } else if (part2.getSubmittedFileName() == null) {
                responseObject.addProperty("message", "Product Image two is required!");
            } else if (part3.getSubmittedFileName() == null) {
                responseObject.addProperty("message", "Product Image three  is required!");
            } else {

                Brand brand = (Brand) s.get(Brand.class, Integer.valueOf(brandId));
                if (brand == null) {
                    responseObject.addProperty("message", "Please select a valid Brand Name !");
                } else {

                    Model model = (Model) s.get(Model.class, Integer.parseInt(modelId));

                    if (model == null) {
                        responseObject.addProperty("message", "Please Selct valid Model Name!");
                    } else {
                        Category category = (Category) s.get(Category.class, Integer.valueOf(categoryId));
                        if (category == null) {
                            responseObject.addProperty("message", "Please Select Category!");
                        } else {
                            if (model.getBrand().getIdl() != brand.getIdl()) {
                                responseObject.addProperty("message", "Please Select A Suitable Model !");
                            } else {
                                Size size = (Size) s.get(Size.class, Integer.valueOf(sizeId));
                                if (size == null) {
                                    responseObject.addProperty("message", "Please Select Valid Size!");
                                } else {
                                    Color color = (Color) s.get(Color.class, Integer.valueOf(colorId));
                                    Configuration configuration = (Configuration) s.get(Configuration.class, Integer.valueOf(configurationId));
                                    if (configuration == null) {
                                        responseObject.addProperty("message", "Please Select Valid Configuration!");
                                    } else if (color == null) {
                                        responseObject.addProperty("message", "Please Select Color !");
                                    } else {
                                        Condition condition = (Condition) s.get(Condition.class, Integer.valueOf(conditionId));
                                        if (condition == null) {
                                            responseObject.addProperty("message", "Please select the project condition!");
                                        } else {
                                            Status status = (Status) s.get(Status.class, Integer.valueOf(statusId));
                                            if (status == null) {
                                                responseObject.addProperty("message", "Please Selct Product Status !");
                                            } else {
                                                Product p = new Product();
                                                p.setModel(model);
                                                p.setName(title);
                                                p.setDescription(description);
                                                p.setColor(color);
                                                p.setPrice(Double.parseDouble(price));
                                                p.setQty(qty);
                                                p.setCategory(category);
                                                p.setCondition(condition);
                                                p.setBrand(brand);

                                                // product.user_id is required: catalogue items belong to the first account
                                                User user = (User) s.createCriteria(User.class)
                                                        .addOrder(org.hibernate.criterion.Order.asc("id"))
                                                        .setMaxResults(1).uniqueResult();
                                                p.setUser(user);
                                                p.setCreated_at(new Date());
                                                p.setSize(size);
                                                p.setConfiguration(configuration);
                                                p.setStatus(status);

                                                Transaction tx = s.beginTransaction();
                                                int id = (int) s.save(p);

                                                // Spec rows save with the product, so a product
                                                // never lands with half its specification.
                                                if (specKeys != null && specValues != null) {
                                                    int order = 1;
                                                    for (int i = 0; i < specKeys.length && i < specValues.length; i++) {
                                                        String key = specKeys[i] == null ? "" : specKeys[i].trim();
                                                        String value = specValues[i] == null ? "" : specValues[i].trim();
                                                        if (key.isEmpty() || value.isEmpty()) {
                                                            continue;
                                                        }
                                                        Specification spec = new Specification();
                                                        spec.setProduct(p);
                                                        spec.setKey(key);
                                                        spec.setValue(value);
                                                        spec.setSortOrder(order++);
                                                        s.save(spec);
                                                    }
                                                }

                                                tx.commit();

                                                // Save into the deployed folder (served now) and the
                                                // source web/product-images folder (survives a rebuild).
                                                java.util.List<File> folders = ProductImages.targetDirs(getServletContext(), id);
                                                if (folders.isEmpty()) {
                                                    throw new IOException("No writable product-images folder");
                                                }
                                                File first = folders.get(0);
                                                Files.copy(part1.getInputStream(), new File(first, "Front View.png").toPath(), StandardCopyOption.REPLACE_EXISTING);
                                                Files.copy(part2.getInputStream(), new File(first, "Back View.png").toPath(), StandardCopyOption.REPLACE_EXISTING);
                                                Files.copy(part3.getInputStream(), new File(first, "Side View.png").toPath(), StandardCopyOption.REPLACE_EXISTING);
                                                for (int f = 1; f < folders.size(); f++) {
                                                    for (String name : new String[]{"Front View.png", "Back View.png", "Side View.png"}) {
                                                        Files.copy(new File(first, name).toPath(), new File(folders.get(f), name).toPath(), StandardCopyOption.REPLACE_EXISTING);
                                                    }
                                                }

                                                responseObject.addProperty("status", true);
                                                responseObject.addProperty("message", "Product added successfully");
                                            }
                                        }
                                    }
                                }

                            }
                        }
                    }

                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            responseObject.addProperty("status", false);
            responseObject.addProperty("message", "Could not save that product.");
        } finally {
            if (s != null) {
                s.close();
            }
        }

        response.setContentType("application/json");
        response.getWriter().write(gson.toJson(responseObject));
    }

}