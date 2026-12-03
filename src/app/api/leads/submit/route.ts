import { createLeadIfNew, getRecord, phone10, upsertRecord } from '@/lib/crm';

const clean = (v: any, max = 200) => {
  if (v == null) return '';
  return String(v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
};

const nullOr = (v: string) => (v ? v : null);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, X-Requested-With',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

/**
 * Public website lead API — no auth.
 *
 * POST /api/leads/submit
 * Accepts partial payloads; missing fields become empty/null in CRM.
 * At least one valid phone OR whatsapp (10 digits) is required to create/dedupe leads.
 */
export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET() {
  return Response.json(
    {
      name: 'Vidya Marg Website Lead API',
      endpoint: 'POST /api/leads/submit',
      auth: 'none',
      contentType: 'application/json',
      required: ['phone OR whatsapp (10-digit Indian mobile)'],
      optional: [
        'name',
        'email',
        'phone',
        'whatsapp',
        'course',
        'university',
        'mode',
        'state',
        'qus',
        'others',
        'city',
        'source',
        'utm_source',
        'utm_medium',
        'utm_campaign',
      ],
      example: {
        name: 'Amit Kumar',
        email: 'amit@example.com',
        phone: '9876543210',
        whatsapp: '9876543210',
        course: 'MBA',
        university: 'Amity University Online',
        mode: 'online',
        state: 'Bihar',
        qus: 'Graduation completed 2024',
        others: 'Need EMI options',
      },
      docs: 'https://crm.vidyamarg.com — see docs/website-lead-api.md in repo',
    },
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
}

export async function POST(req: Request) {
  const headers = new Headers({ ...corsHeaders, 'Content-Type': 'application/json' });
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }
    if (!body || typeof body !== 'object') body = {};

    // Honeypot spam check
    if (body.hp || body.website_url || body.company_url) {
      return Response.json({ status: 'success', message: 'Enquiry received.' }, { headers });
    }

    const name = clean(body.name ?? body.studentName ?? body.full_name);
    const email = clean(body.email);
    const phoneRaw = clean(body.phone ?? body.mobile ?? body.contact, 30);
    const whatsappRaw = clean(
      body.whatsapp ?? body.whatsapp_no ?? body.whatsapp_number ?? body.wa ?? body.whatsApp,
      30,
    );
    const course = clean(body.course ?? body.interestedCourse ?? body.interested_course);
    const university = clean(
      body.university ?? body.preferredUniversity ?? body.preferred_university,
    );
    const mode = clean(body.mode ?? body.study_mode ?? body.learning_mode, 40);
    const state = clean(body.state);
    const city = clean(body.city);
    const qus = clean(
      body.qus ?? body.qualification ?? body.question ?? body.questions ?? body.education_level,
      500,
    );
    const others = clean(body.others ?? body.other ?? body.message ?? body.remarks ?? body.notes, 1000);
    const source = clean(body.source) || 'Website';

    const phone = phone10(phoneRaw) || phone10(whatsappRaw);
    const whatsapp = phone10(whatsappRaw) || phone;

    if (!phone || phone.length < 10) {
      return Response.json(
        {
          error: 'A valid 10-digit phone or whatsapp number is required.',
          code: 'INVALID_PHONE',
          accepted: {
            name: nullOr(name),
            email: nullOr(email),
            phone: nullOr(phoneRaw),
            whatsapp: nullOr(whatsappRaw),
            course: nullOr(course),
            university: nullOr(university),
            mode: nullOr(mode),
            state: nullOr(state),
            qus: nullOr(qus),
            others: nullOr(others),
          },
        },
        { status: 400, headers },
      );
    }

    const noteBits = [
      others ? `Form: ${others}` : '',
      qus ? `Qus/Qualification: ${qus}` : '',
      mode ? `Mode: ${mode}` : '',
    ].filter(Boolean);

    const { lead, created } = await createLeadIfNew({
      studentName: name || `Website Lead ${phone}`,
      phone,
      whatsapp,
      email: email || undefined,
      source,
      provider: clean(body.provider) || 'Website Form API',
      interestedCourse: course || undefined,
      preferredUniversity: university || undefined,
      city: city || undefined,
      state: state || undefined,
      qualification: qus || undefined,
      mode: mode || undefined,
      others: others || undefined,
      note: noteBits.length ? noteBits.join(' | ') : 'Captured via website form API.',
      externalId: clean(body.externalId || body.lead_id, 80) || undefined,
      utm: {
        utm_source: clean(body.utm_source) || 'website',
        utm_medium: clean(body.utm_medium) || 'form',
        utm_campaign: clean(body.utm_campaign) || '',
        utm_term: clean(body.utm_term) || '',
        utm_content: clean(body.utm_content) || '',
      },
    });

    // Ensure optional fields land on both new + repeat leads
    if (lead?.id) {
      try {
        const current = (await getRecord('leads', lead.id)) || lead;
        const patched = {
          ...current,
          studentName: name || current.studentName,
          email: email || current.email || '',
          whatsapp: whatsapp || current.whatsapp || phone,
          phone: current.phone || phone,
          interestedCourse: course || current.interestedCourse || 'To be confirmed',
          preferredUniversity: university || current.preferredUniversity || 'To be confirmed',
          state: state || current.state || '',
          city: city || current.city || '',
          qualification: qus || current.qualification || '',
          mode: mode
            ? mode.toLowerCase() === 'regular'
              ? 'Regular'
              : mode.toLowerCase() === 'distance'
                ? 'Distance'
                : mode.toLowerCase() === 'online'
                  ? 'Online'
                  : mode
            : current.mode || 'Online',
          customVariables: {
            ...(current.customVariables || {}),
            ...(others ? { others } : {}),
            ...(qus ? { qus } : {}),
            websiteForm: true,
          },
        };
        await upsertRecord('leads', lead.id, patched);
        Object.assign(lead, patched);
      } catch {
        /* non-fatal */
      }
    }

    return Response.json(
      {
        status: 'success',
        leadId: lead.id,
        created,
        data: {
          name: lead.studentName || null,
          email: lead.email || null,
          phone: lead.phone || null,
          whatsapp: lead.whatsapp || null,
          course: lead.interestedCourse || null,
          university: lead.preferredUniversity || null,
          mode: lead.mode || null,
          state: lead.state || null,
          qus: lead.qualification || null,
          others: lead.customVariables?.others || null,
        },
        message: created
          ? 'Enquiry received. Our counsellor will contact you shortly.'
          : 'Your enquiry has been updated. Our team will contact you soon.',
      },
      { headers },
    );
  } catch (e: any) {
    return Response.json(
      {
        error: e?.message || 'Submission failed',
        code: 'SERVER_ERROR',
        solution: 'Send JSON with at least phone or whatsapp (10 digits). Other fields can be omitted.',
      },
      { status: 500, headers },
    );
  }
}
