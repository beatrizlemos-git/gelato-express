"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("pedidos", {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true
            },
            produtoId: {
                type: Sequelize.UUID,
                allowNull: false
            },
            nomeProduto: {
                type: Sequelize.STRING(150),
                allowNull: false
            },
            precoUnitario: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            quantidade: {
                type: Sequelize.INTEGER,
                allowNull: false
            },
            valorTotal: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            dataPedido: {
                type: Sequelize.DATE,
                allowNull: false
            },
            status: {
                type: Sequelize.ENUM("REALIZADO", "CANCELADO"),
                allowNull: false,
                defaultValue: "REALIZADO"
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("pedidos");
    }
};
