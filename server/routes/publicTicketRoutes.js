const express = require("express");
const router = express.Router();

const {
  submitCustomerQuery,
} = require("../controllers/publicTicketController");

router.post("/submit", submitCustomerQuery);

module.exports = router;