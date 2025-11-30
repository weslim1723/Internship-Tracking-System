// server/test-router.js
const express = require("express");
const app = express();

const router = express.Router();
router.get("/ping", (req, res) => res.send("pong"));

app.use("/test", router);

app.listen(4000, () => console.log("Test server listening on 4000"));
