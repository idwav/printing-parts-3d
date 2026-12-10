import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMediaUploadRequest,
  buildSubmissionMap,
  fileNote,
  handleSubmission,
  normalizePhone,
  parseFormId,
  toSubmissionFile,
  validateSubmission,
  withFileNote,
} from '../netlify/functions/submit-project.mjs';

const validValues = {
  fullName: 'ישראל ישראלי', email: 'Test@Example.com', phone: '050-123-4567',
  message: 'חלק מכני לסדרה קטנה', loadedAt: '1000',
};

test('normalizes a valid project submission', () => {
  const result = validateSubmission(validValues, null, 5000);
  assert.equal(result.spam, false);
  assert.equal(result.data.email, 'test@example.com');
  assert.equal(result.data.phone, '+972501234567');
});

test('normalizes common Israeli phone formats for Wix', () => {
  assert.equal(normalizePhone('03 123 4567'), '+97231234567');
  assert.equal(normalizePhone('+972 50 123 4567'), '+972501234567');
});

test('silently accepts honeypot spam without sending it to Wix', () => {
  assert.equal(validateSubmission({ ...validValues, website: 'https://spam.example' }, null, 5000).spam, true);
});

test('flags unsupported or oversized files without rejecting the enquiry', () => {
  assert.equal(validateSubmission(validValues, { name: 'payload.exe', size: 100 }, 5000).fileProblem, 'unsupported_type');
  assert.equal(validateSubmission(validValues, { name: 'part.step', size: 11 * 1024 * 1024 }, 5000).fileProblem, 'too_large');
  assert.equal(validateSubmission(validValues, { name: 'part.step', size: 9 * 1024 * 1024 }, 5000).fileProblem, '');
  for (const name of ['parts.ZIP', 'plate.3mf', 'outline.dxf', 'bracket.SLDPRT', 'assembly.sldasm']) {
    assert.equal(validateSubmission(validValues, { name, size: 1000 }, 5000).fileProblem, '', name);
  }
});

test('writes what happened to the file into the description', () => {
  assert.equal(
    fileNote({ name: 'part.step', size: 2 * 1024 * 1024, uploaded: true, url: 'https://static.example/part.step' }),
    'קובץ מצורף: part.step (2.0MB)\nhttps://static.example/part.step',
  );
  assert.match(fileNote({ name: 'big.step', size: 20 * 1024 * 1024, reason: 'too_large' }), /גדול מ-10MB.*לבקש אותו/);
  assert.match(fileNote({ name: 'part.stl', size: 3000 }), /ההעלאה נכשלה/);
  assert.equal(withFileNote({ message: 'עשרה תושבים' }, 'קובץ מצורף: a.stl (1KB)').message, 'עשרה תושבים\n\nקובץ מצורף: a.stl (1KB)');
});

test('turns the Wix upload response into a file field value', () => {
  assert.deepEqual(toSubmissionFile({
    id: 'abc~mv2.stl', displayName: 'part.stl', url: 'https://static.example/abc.stl', mediaType: 'MODEL3D',
  }), { fileId: 'abc~mv2.stl', displayName: 'part.stl', url: 'https://static.example/abc.stl', fileType: 'MODEL3D' });
  assert.deepEqual(toSubmissionFile({ id: 'abc' }, { name: 'part.stl' }), { fileId: 'abc', displayName: 'part.stl' });
  assert.equal(toSubmissionFile(null), null);
});

test('requires a name, email and project description', () => {
  assert.throws(() => validateSubmission({ ...validValues, message: '' }, null, 5000), /נא למלא שם, אימייל ותיאור הפרויקט/);
});

test('accepts a submission without a phone number', () => {
  assert.equal(validateSubmission({ ...validValues, phone: '' }, null, 5000).data.phone, '');
});

test('maps form fields to Wix targets and removes empty ones', () => {
  const map = buildSubmissionMap({
    fullName: 'Tom Cohen', email: 'tom@example.com', phone: '', message: 'Ten brackets',
  }, { fileId: 'abc', displayName: 'part.stl' });
  assert.deepEqual(map, {
    form_field: 'Tom Cohen',
    form_field_1: 'tom@example.com',
    form_field_3: 'Ten brackets',
    form_field_4: [{ fileId: 'abc', displayName: 'part.stl' }],
  });
});

test('builds the Wix REST media upload request', () => {
  assert.deepEqual(buildMediaUploadRequest('form-123', {
    name: 'drawing.png',
    type: 'image/png',
  }), {
    formId: 'form-123',
    filename: 'drawing.png',
    mimeType: 'image/png',
  });
});

const formRequest = (fields = {}) => {
  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => body.append(key, value));
  return new Request('https://example.test/api/submit-project', { method: 'POST', body });
};
const wixEnv = { WIX_CLIENT_ID: 'id', WIX_CLIENT_SECRET: 'secret', WIX_FORM_ID: 'a8743983-bbf3-46f0-946b-e9f3420ecc38' };

test('rejects non-POST requests', async () => {
  const response = await handleSubmission(new Request('https://example.test/api/submit-project'), wixEnv);
  assert.equal(response.status, 405);
});

test('reports a missing Wix configuration from the injected environment', async () => {
  const response = await handleSubmission(formRequest({ fullName: 'x' }), {});
  assert.equal(response.status, 503);
});

test('reads the Wix configuration from the injected environment', async () => {
  const response = await handleSubmission(formRequest({ fullName: 'x' }), wixEnv);
  assert.equal(response.status, 400);
});

test('reads the form ID from a bare ID, a padded value or a pasted dashboard URL', () => {
  const id = 'a8743983-bbf3-46f0-946b-e9f3420ecc38';
  assert.equal(parseFormId(id), id);
  assert.equal(parseFormId(` "${id.toUpperCase()}"\n`), id);
  assert.equal(parseFormId(`https://manage.wix.com/dashboard/94e24c65-0cd4-4ef1-957e-68e7dc47690d/wix-forms/form/${id}/edit`), id);
  assert.equal(parseFormId('Project enquiry'), '');
});

// Simulates Wix: token, media upload URL, the file upload itself, and form submissions.
const mockWix = ({ rejectFileField = false, uploadFails = false } = {}) => {
  const submissions = [];
  globalThis.fetch = async (url, init = {}) => {
    const target = String(url);
    const ok = (body) => new Response(JSON.stringify(body), { status: 200 });
    if (target.endsWith('/oauth2/token')) return ok({ access_token: 'token' });
    if (target.endsWith('/media-upload-url')) return ok({ uploadUrl: 'https://upload.example/u1' });
    if (target.startsWith('https://upload.example/')) {
      if (uploadFails) return new Response('nope', { status: 500 });
      return ok({ file: { id: 'f1~mv2.stl', displayName: 'part.stl', url: 'https://static.example/f1.stl', mediaType: 'MODEL3D' } });
    }
    if (target.endsWith('/submissions')) {
      const { submission } = JSON.parse(init.body);
      submissions.push(submission.submissions);
      if (rejectFileField && submission.submissions.form_field_4) return new Response('{"message":"bad file"}', { status: 400 });
      return ok({ submission: { id: `s${submissions.length}`, status: 'CONFIRMED' } });
    }
    throw new Error(`unexpected request ${target}`);
  };
  return submissions;
};
const realFetch = globalThis.fetch;
const quiet = () => { const original = console.error; console.error = () => {}; return () => { console.error = original; }; };
const withFile = (extra = {}) => {
  const body = new FormData();
  Object.entries({ ...validValues, ...extra }).forEach(([key, value]) => body.append(key, value));
  body.append('file', new File(['solid part'], 'part.stl', { type: '' }));
  return new Request('https://example.test/api/submit-project', { method: 'POST', body });
};

test('saves the file in the file field and links it in the description', async (t) => {
  t.after(() => { globalThis.fetch = realFetch; });
  const sent = mockWix();
  const result = await (await handleSubmission(withFile(), wixEnv)).json();
  assert.equal(result.fileStatus, 'attached');
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].form_field_4, [{ fileId: 'f1~mv2.stl', displayName: 'part.stl', url: 'https://static.example/f1.stl', fileType: 'MODEL3D' }]);
  assert.match(sent[0].form_field_3, /https:\/\/static\.example\/f1\.stl/);
});

test('still saves the enquiry, with the file link, when Wix rejects the file field', async (t) => {
  const restore = quiet();
  t.after(() => { globalThis.fetch = realFetch; restore(); });
  const sent = mockWix({ rejectFileField: true });
  const response = await handleSubmission(withFile(), wixEnv);
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.fileStatus, 'linked');
  assert.equal(sent.length, 2);
  assert.equal(sent[1].form_field_4, undefined);
  assert.match(sent[1].form_field_3, /https:\/\/static\.example\/f1\.stl/);
});

test('still saves the enquiry when the file upload fails', async (t) => {
  const restore = quiet();
  t.after(() => { globalThis.fetch = realFetch; restore(); });
  const sent = mockWix({ uploadFails: true });
  const result = await (await handleSubmission(withFile(), wixEnv)).json();
  assert.equal(result.ok, true);
  assert.equal(result.fileStatus, 'missing');
  assert.match(sent[0].form_field_3, /ההעלאה נכשלה/);
});

test('notes a file the browser left out for being too large', async (t) => {
  t.after(() => { globalThis.fetch = realFetch; });
  const sent = mockWix();
  const result = await (await handleSubmission(formRequest({
    ...validValues, skippedFileName: 'big.step', skippedFileSize: String(25 * 1024 * 1024),
  }), wixEnv)).json();
  assert.equal(result.fileStatus, 'missing');
  assert.match(sent[0].form_field_3, /big\.step \(25\.0MB\).*גדול מ-10MB/);
});
