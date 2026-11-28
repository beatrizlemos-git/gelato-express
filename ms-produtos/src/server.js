require("dotenv").config();

const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");
const produtosRoutes = require("./routes/produtos");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    sistema: "Gelato Express",
    servico: "Microserviço de Produtos",
    status: "online"
  });
});

app.use("/produtos", produtosRoutes);

const PORT = process.env.PORT || 3001;

async function iniciar() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Banco de dados de produtos conectado e sincronizado.");

    app.listen(PORT, () => {
      console.log(`Microserviço de Produtos rodando em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error);
  }
}

iniciar();
