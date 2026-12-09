const ProductRow = ({ product, onEdit, onDelete, onActiveChange }) => {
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
          aria-label={`Variant active: ${product.name} ${product.sku}`}
          onChange={(event) =>
            onActiveChange(product.variantId, event.target.checked)
          }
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

      <td>
        <button
          type="button"
          className="admin-table__action"
          onClick={() => onEdit(product)}
        >
          Edit
        </button>

        <button
          type="button"
          className="admin-table__action"
          onClick={() => onDelete(product)}
        >
          Delete
        </button>
      </td>
    </tr>
  );
};

export default ProductRow;
