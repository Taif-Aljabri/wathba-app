// وكيل TCP يضيف تأخيرًا لمحاكاة بعد الخادم عن القاعدة: node test/lag-proxy.js 27018 27017 150
const net = require('net');
const [lp, tp, d] = [+process.argv[2], +process.argv[3], +process.argv[4] || 150];
net
  .createServer((c) => {
    const t = net.connect(tp, '127.0.0.1');
    const fwd = (a, b) => a.on('data', (x) => setTimeout(() => b.write(x), d));
    fwd(c, t);
    fwd(t, c);
    c.on('error', () => t.destroy());
    t.on('error', () => c.destroy());
    c.on('close', () => t.end());
    t.on('close', () => c.end());
  })
  .listen(lp, '127.0.0.1');
