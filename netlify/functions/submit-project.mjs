const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_LENGTH = 5000;
const MIN_FILL_TIME_MS = 1200;
const WIX_TOKEN_URL = 'https://www.wixapis.com/oauth2/token';
const WIX_SUBMISSION_URL = 'https://www.wixapis.com/form-submission-service/v4/submissions';
const WIX_MEDIA_URL = `${WIX_SUBMISSION_URL}/media-upload-url`;
// Field keys of the "Project enquiry" form in Wix Forms (each field's settings show its key).
const WIX_FIELD_TARGETS = Object.freeze({
  fullName: 'form_field',
  email: 'form_field_1',
  phone: 'form_field_2',
  message: 'form_field_3',
  file: 'form_field_4',
});
const ALLOWED_EXTENSIONS = new Set([
  'stl', 'step', 'stp', 'obj', '3mf', 'iges', 'igs', 'sldprt', 'sldasm',
  'dwg', 'dxf', 'pdf', 'jpg', 'jpeg', 'png', 'zip',
]);

class PublicError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function clean(value, maxLength = MAX_TEXT_LENGTH) {
  return String(value || '').trim().slice(0, maxLength);
}

function getExtension(filename) {
  return clean(filename, 300).split('.').pop()?.toLowerCase() || '';
}

export function normalizePhone(value) {
  const phone = clean(value, 60).replace(/[()\s.-]/g, '');
  if (!phone) return '';
  if (phone.startsWith('+')) return phone;
  if (phone.startsWith('00972')) return `+972${phone.slice(5)}`;
  if (phone.startsWith('972')) return `+${phone}`;
  if (phone.startsWith('0')) return `+972${phone.slice(1)}`;
  return phone;
}

export function validateSubmission(values, file, now = Date.now()) {
  if (clean(values.website, 200)) return { spam: true };

  const loadedAt = Number(values.loadedAt);
  if (Number.isFinite(loadedAt) && now - loadedAt < MIN_FILL_TIME_MS) return { spam: true };

  const fullName = clean(values.fullName, 160);
  const email = clean(values.email, 254).toLowerCase();
  const phone = normalizePhone(values.phone);
  const message = clean(values.message);

  if (!fullName || !email || !message) {
    throw new PublicError('נא למלא שם, אימייל ותיאור הפרויקט.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new PublicError('כתובת האימייל אינה תקינה.');
  }

  // A file problem never blocks the enquiry: the lead is saved and the owner is told
  // in the description that the file has to be requested separately.
  let fileProblem = '';
  if (file?.size) {
    if (file.size > MAX_FILE_BYTES) fileProblem = 'too_large';
    else if (!ALLOWED_EXTENSIONS.has(getExtension(file.name))) fileProblem = 'unsupported_type';
  }

  return {
    spam: false,
    data: { fullName, email, phone, message },
    fileProblem,
  };
}

function formatSize(bytes) {
  const size = Number(bytes) || 0;
  return size >= 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(size / 1024))}KB`;
}

// The line added to the project description, so the owner always sees what happened to the file.
export function fileNote({ name, size, uploaded = false, url = '', reason = '' }) {
  const label = `${clean(name, 200)} (${formatSize(size)})`;
  if (uploaded) return url ? `קובץ מצורף: ${label}\n${url}` : `קובץ מצורף: ${label}`;
  const why = {
    too_large: 'הקובץ גדול מ-10MB',
    unsupported_type: 'סוג הקובץ אינו נתמך',
  }[reason] || 'ההעלאה נכשלה';
  return `הפונה ניסה לצרף קובץ: ${label}. ${why}, ולכן הקובץ לא נשמר. כדאי לבקש אותו בוואטסאפ או במייל.`;
}

export function withFileNote(data, note) {
  if (!note) return data;
  return { ...data, message: `${data.message.slice(0, MAX_TEXT_LENGTH - 700)}\n\n${note}` };
}

// Wix Forms file fields hold a list of uploaded files.
export function toSubmissionFile(uploaded, file) {
  if (!uploaded?.id) return null;
  const details = {
    fileId: uploaded.id,
    displayName: uploaded.displayName || clean(file?.name, 300),
    url: uploaded.url,
    fileType: uploaded.mediaType,
  };
  return Object.fromEntries(Object.entries(details).filter(([, value]) => value));
}

export function buildSubmissionMap(data, submissionFile = null) {
  const fields = Object.fromEntries(
    Object.entries(data).map(([field, value]) => [WIX_FIELD_TARGETS[field], value]),
  );
  if (submissionFile) fields[WIX_FIELD_TARGETS.file] = [submissionFile];
  return Object.fromEntries(Object.entries(fields).filter(([target, value]) => target && value));
}

const GUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

// Accepts the bare form ID, or a pasted dashboard URL such as .../wix-forms/form/<id>/edit.
export function parseFormId(value) {
  const raw = String(value || '').trim();
  const fromUrl = raw.match(new RegExp(`/form/(${GUID_PATTERN.source})`, 'i'));
  return (fromUrl?.[1] || raw.match(GUID_PATTERN)?.[0] || '').toLowerCase();
}

export function buildMediaUploadRequest(formId, file) {
  return {
    formId,
    filename: clean(file.name, 300),
    mimeType: file.type || 'application/octet-stream',
  };
}

async function wixRequest(url, token, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    console.error('Wix API error', response.status, (await response.text()).slice(0, 1000));
    throw new PublicError('לא הצלחנו לשמור את הפנייה כרגע. נסו שוב בעוד כמה דקות.', 502);
  }
  return response.json();
}

async function getWixAccessToken(clientId, clientSecret) {
  const response = await fetch(WIX_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'client_credentials', client_id: clientId, client_secret: clientSecret }),
  });
  if (!response.ok) {
    console.error('Wix authentication failed', response.status, await response.text());
    throw new PublicError('שירות השליחה אינו זמין כרגע.', 503);
  }
  const result = await response.json();
  if (!result.access_token) throw new PublicError('שירות השליחה אינו זמין כרגע.', 503);
  return result.access_token;
}

// Uploads the file to the site's media and returns Wix's file details, or null if it failed.
async function uploadFileToWix(file, formId, token) {
  try {
    const { uploadUrl } = await wixRequest(WIX_MEDIA_URL, token, buildMediaUploadRequest(formId, file));
    if (!uploadUrl) {
      console.error('Wix returned no media upload URL');
      return null;
    }
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: await file.arrayBuffer(),
    });
    if (!uploadResponse.ok) {
      console.error('Wix media upload failed', uploadResponse.status, (await uploadResponse.text()).slice(0, 1000));
      return null;
    }
    const result = await uploadResponse.json().catch(() => ({}));
    if (!result.file?.id) console.error('Wix media upload returned no file', JSON.stringify(result).slice(0, 500));
    return result.file || null;
  } catch (error) {
    console.error('Wix media upload error', error?.message || error);
    return null;
  }
}

async function createSubmission(token, formId, submissions) {
  const result = await wixRequest(WIX_SUBMISSION_URL, token, {
    submission: { formId, submissions },
  });
  if (result.submission?.status !== 'PENDING') return result.submission;

  const confirmed = await wixRequest(
    `${WIX_SUBMISSION_URL}/${result.submission.id}/confirm`,
    token,
    {},
  );
  return confirmed.submission;
}

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function handleSubmission(request, env) {
  if (request.method !== 'POST') return json({ ok: false, message: 'Method not allowed' }, 405);

  try {
    const clientId = env.WIX_CLIENT_ID;
    const clientSecret = env.WIX_CLIENT_SECRET;
    const formId = parseFormId(env.WIX_FORM_ID);
    if (env.WIX_FORM_ID && !formId) {
      console.error('WIX_FORM_ID is not a form ID', { length: String(env.WIX_FORM_ID).length });
    }
    if (!clientId || !clientSecret || !formId) {
      console.error('Missing Wix environment variables');
      throw new PublicError('טופס הפנייה עדיין אינו מחובר. אפשר ליצור קשר ישירות דרך האתר.', 503);
    }

    const formData = await request.formData();
    const fileValue = formData.get('file');
    const file = fileValue && typeof fileValue !== 'string' && fileValue.size ? fileValue : null;
    const values = Object.fromEntries([...formData.entries()].filter(([, value]) => typeof value === 'string'));
    const validated = validateSubmission(values, file);
    if (validated.spam) return json({ ok: true });

    // The browser leaves out files over the size limit and sends their name and size instead.
    const skippedName = clean(values.skippedFileName, 300);
    const token = await getWixAccessToken(clientId, clientSecret);
    const uploaded = file && !validated.fileProblem ? await uploadFileToWix(file, formId, token) : null;
    const submissionFile = toSubmissionFile(uploaded, file);

    let note = '';
    if (file) {
      note = fileNote({
        name: file.name, size: file.size, uploaded: Boolean(submissionFile), url: submissionFile?.url, reason: validated.fileProblem,
      });
    }
    else if (skippedName) note = fileNote({ name: skippedName, size: values.skippedFileSize, reason: 'too_large' });
    const data = withFileNote(validated.data, note);

    let submission = null;
    let fileStatus = file || skippedName ? 'missing' : 'none';
    if (submissionFile) {
      try {
        submission = await createSubmission(token, formId, buildSubmissionMap(data, submissionFile));
        fileStatus = 'attached';
      } catch (error) {
        // Wix rejected the file field (for example a file type the field doesn't allow).
        // Save the enquiry anyway; the file link is already in the description.
        console.error('Submission with the file field failed, saving without it');
      }
    }
    if (!submission) {
      submission = await createSubmission(token, formId, buildSubmissionMap(data));
      if (submissionFile?.url) fileStatus = 'linked';
    }
    return json({ ok: true, submissionId: submission?.id || null, fileStatus });
  } catch (error) {
    if (!(error instanceof PublicError)) console.error('Unexpected form error', error);
    return json({
      ok: false,
      message: error instanceof PublicError ? error.message : 'אירעה שגיאה בשליחת הפנייה. נסו שוב בעוד כמה דקות.',
    }, error instanceof PublicError ? error.status : 500);
  }
}

export default function handler(request) {
  return handleSubmission(request, process.env);
}

export const config = { path: '/api/submit-project' };
