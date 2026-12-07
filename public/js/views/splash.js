import { logo } from '../components.js';

export const splash = {
  async render() {
    return `
      <div style="min-height:100dvh;background:radial-gradient(circle at 50% 42%,#2B3F63 0%,#1B263B 58%,#121B2B 100%);
                  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
        ${logo(155, 170)}
        <div style="font-size:54px;font-weight:700;color:#fff;line-height:1.1">وثبة</div>
        <div style="font-size:14px;letter-spacing:.28em;color:#D8E6F2;direction:ltr">WATHBA</div>
      </div>`;
  }
};
