import app from "./app";
import dotenv from "dotenv";
import { connectCassandraDB } from "./config/cassandraConfig";

dotenv.config();

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await connectCassandraDB();
});
