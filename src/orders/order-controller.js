import { saveOrderToHistory, updateOrderStatus } from "./order-model";

const postToOrderHistory = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { statusId } = req.body;

    await saveOrderToHistory(orderId, statusId);

    res.status(201).json({ message: "Order saved successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Order saving failed." });
  }
};

const putOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { statusId } = req.body;

    await updateOrderStatus(orderId, statusId);

    res.status(201).json({ message: "Order updated successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Order updating failed." });
  }
};

export { postToOrderHistory, putOrderStatus };
