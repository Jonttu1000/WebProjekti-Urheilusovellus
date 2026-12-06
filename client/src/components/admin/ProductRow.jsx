
const ProductRow = ({ product }) => {
    //From cents to euros and format as currency
  const price = new Intl.NumberFormat("fi-FI", {
    style: "currency",
    currency: "EUR",
  }).format(Number(product.priceCents) / 100);

  return (
    <tr>
      <td>{product.name}</td>

      <td>{product.sku}</td>

      <td>{price}</td>

      <td>
        <input
          type="checkbox"
          checked={Number(product.isActive) === 1}
          aria-label={`Active: ${product.name}`}
          readOnly
          title="Active/Inactive status cannot be changed yet"
        />
      </td>

      <td>
        <button
          type="button"
          className="admin-table__action"
          disabled
          title="Stock management coming soon"
        >
          Manage
        </button>
      </td>
    </tr>
  );
};

export default ProductRow;
