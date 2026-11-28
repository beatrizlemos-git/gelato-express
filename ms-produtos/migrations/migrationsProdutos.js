"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("produtos", {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true
            },
            nome: {
                type: Sequelize.STRING(150),
                allowNull: false
            },
            preco: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            descricao: {
                type: Sequelize.TEXT,
                allowNull: false
            },
            estoque: {
                type: Sequelize.INTEGER,
                allowNull: false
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
        await queryInterface.dropTable("produtos");
    }
};
