import Inventory from "../module/inventory.model.js";

const checkAndReduceInventory = async (userReq) => {
  const deducted = [];

  try {
    for (const item of userReq) {
      const { medicineID,  manufacturingDate, expiryDate,  quantity } = item;
      const qty = Number(quantity);

      if (!quantity || quantity <= 0) throw new Error("Invalid quantity");

      // checks stock and deducts in one atomic step
      const doc = await Inventory.updateOne(
        {
          medicineId: medicineID,
          manufacturingDate:manufacturingDate,
          expiryDate: expiryDate,
          quantity: { $gte: quantity },
        },
        { $inc: { quantity: -quantity } },
        { new: true }
      );

      if (!doc) {
        throw new Error(`Medicine ${medicineID}: not found or not enough stock`);
      }

      deducted.push({ id: doc._id, quantity });
    }

    return deducted;
  } catch (error) {
    // undo earlier deductions if any item failed
    for (const d of deducted) {
      await Inventory.updateOne({ _id: d.id }, { $inc: { quantity: d.quantity } });
    }
    throw error;
  }
};

export default checkAndReduceInventory;


checkAndReduceInventory(dummyData);