import assert from 'node:assert/strict';
import { handleContactRequest, type EmailSendParams, type EmailSender } from './contactHandler.js';

async function runTests() {
  const capturedEmails: Array<{ apiKey: string; params: EmailSendParams }> = [];
  let mockFail = false;

  const mockSender: EmailSender = async (apiKey, params) => {
    if (mockFail) {
      return { data: null, error: { message: 'Resend upstream rejected', name: 'validation_error' } };
    }
    capturedEmails.push({ apiKey, params });
    return { data: { id: `re_msg_${capturedEmails.length}` }, error: null };
  };

  const baseEnv = {
    RESEND_API_KEY: 're_test_key_123',
    CONTACT_EMAIL: 'nimeshsurvegg@gmail.com',
    CONTACT_FROM_EMAIL: 'Nimesh Portfolio <contact@verified-domain.example>',
    SEND_VISITOR_ACK: 'true',
  };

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
    { env: baseEnv, rateStore, dedupeStore, sendEmailImpl: mockSender }
  );

  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.ok, true);
  assert.equal(okRes.body.ackSent, true);
  assert.equal(
    okRes.body.message,
    "Message sent successfully! Thank you for reaching out. I'll get back to you as soon as possible."
  );
  assert.equal(capturedEmails.length, 2);

  const primary = capturedEmails[0].params;
  assert.equal(capturedEmails[0].apiKey, 're_test_key_123');
  assert.deepEqual(primary.to, ['nimeshsurvegg@gmail.com']);
  assert.equal(primary.replyTo, 'rahul.sharma@example.com');
  assert.equal(primary.subject, '[PORTFOLIO ENQUIRY] Internship opportunity — Rahul Sharma');
  assert.ok(primary.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!primary.html.includes('<script>alert(1)</script>'));

  const ack = capturedEmails[1].params;
  assert.deepEqual(ack.to, ['rahul.sharma@example.com']);
  assert.ok(ack.text.includes('Thank you for contacting Nimesh. Your message has been received.'));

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
    { env: baseEnv, rateStore, dedupeStore, sendEmailImpl: mockSender }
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
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
  );
  assert.equal(badEmail.status, 400);
  assert.equal(badEmail.body.ok, false);

  // 4. Empty message rejected (400)
  const emptyMsg = await handleContactRequest(
    {
      fullName: 'Test User',
      email: 'test@example.com',
      reason: 'General enquiry',
      subject: 'Hello',
      message: '   ',
    },
    '203.0.113.12',
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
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
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
  );
  assert.equal(crlfRes.status, 400);

  // 6. Honeypot rejects spam (400)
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
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
  );
  assert.equal(botRes.status, 400);

  // 7. Rate limit triggers on 6th request (429)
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
      { env: baseEnv, rateStore: rlStore, dedupeStore: ddStore, sendEmailImpl: mockSender }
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
    { env: baseEnv, rateStore: rlStore, dedupeStore: ddStore, sendEmailImpl: mockSender }
  );
  assert.equal(throttled.status, 429);

  // 8. Resend failure returns 502 and sends zero acks
  const countBeforeFail = capturedEmails.length;
  mockFail = true;
  const failRes = await handleContactRequest(
    {
      fullName: 'Valid User',
      email: 'valid@example.com',
      reason: 'Freelance project',
      subject: 'Website build',
      message: 'Checking truthful Resend failure handling.',
    },
    '203.0.113.55',
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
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
    { env: {}, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
  );
  assert.equal(unconfigured.status, 503);
  assert.equal(unconfigured.body.code, 'EMAIL_NOT_CONFIGURED');

  // 10. Permission & Privacy request categories accepted and formatted safely
  mockFail = false;
  const permCountBefore = capturedEmails.length;
  const permRes = await handleContactRequest(
    {
      fullName: 'Dr. Kavita Nair',
      email: 'kavita@university.edu',
      reason: 'Educational / research code usage',
      subject: 'Academic citation request for WriteUp Pro',
      message: 'Requesting written permission to reference telemetry architecture in a seminar.',
      source: 'permissions-portal',
    },
    '203.0.113.57',
    { env: baseEnv, rateStore: new Map(), dedupeStore: new Map(), sendEmailImpl: mockSender }
  );
  assert.equal(permRes.status, 200);
  assert.equal(permRes.body.ok, true);
  assert.equal(capturedEmails.length, permCountBefore + 2);
  assert.ok(capturedEmails[permCountBefore].params.html.includes('Educational / research code usage'));

  // 11. Domain-free Resend testing defaults (Portfolio <onboarding@resend.dev> -> nimeshsurvegg@gmail.com + Reply-To + blocks external ack)
  const testCountBefore = capturedEmails.length;
  const domainFreeRes = await handleContactRequest(
    {
      fullName: 'Ananya Verma',
      email: 'ananya.visitor@example.com',
      reason: 'Internship opportunity',
      subject: 'Frontend Internship Opening',
      message: 'Testing domain-free Resend configuration with Reply-To header.',
      source: 'portfolio-contact',
    },
    '203.0.113.58',
    {
      env: { RESEND_API_KEY: 're_test_key_123', SEND_VISITOR_ACK: 'true' },
      rateStore: new Map(),
      dedupeStore: new Map(),
      sendEmailImpl: mockSender,
    }
  );
  assert.equal(domainFreeRes.status, 200);
  assert.equal(domainFreeRes.body.ok, true);
  assert.equal(domainFreeRes.body.ackSent, false);
  // Strictly 1 email dispatched (visitor ack skipped cleanly in @resend.dev mode)
  assert.equal(capturedEmails.length, testCountBefore + 1);
  assert.equal(capturedEmails[testCountBefore].params.from, 'Portfolio <onboarding@resend.dev>');
  assert.deepEqual(capturedEmails[testCountBefore].params.to, ['nimeshsurvegg@gmail.com']);
  assert.equal(capturedEmails[testCountBefore].params.replyTo, 'ananya.visitor@example.com');

  console.log('ALL 11 RESEND CONTACT & DOMAIN-FREE TESTING TESTS PASSED!');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
