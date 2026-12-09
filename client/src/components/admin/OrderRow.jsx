const OrderRow = ({ order, onShip }) => {
    const price = new Intl.NumberFormat("fi-FI", {
        style: "currency",
        currency: "EUR",
    }).format(Number(order.totalCents) / 100);

    return (
        <tr>
            <td>#{order.id}</td>

            <td>
                {order.firstName} {order.lastName}
            </td>

            <td>{order.email}</td>

            <td>{order.pickupOsmId}</td>

            <td>{price}</td>

            <td>{order.status}</td>

            <td>
                <button
                    type="button"
                    className="admin-table__action"
                    disabled={order.status !== "CONFIRMED"}
                    onClick={() => onShip(order.id)}
                >
                    {order.status === "CONFIRMED"
                        ? "Ship"
                        : "Shipped"}
                </button>
            </td>
        </tr>
    );
};

export default OrderRow;