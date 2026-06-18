import { MigrationInterface, QueryRunner } from "typeorm";

export class RestauranteWorkflow1781741000000 implements MigrationInterface {
    name = 'RestauranteWorkflow1781741000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`mesas\` ADD \`status_mesa\` varchar(20) NOT NULL DEFAULT 'DISPONIVEL'`);
        await queryRunner.query(`ALTER TABLE \`comandas\` ADD \`status_comanda\` varchar(20) NOT NULL DEFAULT 'ABERTA'`);
        await queryRunner.query(`ALTER TABLE \`comandasItens\` ADD \`status_preparo\` varchar(20) NOT NULL DEFAULT 'A_PREPARAR'`);

        await queryRunner.query(`INSERT INTO \`mesas\` (\`id\`, \`qtd_cadeiras\`, \`status\`, \`status_mesa\`) VALUES
            (1, 2, 1, 'DISPONIVEL'),
            (2, 4, 0, 'OCUPADA'),
            (3, 6, 0, 'OCUPADA'),
            (4, 4, 1, 'DISPONIVEL'),
            (5, 8, 0, 'OCUPADA'),
            (6, 2, 1, 'DISPONIVEL'),
            (7, 4, 1, 'DISPONIVEL'),
            (8, 6, 1, 'DISPONIVEL'),
            (9, 4, 1, 'DISPONIVEL'),
            (10, 2, 1, 'DISPONIVEL'),
            (11, 8, 1, 'DISPONIVEL'),
            (12, 6, 0, 'INATIVA')
            ON DUPLICATE KEY UPDATE
              \`qtd_cadeiras\` = VALUES(\`qtd_cadeiras\`),
              \`status\` = VALUES(\`status\`),
              \`status_mesa\` = VALUES(\`status_mesa\`)`);

        await queryRunner.query(`INSERT INTO \`comandas\` (\`id\`, \`id_mesa\`, \`obs_comanda\`, \`status_comanda\`) VALUES
            (7, 2, 'Pedido balcão - almoço rápido', 'ABERTA'),
            (8, 3, 'Mesa família - prioridade bebidas', 'EM_PREPARO'),
            (9, 5, 'Mesa grande - conferir sobremesas', 'ABERTA')
            ON DUPLICATE KEY UPDATE
              \`id_mesa\` = VALUES(\`id_mesa\`),
              \`obs_comanda\` = VALUES(\`obs_comanda\`),
              \`status_comanda\` = VALUES(\`status_comanda\`)`);

        await queryRunner.query(`ALTER TABLE \`comandas\` AUTO_INCREMENT = 10`);

        await queryRunner.query(`INSERT INTO \`comandasItens\` (\`id_comanda\`, \`id_produto\`, \`qtd_item\`, \`valor_venda\`, \`statusPg\`, \`statusEntrega\`, \`status_preparo\`) VALUES
            (7, 1, 2, 4.50, 0, 0, 'A_PREPARAR'),
            (7, 18, 2, 4.50, 0, 0, 'A_PREPARAR'),
            (8, 5, 2, 9.90, 0, 0, 'EM_PREPARO'),
            (8, 33, 1, 14.00, 0, 0, 'EM_PREPARO'),
            (8, 12, 3, 8.50, 0, 1, 'ENTREGUE'),
            (9, 47, 2, 24.90, 0, 0, 'A_PREPARAR'),
            (9, 49, 2, 17.90, 0, 0, 'EM_PREPARO')
            ON DUPLICATE KEY UPDATE
              \`qtd_item\` = VALUES(\`qtd_item\`),
              \`valor_venda\` = VALUES(\`valor_venda\`),
              \`statusPg\` = VALUES(\`statusPg\`),
              \`statusEntrega\` = VALUES(\`statusEntrega\`),
              \`status_preparo\` = VALUES(\`status_preparo\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM \`comandasItens\` WHERE \`id_comanda\` IN (7, 8, 9)`);
        await queryRunner.query(`DELETE FROM \`comandas\` WHERE \`id\` IN (7, 8, 9)`);
        await queryRunner.query(`DELETE FROM \`mesas\` WHERE \`id\` BETWEEN 1 AND 12`);
        await queryRunner.query(`ALTER TABLE \`comandasItens\` DROP COLUMN \`status_preparo\``);
        await queryRunner.query(`ALTER TABLE \`comandas\` DROP COLUMN \`status_comanda\``);
        await queryRunner.query(`ALTER TABLE \`mesas\` DROP COLUMN \`status_mesa\``);
    }
}
