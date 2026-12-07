const config = require('./config');
const { connect, measureLatency } = require('./db');
const { build } = require('./app');

async function main() {
  const connection = await connect(config.mongoUri);
  console.log(`زمن الاتصال بقاعدة البيانات: ${await measureLatency(connection)}ms لكل طلب`);
  build().listen(config.port, () => {
    const assistant = config.anthropicKey ? 'Claude' : 'وضع تجريبي';
    console.log(`وثبة تعمل على http://localhost:${config.port}  |  المساعد: ${assistant}`);
  });
}

main().catch((error) => {
  console.error('تعذّر الاتصال بقاعدة البيانات:', error.message);
  process.exit(1);
});
