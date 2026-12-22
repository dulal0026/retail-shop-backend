
import {
  getPool,
  sql,
} from "../config/database.js";

export async function withTransaction<T>(
  operation: (
    transaction: sql.Transaction
  ) => Promise<T>
): Promise<T> {
  const pool = await getPool();

  const transaction = new sql.Transaction(pool);

  let transactionActive = false;

  transaction.on("rollback", () => {
    transactionActive = false;
  });

  try {
    await transaction.begin(
      sql.ISOLATION_LEVEL.READ_COMMITTED
    );

    transactionActive = true;

    const result = await operation(transaction);

    await transaction.commit();

    transactionActive = false;

    return result;
  } catch (error) {
    if (transactionActive) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        console.error(
          "Transaction rollback failed:",
          rollbackError
        );
      }
    }

    throw error;
  }
}
