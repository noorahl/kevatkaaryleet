import express from "express";
import router from "./index.js";
import cors from "cors";
import { errorHandler } from "./middlewares/error-handlers.js";
const hostname = "127.0.0.1";
const port = 3000;
const app = express();

app.use(cors());

app.use(express.static("public"));

app.use(express.json());

// Ohjataan kaikki /api/v1/-alkuiset pyynnöt apin router middlewarelle (api/index.js)
app.use("/api/v1", router);

app.use(errorHandler);

// käynnistään HTTP-palvelimen kuuntelemaan porttia
app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
