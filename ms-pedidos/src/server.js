require("dotenv").config();

const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");
const pedidosRoutes = require("./routes/pedidos");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    sistema: "Gelato Express",
    servico: "Microserviço de Pedidos",
    status: "online"
  });
});

app.use("/pedidos", pedidosRoutes);

const PORT = process.env.PORT || 3002;

async function iniciarServidor() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Conexão com MySQL (Pedidos) estabelecida e tabelas sincronizadas.");

    app.listen(PORT, () => {
      console.log(`Microserviço de Pedidos rodando em http://localhost:${PORT}`);
    });
  } catch (erro) {
    console.error("Erro ao conectar ao MySQL:", erro);
  }
}

iniciarServidor();
