const express = require("express");
const multer = require("multer");

const { handleErrors, requireAdminAuth } = require("./middlewares");
const productsRepo = require("../../repositories/products");
const newProductsTemplate = require("../../views/admin/products/newproduct");
const productsIndexTemplate = require("../../views/admin/products/productsindex");
const editProductsTemplate = require("../../views/admin/products/editproduct");
const { requireTitle, requirePrice } = require("./validators");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

//listing diff. products to admin
router.get("/admin/products", requireAdminAuth, async (req, res) => {
  const products = await productsRepo.getAll();
  res.send(productsIndexTemplate({ products: products }));
});

// display form
router.get("/admin/products/new", requireAdminAuth, (req, res) => {
  res.send(newProductsTemplate({}));
});

// will deal with actual form submission
router.post(
  "/admin/products/new",
  requireAdminAuth,
  upload.single("image"),
  [requireTitle, requirePrice],
  handleErrors(newProductsTemplate),
  async (req, res) => {
    const image = req.file.buffer.toString("base64");
    const { title, price } = req.body;
    await productsRepo.create({ title, price, image });

    res.redirect("/admin/products");
  }
);

router.get("/admin/products/:id/edit", requireAdminAuth, async (req, res) => {
  const product = await productsRepo.getOne(req.params.id);

  if (!product) {
    return res.send("Product not find");
  }

  res.send(editProductsTemplate({ product: product }));
});

// UPDATING
router.post(
  "/admin/products/:id/edit",
  requireAdminAuth,
  upload.single("image"),
  [requireTitle, requirePrice],
  handleErrors(editProductsTemplate, async (req) => {
    const product = await productsRepo.getOne(req.params.id);
    return { product: product };
  }),
  async (req, res) => {
    const changes = req.body;

    if (req.file) {
      // the new image
      changes.image = req.file.buffer.toString("base64");
    }

    // applying update
    try {
      await productsRepo.update(req.params.id, changes);
    } catch (err) {
      return res.send("Could not find item");
    }

    res.redirect("/admin/products");
  }
);

router.post(
  "/admin/products/:id/delete",
  requireAdminAuth,
  async (req, res) => {
    await productsRepo.delete(req.params.id);

    res.redirect("/admin/products");
  }
);
module.exports = router;
