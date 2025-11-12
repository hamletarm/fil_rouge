const express = require("express");

const { signUp, signIn, logout, signin2, getSignUpPage } = require("../controller/auth.controller.js"); 
const router = express.Router();


router.get("/signup", getSignUpPage); 
router.post("/signup", signUp); 
router.get("/signin", signin2);
router.post("/signin", signIn);
router.get("/logout", logout);

module.exports = router;