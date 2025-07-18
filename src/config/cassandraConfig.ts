// import { Client } from "cassandra-driver";
// const path = require("path");

// let cassandraClient: Client | null = null; // Singleton variable to hold the client

// export const connectCassandraDB = async (): Promise<Client> => {
//   // If the client is already created, return it
//   if (cassandraClient) {
//     return cassandraClient;
//   }

//   try {
//     cassandraClient = new Client({
//       cloud: {
//         secureConnectBundle: path.resolve(
//           __dirname,
//           "./secure-connect/secure-connect-nexus-erp-cassandra.zip"
//         ),
//       },
//       credentials: {
//         username: process.env.CASSANDRA_USERNAME || "",
//         password: process.env.CASSANDRA_PASSWORD || "",
//       },
//       keyspace: "nexus_admin_erp",
//     });

//     // Connect to AstraDB`1
//     await cassandraClient.connect();
//     console.log("Connected to AstraDB");

//     return cassandraClient;
//   } catch (err) {
//     console.error("Error connecting to AstraDB:", err);
//     throw err;
//   }
// };
