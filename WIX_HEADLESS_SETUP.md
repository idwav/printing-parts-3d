# Wix Headless form setup

The public website is hosted on Cloudflare Pages. Wix is used as the protected business-data backend for project enquiries.

## 1. Create the Wix form

In the client's Wix dashboard, open **Forms & Submissions** and create a new standalone form named `Project enquiry` with these fields. The site's previous contact form uses the legacy Wix Forms app, which this integration cannot write to.

| Website field | Wix field key | Required |
| --- | --- | --- |
| Full name | `form_field` | Yes |
| Email | `form_field_1` | Yes |
| Phone | `form_field_2` | |
| Subject / project description | `form_field_3` | Yes |
| File | `form_field_4` | |

Wix generates a key for every field. The keys are set in `WIX_FIELD_TARGETS` in `netlify/functions/submit-project.mjs`; update both places if the Wix form changes. Store the form ID as `WIX_FORM_ID` in Cloudflare.

## 2. Create Wix server credentials

In **Settings > Development & integrations > Headless Settings**, create a headless client, then open its settings and generate a client secret.

The secret is displayed once. Store it directly in Cloudflare and do not commit it to Git.

## 3. Configure Cloudflare Pages

Create a Pages project connected to the GitHub repository with `npm run build` as the build command and `dist` as the build output directory. In **Settings > Variables and Secrets**, add these for both Production and Preview, marking `WIX_CLIENT_SECRET` as a secret:

```text
WIX_CLIENT_ID=<the headless client ID>
WIX_CLIENT_SECRET=<the generated Wix secret>
WIX_FORM_ID=<the Wix form ID>
```

Trigger a new production deploy after adding or changing the variables.

## 4. Verify

1. Open `contact.html` on the `pages.dev` URL.
2. Submit a test enquiry without a file.
3. Confirm that it appears under Wix Forms submissions.
4. Submit another enquiry with a small supported file.
5. Confirm that the file is accessible from the saved submission.

The form accepts STL, STEP, STP, OBJ, 3MF, IGES, IGS, SolidWorks (SLDPRT, SLDASM), DWG, DXF, PDF, JPG, JPEG, PNG and ZIP files up to 10 MB. In the Wix form's file field settings, allow every format the site accepts (documents, images, archives and 3D models), or Wix rejects the file.

A file problem never loses the enquiry. The function uploads the file to the site's media and puts a link to it in the project description. If Wix rejects the file field, or the upload fails, or the file is over 10 MB, the enquiry is saved without the file and the description says so; the visitor is offered WhatsApp for the file. The response's `fileStatus` says what happened: `attached` (in the file field), `linked` (only as a link in the description), `missing` (not saved) or `none`.

## Domain migration

The production domain should point to Cloudflare Pages, which serves the frontend. Wix remains the headless backend. The apex domain requires Cloudflare to manage the zone's nameservers, so before changing them, copy every existing DNS record, including the Google MX, SPF and verification records. Change DNS only after the `pages.dev` URL and form workflow pass the verification steps above.
