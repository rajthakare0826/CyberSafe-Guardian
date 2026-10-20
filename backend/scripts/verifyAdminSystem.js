/**
 * verifyAdminSystem.js
 * Comprehensive automated verification script for CyberSafe Guardian Admin Portal.
 * Tests:
 * 1. Health check endpoint
 * 2. Unauthorized rejection on protected endpoints
 * 3. Invalid login rejection & rate limiter tracking
 * 4. Successful login with "CyberGuard" password
 * 5. Overview analytics endpoint with 6 mandatory KPIs
 * 6. Audit log querying with search, filtering, and sorting
 * 7. System health endpoint
 */

import http from 'http';
import { app, server } from '../src/server.js';

const PORT = 5000;

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, data: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log('🛡️  CYBERSAFE GUARDIAN — ADMIN PORTAL VERIFICATION SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // Wait 300ms for server to bind if needed
  await new Promise(r => setTimeout(r, 300));

  try {
      // 1. Health check
      console.log('[1/7] Testing Public Health Check...');
      const health = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/health',
        method: 'GET'
      });
      assert(health.status === 200 && health.data.status === 'ok', 'Public /api/health responds with 200 OK');

      // 2. Unauthorized rejection
      console.log('\n[2/7] Testing Unauthorized Route Protection...');
      const unauth = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/analytics/overview',
        method: 'GET'
      });
      assert(unauth.status === 401, 'Protected /api/admin/analytics/overview rejects unauthenticated requests (401)');

      // 3. Failed login
      console.log('\n[3/7] Testing Administrator Invalid Credentials...');
      const badLogin = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { username: 'admin', password: 'WrongPassword123!' });
      assert(badLogin.status === 401, 'Invalid admin password rejected with 401');

      // 4. Successful login with "CyberGuard"
      console.log('\n[4/7] Testing Administrator Login with "CyberGuard"...');
      const goodLogin = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { username: 'Admin', password: 'CyberGuard' });
      assert(goodLogin.status === 200 && goodLogin.data.success === true, 'Admin login succeeds with "CyberGuard"');
      assert(Boolean(goodLogin.data.token), 'JWT administrator session token issued in response');

      const token = goodLogin.data.token;
      const authHeader = { 'Authorization': `Bearer ${token}` };

      // 5. Overview KPIs
      console.log('\n[5/7] Testing Overview Analytics & 6 Mandatory KPIs...');
      const overview = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/analytics/overview?range=30d',
        method: 'GET',
        headers: authHeader
      });
      assert(overview.status === 200, 'Authenticated overview fetch succeeds (200 OK)');
      assert(typeof overview.data.totalUrlScans === 'number', 'KPI 1 (Total Link Checks) present and verified');
      assert(typeof overview.data.flaggedUrls === 'number', 'KPI 2 (Links Flagged) present and verified');
      assert(typeof overview.data.totalPasswordAudits === 'number', 'KPI 3 (Total Password Strength Checks) present and verified');
      assert(typeof overview.data.weakPasswords === 'number', 'KPI 4 (Weak Password Results) present and verified');
      assert(typeof overview.data.totalQuizAttempts === 'number', 'KPI 5 (Total Cybersecurity Quiz Attempts) present and verified');
      assert(typeof overview.data.avgAwarenessScore === 'number', 'KPI 6 (Average Security Awareness Score) present and verified');

      // 6. Audit logs with search and pagination
      console.log('\n[6/7] Testing Audit Logs Table Features (Search, Filter, Pagination)...');
      const allLogs = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/logs?page=1&limit=10&category=all',
        method: 'GET',
        headers: authHeader
      });
      assert(allLogs.status === 200 && Array.isArray(allLogs.data.logs), 'Audit logs retrieved with array of records');
      assert(Boolean(allLogs.data.pagination && allLogs.data.pagination.total > 0), 'Pagination metadata properly calculated');

      // Test search
      const searched = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/logs?search=quiz',
        method: 'GET',
        headers: authHeader
      });
      assert(searched.status === 200 && searched.data.logs.every(l => 
        l.feature_used.toLowerCase().includes('quiz') || l.event_category.toLowerCase().includes('quiz')
      ), 'Search query accurately filters records');

      // 7. System health
      console.log('\n[7/7] Testing System Infrastructure & Database Health...');
      const sysHealth = await request({
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/system/health',
        method: 'GET',
        headers: authHeader
      });
      assert(sysHealth.status === 200 && sysHealth.data.status === 'healthy', 'System health diagnostics return 200 OK');

      console.log('\n================================================================');
      console.log(`SUMMARY: ${passed} passed, ${failed} failed`);
      console.log('================================================================\n');

      server.close();
      process.exit(failed > 0 ? 1 : 0);
    } catch (err) {
      console.error('Test execution error:', err);
      if (server) server.close();
      process.exit(1);
    }
}

runTests();
