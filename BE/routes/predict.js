const express = require("express");

const router = express.Router();

const { predict, getHistory } = require("../controllers/predictController");

router.post("/", predict);

router.get("/history", getHistory);

module.exports = router;
