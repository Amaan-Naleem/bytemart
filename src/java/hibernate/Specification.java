package hibernate;

import java.io.Serializable;
import javax.persistence.*;

/**
 * One key/value row of a product's technical specification, e.g.
 * ("Processor", "Intel Core i7-13700H") or ("Memory", "16GB DDR5-5600").
 * Specs are rows rather than columns so a new one never needs a schema change.
 */
@Entity
@Table(name = "specification")
public class Specification implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "spec_key", length = 60, nullable = false)
    private String key;

    @Column(name = "spec_value", length = 150, nullable = false)
    private String value;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public Specification() { }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
