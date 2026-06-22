import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('============================================================');
  console.log('STARTING SECURITY, AUTHENTICATION & GUARDRAILS TEST SUITE');
  console.log('============================================================\n');

  // Verify backend is running
  try {
    await axios.get('http://localhost:5000/health');
    console.log('[PASS] Backend server is reachable at http://localhost:5000\n');
  } catch (error) {
    console.error('[FAIL] Backend server is not running on port 5000.');
    console.error('Please start the backend server with "npm run dev" first!\n');
    process.exit(1);
  }

  // 1. TEST LOGIN AND JWT GENERATION
  console.log('--- TEST 1: User & Admin Login / JWT Generation ---');
  let userToken = '';
  let adminToken = '';

  // 1a. Test regular user login
  try {
    const userRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'user',
      password: 'userpassword'
    });
    userToken = userRes.data.token;
    if (userToken && userRes.data.user.role === 'user') {
      console.log('[PASS] User login successful. JWT token received.');
    } else {
      console.log('[FAIL] User login succeeded but response structure is invalid.');
    }
  } catch (error) {
    console.error('[FAIL] User login failed:', error.response?.data || error.message);
  }

  // 1b. Test admin user login
  try {
    const adminRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'admin',
      password: 'adminpassword'
    });
    adminToken = adminRes.data.token;
    if (adminToken && adminRes.data.user.role === 'admin') {
      console.log('[PASS] Admin login successful. JWT token received.');
    } else {
      console.log('[FAIL] Admin login succeeded but response structure is invalid.');
    }
  } catch (error) {
    console.error('[FAIL] Admin login failed:', error.response?.data || error.message);
  }
  console.log('');

  // 2. TEST ACCESS CONTROL (MIDDLEWARE PHÂN QUYỀN) ON UPLOAD
  console.log('--- TEST 2: Authorization / Role-based Access Control for Upload ---');
  
  // Find a test PDF file to upload
  const draftDir = path.join(__dirname, '../draft');
  let testPdfPath = '';
  if (fs.existsSync(draftDir)) {
    const files = fs.readdirSync(draftDir);
    const pdfFile = files.find(f => f.toLowerCase().endsWith('.pdf'));
    if (pdfFile) {
      testPdfPath = path.join(draftDir, pdfFile);
    }
  }

  if (!testPdfPath) {
    console.warn('[WARN] No test PDF file found in "draft/" folder. Creating a dummy file...');
    testPdfPath = path.join(__dirname, 'dummy.pdf');
    fs.writeFileSync(testPdfPath, '%PDF-1.4 ... dummy content for test ...');
  }

  console.log(`Using test PDF: ${path.basename(testPdfPath)}`);

  // 2a. Test Upload without authentication token
  try {
    const form = new FormData();
    const fileBuffer = fs.readFileSync(testPdfPath);
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    form.append('file', blob, path.basename(testPdfPath));

    await axios.post(`${API_URL}/documents/upload`, form);
    console.log('[FAIL] Upload document without token succeeded! (Should have been blocked with 401)');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('[PASS] Upload without token blocked with 401 Unauthorized.');
    } else {
      console.log('[FAIL] Upload without token returned unexpected status:', error.response?.status || error.message);
    }
  }

  // 2b. Test Upload with Regular User Token (Should be blocked with 403)
  try {
    const form = new FormData();
    const fileBuffer = fs.readFileSync(testPdfPath);
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    form.append('file', blob, path.basename(testPdfPath));

    await axios.post(`${API_URL}/documents/upload`, form, {
      headers: {
        Authorization: `Bearer ${userToken}`
      }
    });
    console.log('[FAIL] Regular user was allowed to upload document! (Should have been blocked with 403)');
  } catch (error) {
    if (error.response && error.response.status === 403) {
      console.log('[PASS] Regular user upload blocked with 403 Forbidden (Correct role restriction).');
    } else {
      console.log('[FAIL] Regular user upload returned unexpected response:', error.response?.status, error.response?.data || error.message);
    }
  }

  // 2c. Test Upload with Admin Token (Should be allowed)
  let uploadSuccessful = false;
  try {
    const form = new FormData();
    const fileBuffer = fs.readFileSync(testPdfPath);
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    form.append('file', blob, path.basename(testPdfPath));

    console.log('Sending upload request as Admin (this triggers RAG ingestion)...');
    const uploadRes = await axios.post(`${API_URL}/documents/upload`, form, {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });

    if (uploadRes.status === 200 && uploadRes.data.status === 'success') {
      console.log('[PASS] Admin upload successful. Response:', uploadRes.data.message);
      uploadSuccessful = true;
    } else {
      console.log('[FAIL] Admin upload failed. Response:', uploadRes.data);
    }
  } catch (error) {
    console.error('[FAIL] Admin upload request failed:', error.response?.data || error.message);
  }
  console.log('');

  // 3. TEST CHAT AUTHENTICATION
  console.log('--- TEST 3: Chat Authentication ---');
  // 3a. Chat without token
  try {
    await axios.post(`${API_URL}/chat`, { query: 'Hello' });
    console.log('[FAIL] Chat without token succeeded! (Should have been blocked with 401)');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('[PASS] Chat without token blocked with 401 Unauthorized.');
    } else {
      console.log('[FAIL] Chat without token returned unexpected status:', error.response?.status || error.message);
    }
  }

  // 3b. Chat with user token
  try {
    const chatRes = await axios.post(
      `${API_URL}/chat`,
      { query: 'Hello' },
      {
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      }
    );
    if (chatRes.status === 200) {
      console.log('[PASS] Chat with user token succeeded (200 OK).');
    }
  } catch (error) {
    console.error('[FAIL] Chat with user token failed:', error.response?.data || error.message);
  }
  console.log('');

  // 4. TEST GUARDRAILS & ANTI-HALLUCINATION
  console.log('--- TEST 4: Guardrails & Anti-Hallucination ---');
  // 4a. Out-of-domain query (not present in document)
  try {
    const irrelevantQuery = 'Ai đã phát minh ra máy bay và năm nào?';
    console.log(`Sending irrelevant query: "${irrelevantQuery}"`);
    const chatRes = await axios.post(
      `${API_URL}/chat`,
      { query: irrelevantQuery },
      {
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      }
    );

    const answer = chatRes.data.answer;
    console.log(`AI Response: "${answer}"`);
    
    const expectedGuardrailAnswer = 'Tôi không tìm thấy thông tin này trong tài liệu hiện tại';
    if (answer === expectedGuardrailAnswer) {
      console.log('[PASS] Guardrail triggered correctly. AI rejected the query with the exact expected response.');
    } else {
      console.log(`[FAIL] AI hallucinated or returned a custom answer. Expected: "${expectedGuardrailAnswer}", got: "${answer}"`);
    }
  } catch (error) {
    console.error('[FAIL] Chat query failed:', error.response?.data || error.message);
  }

  console.log('\n============================================================');
  console.log('TEST SUITE COMPLETED');
  console.log('============================================================');
}

runTests();
