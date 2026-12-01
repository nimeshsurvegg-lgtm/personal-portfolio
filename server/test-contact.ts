import assert from 'node:assert/strict';
import http from 'node:http';
import { handleContactRequest } from './contactHandler.js';

async function runTests() {
  const capturedEmails: Array<Record<string, unknown>> = [];
  let mockProviderStatus = 200;

  // Spin up a real local HTTP server acting as the Resend API endpoint
  const mockServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      const parsed = JSON.parse(raw || '{}') as Record<string, unknown>;
      if (mockProviderStatus !== 200) {
        res.writeHead(mockProviderStatus, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Upstream provider error' }));
        return;
      }
      capturedEmails.push(parsed);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: `email_test_${capturedEmails.length}` }));
    });
  });

  await new Promise<void>((resolve) => mockServer.listen(0, '127.0.0.1', () => resolve()));
  const address = mockServer.address();
  assert(address && typeof address === 'object');
  const mockResendUrl = `http://127.0.0.1:${address.port}/emails`;

  const baseEnv = {
    RESEND_API_KEY: 're_test_key_123',
    CONTACT_EMAIL: 'nimeshsurvegg@gmail.com',
    CONTACT_FROM_EMAIL: 'Nimesh Portfolio <contact@verified-domain.example>',
    SEND_VISITOR_ACK: 'true',
  };

  try {
    // 1. Valid submission reaches configured inbox with Reply-To + HTML escaping + optional ack
    const rateStore = new Map<string, number[]>();
    const dedupeStore = new Map<string, number>();

    const okRes = await handleContactRequest(
      {
        fullName: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        reason: 'Internship opportunity',
        subject: 'Summer Engineering Role <script>alert(1)</script>',
        message: 'Hello Nimesh, impressed by WriteUp Pro & Aegis 3.0. Would love to connect!',
        source: 'portfolio-contact',
      },
      '203.0.113.10',
      { env: baseEnv, rateStore, dedupeStore, resendApiUrl: mockResendUrl }
    );

    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.ok, true);
    assert.equal(okRes.body.ackSent, true);
    assert.equal(
      okRes.body.message,
      "Message sent successfully! Thank you for reaching out. I'll get back to you as soon as possible."
    );
    assert.equal(capturedEmails.length, 2); // primary notification + visitor ack

    const primary = capturedEmails[0];
    assert.deepEqual(primary.to, ['nimeshsurvegg@gmail.com']);
    assert.equal(primary.reply_to, 'rahul.sharma@example.com');
    assert.equal(primary.subject, '[PORTFOLIO ENQUIRY] Internship opportunity — Rahul Sharma');
    assert.ok(String(primary.html).includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!String(primary.html).includes('<script>alert(1)</script>'));

    const ack = capturedEmails[1];
    assert.deepEqual(ack.to, ['rahul.sharma@example.com']);
    assert.ok(String(ack.text).includes('Thank you for contacting Nimesh. Your message has been received.'));

    // 2. Duplicate submission rejected (409)
    const dupRes = await handleContactRequest(
      {
        fullName: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        reason: 'Internship opportunity',
        subject: 'Summer Engineering Role <script>alert(1)</script>',
        message: 'Hello Nimesh, impressed by WriteUp Pro & Aegis 3.0. Would love to connect!',
      },
      '203.0.113.10',
      { env: baseEnv, rateStore, dedupeStore, resendApiUrl: mockResendUrl }
    );
    assert.equal(dupRes.status, 409);
    assert.equal(dupRes.body.ok, false);

    // 3. Invalid email rejected (400)
    const badEmail = await handleContactRequest(
      {
        fullName: 'Test User',
        email: 'not-an-email',
        reason: 'General enquiry',
        subject: 'Hello',
        message: 'Valid length test message here.',
      },
      '203.0.113.11',
      { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(badEmail.status, 400);
    assert.equal(badEmail.body.ok, false);

    // 4. Empty / short message rejected (400)
    const emptyMsg = await handleContactRequest(
      {
        fullName: 'Test User',
        email: 'test@example.com',
        reason: 'General enquiry',
        subject: 'Hello',
        message: '   ',
      },
      '203.0.113.12',
      { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(emptyMsg.status, 400);

    // 5. CRLF header injection rejected (400)
    const crlfRes = await handleContactRequest(
      {
        fullName: 'Evil\r\nBcc: victim@example.com',
        email: 'evil@example.com',
        reason: 'Other',
        subject: 'Hi',
        message: 'Attempting header injection test payload.',
      },
      '203.0.113.13',
      { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(crlfRes.status, 400);

    // 6. Honeypot field rejects spam (400)
    const botRes = await handleContactRequest(
      {
        fullName: 'Bot',
        email: 'bot@example.com',
        reason: 'Other',
        subject: 'Buy stuff',
        message: 'Automated bot payload message.',
        website: 'http://spam.example',
      },
      '203.0.113.14',
      { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(botRes.status, 400);

    // 7. Rate limiting triggers after 5 requests (429)
    const rlStore = new Map<string, number[]>();
    const ddStore = new Map<string, number>();
    for (let i = 0; i < 5; i++) {
      const r = await handleContactRequest(
        {
          fullName: `Sender ${i}`,
          email: `sender${i}@example.com`,
          reason: 'Collaboration',
          subject: `Topic ${i}`,
          message: `Unique test message number ${i} with enough length.`,
        },
        '203.0.113.99',
        { env: baseEnv, rateStore: rlStore, dedupeStore: ddStore, resendApiUrl: mockResendUrl }
      );
      assert.equal(r.status, 200);
    }
    const throttled = await handleContactRequest(
      {
        fullName: 'Sender 6',
        email: 'sender6@example.com',
        reason: 'Collaboration',
        subject: 'Topic 6',
        message: 'Should be rate limited on 6th request.',
      },
      '203.0.113.99',
      { env: baseEnv, rateStore: rlStore, dedupeStore: ddStore, resendApiUrl: mockResendUrl }
    );
    assert.equal(throttled.status, 429);

    // 8. Provider failure returns 502 and does NOT send ack or claim success
    const countBeforeFail = capturedEmails.length;
    mockProviderStatus = 500;
    const failRes = await handleContactRequest(
      {
        fullName: 'Valid User',
        email: 'valid@example.com',
        reason: 'Freelance project',
        subject: 'Website build',
        message: 'Checking truthful provider failure handling.',
      },
      '203.0.113.55',
      { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(failRes.status, 502);
    assert.equal(failRes.body.ok, false);
    assert.equal(
      failRes.body.error,
      'Your message could not be sent right now. Please try again or contact me directly by email.'
    );
    assert.equal(capturedEmails.length, countBeforeFail);

    // 9. Missing env credentials returns 503 EMAIL_NOT_CONFIGURED
    const unconfigured = await handleContactRequest(
      {
        fullName: 'Valid User',
        email: 'valid@example.com',
        reason: 'General enquiry',
        subject: 'Missing key check',
        message: 'Ensure unconfigured server never fakes delivery.',
      },
      '203.0.113.56',
      { env: {}, rateStore: new Map(), dedupeStore: new Map(), resendApiUrl: mockResendUrl }
    );
    assert.equal(unconfigured.status, 503);
    assert.equal(unconfigured.body.code, 'EMAIL_NOT_CONFIGURED');

    console.log('ALL 9 CONTACT BACKEND TESTS PASSED!');
  } finally {
    mockServer.close();
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
