const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Pedido = sequelize.define(
    "Pedido",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        produtoId: {
            type: DataTypes.UUID,
            allowNull: false
        },
        nomeProduto: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        precoUnitario: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        quantidade: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        valorTotal: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false
        },
        dataPedido: {
            type: DataTypes.DATE,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM("REALIZADO", "CANCELADO"),
            allowNull: false,
            defaultValue: "REALIZADO"
        }
    },
    {
        tableName: "pedidos"
    }
);

module.exports = Pedido;
