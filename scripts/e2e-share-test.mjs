/**
 * 端到端验证脚本：模拟真实用户走完 分享 → 读取 全链路
 * 目标：https://scivckzpqfyacyriemsn.supabase.co/functions/v1/tree-share
 */
import crypto from 'node:crypto';

const REF = 'scivckzpqfyacyriemsn';
const KEY = 'sb_publishable_xUHR0bOJpQCcjdiLkr4xGQ_r3hH744G';
const URL = `https://${REF}.supabase.co/functions/v1/tree-share`;

const hex = (b) => Buffer.from(b).toString('hex');
const sha256 = (data) => hex(crypto.createHash('sha256').update(data).digest());
const uuid = () => crypto.randomUUID();
const secret = () => hex(crypto.randomBytes(32));

async function call(body) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: KEY },
    body: JSON.stringify({ protocolVersion: 1, ...body }),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { status: res.status, json };
}

const browserId = uuid();
const browserKey = secret();
const shareId = uuid();
const managementKey = secret();

console.log('=== 准备 ===');
console.log('browserId :', browserId);
console.log('shareId   :', shareId);

// 造一张真实的 JPEG（1x1 红点，base64）
const JPEG_B64 =
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
const jpegBuf = Buffer.from(JPEG_B64, 'base64');
const fileId = 'photo-1';
const fileSha = sha256(jpegBuf);
const dataUrl = 'data:image/jpeg;base64,' + JPEG_B64;

const manifest = {
  greeting: '新婚快乐',
  blessing: { to: '致最爱的你', lines: ['我们结婚啦'] },
  themeId: 'weddingRed',
  photos: [{ fileId }],
  files: [{ fileId, bytes: jpegBuf.length, sha256: fileSha }],
};

console.log('\n=== 1) quota（配额查询）===');
let r = await call({ action: 'quota', browserId, browserKey });
console.log(r.status, JSON.stringify(r.json));

console.log('\n=== 2) begin（开启上传会话）===');
r = await call({ action: 'begin', browserId, browserKey, shareId, managementKey, manifest });
console.log(r.status, JSON.stringify(r.json));

console.log('\n=== 3) upload（上传照片到私有桶）===');
r = await call({ action: 'upload', browserId, browserKey, shareId, managementKey, fileId, dataUrl });
console.log(r.status, JSON.stringify(r.json));

console.log('\n=== 4) finish（发布分享）===');
r = await call({ action: 'finish', browserId, browserKey, shareId, managementKey });
console.log(r.status, JSON.stringify(r.json));

console.log('\n=== 5) read（读取分享内容，应返回带照片URL的快照）===');
r = await call({ action: 'read', shareId });
console.log(r.status, JSON.stringify(r.json, null, 2).slice(0, 900));

console.log('\n=== 6) list（列出我的分享）===');
r = await call({ action: 'list', browserId, browserKey });
console.log(r.status, JSON.stringify(r.json).slice(0, 500));

console.log('\n=== 7) revoke（撤销分享，验证清理）===');
r = await call({ action: 'revoke', browserId, browserKey, shareId });
console.log(r.status, JSON.stringify(r.json));

console.log('\n=== 8) read after revoke（应失效）===');
r = await call({ action: 'read', shareId });
console.log(r.status, JSON.stringify(r.json));
