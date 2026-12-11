//
//package hibernate;
//
//import java.io.Serializable;
//import java.util.Date;
//import javax.persistence.Column;
//import javax.persistence.Entity;
//import javax.persistence.GeneratedValue;
//import javax.persistence.GenerationType;
//import javax.persistence.Id;
//import javax.persistence.Table;
//
//@Entity
//@Table(name = "user")
//public class User implements Serializable {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    @Column(name = "id")
//    private Long id;  // Fixed: use Long instead of javax.ejb.Init
//
//    @Column(name = "full_name", length = 45, nullable = false)
//    private String fullName;
//
//    @Column(name = "email", length = 45, nullable = false)
//    private String email;
//
//    @Column(name = "password", length = 45, nullable = false)
//    private String password;
//
//    @Column(name = "verification", length = 45, nullable = false)
//    private String verification;
//
//    @Column(name = "created_at", nullable = false)
//    private Date date;
//
//    // Getters and Setters
//    public Long getId() {
//        return id;
//    }
//
//    public void setId(Long id) {
//        this.id = id;
//    }
//
//    public String getFullName() {
//        return fullName;
//    }
//
//    public void setFullName(String fullName) {
//        this.fullName = fullName;
//    }
//
//    public String getEmail() {
//        return email;
//    }
//
//    public void setEmail(String email) {
//        this.email = email;
//    }
//
//    public String getPassword() {
//        return password;
//    }
//
//    public void setPassword(String password) {
//        this.password = password;
//    }
//
//    public String getVerification() {
//        return verification;
//    }
//
//    public void setVerification(String verification) {
//        this.verification = verification;
//    }
//
//    public Date getDate() {
//        return date;
//    }
//
//    public void setDate(Date date) {
//        this.date = date;
//    }
//}
package hibernate;

import java.io.Serializable;
import java.util.Date;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;

@Entity
@Table(name = "user")
public class User implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "full_name", length = 45, nullable = false)
    private String fullName;

    @Column(name = "email", length = 45, nullable = false)
    private String email;

    // Stores a PBKDF2 hash (see model/PasswordUtil.java). Needs VARCHAR(255).
    @Column(name = "password", length = 255, nullable = false)
    private String password;

    // Either the 6-digit verification code, or "verified" once the account is confirmed.
    @Column(name = "verification", length = 45, nullable = false)
    private String verification;

    @Column(name = "verification_expires")
    @Temporal(TemporalType.TIMESTAMP)
    private Date verificationExpires;

    @Column(name = "created_at", nullable = false)
    private Date date;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getVerification() {
        return verification;
    }

    public void setVerification(String verification) {
        this.verification = verification;
    }

    public Date getVerificationExpires() {
        return verificationExpires;
    }

    public void setVerificationExpires(Date verificationExpires) {
        this.verificationExpires = verificationExpires;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }
}