# Page snapshot at failure

```yml
- banner:
  - heading "Sauce Demo" [level=1]
  - link "Cart": /cart
- main:
  - article:
    - heading "Sauce Labs Backpack" [level=2]
    - paragraph: "carry.allTheThings() with the sleek, streamlined Sly Pack..."
    - text: "$29.99"
    - button "Add to Cart"
  - article:
    - heading "Sauce Labs Bike Light" [level=2]
    - button "Add to Cart"
- contentinfo:
  - text: "© 2026 Sauce Labs"
```

Notes:
- The button label changed from "Add to cart" (lowercase 'c') to "Add to Cart" (uppercase 'C').
- A role-based locator like `getByRole('button', { name: /add to cart/i })` would survive this drift.
