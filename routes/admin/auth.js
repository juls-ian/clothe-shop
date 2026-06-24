const express = require("express");

const { handleErrors } = require("./middlewares");
const { validationResult } = require("express-validator");

const usersRepo = require("../../repositories/users");
const signUpTemplate = require("../../views/admin/auth/signup");
const signInTemplate = require("../../views/admin/auth/signin");
const {
  requireEmail,
  requirePassword,
  requirePasswordConfirmation,
  requireExistingEmail,
  requireUserPassword
} = require("./validators");
const router = express.Router();

// SIGN UP ~ display form
router.get("/signup", (req, res) => {
  res.send(signUpTemplate({ req: req }));
});

// SIGN UP ~ submit form
router.post(
  "/signup",
  [requireEmail, requirePassword, requirePasswordConfirmation],
  handleErrors(signUpTemplate),
  async (req, res) => {
    const { email, password } = req.body;

    // Create a user in our user.json to represent person
    const user = await usersRepo.create({ email, password });

    // store the id of that user inside the users cookie
    req.session.IdOfUser = user.id;

    res.redirect("/admin/products");
  }
);

// SIGN OUT
router.get("/signout", (req, res) => {
  // forget info in the cookie
  req.session = null;
  res.send("You are logged out");
});

// SIGN IN ~ display form
router.get("/signin", (req, res) => {
  res.send(signInTemplate({}));
});

// SIGN IN ~ submit form
router.post(
  "/signin",
  [requireExistingEmail, requireUserPassword],
  handleErrors(signInTemplate),
  async (req, res) => {
    // all our form data is contained in req.body
    const { email, password } = req.body;

    const user = await usersRepo.getOneBy({ email });

    req.session.IdOfUser = user.id;

    console.log(password);
    res.redirect("admin/products");
  }
);

module.exports = router;
