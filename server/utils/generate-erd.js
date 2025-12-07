const { SequelizeToJsonSchemaManager } = require('sequelize-to-json-schemas');
const fs = require('fs');
const path = require('path');

const sequelize = require('../models/models');
require('../models/models');

const manager = new SequelizeToJsonSchemaManager();
const schema = manager.getJsonSchemaFromSequelize(sequelize);

fs.writeFileSync(
    path.join(__dirname, 'db-schema.json'),
    JSON.stringify(schema, null, 2)
);

console.log('Schema JSON успішно згенеровано: db-schema.json');