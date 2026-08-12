'use strict';

const express = require('express');
const { createSubmission, getByReference, listSubmissions } = require('../db');

const router = express.Router();

const FORM_TYPES = new Set(['short', 'detailed']);

/** Fields we copy out of the answer blob into their own columns. */
const SUMMARY_FIELDS = {
  short: {
    contact_name: 'contact_name',
    business_name: 'business_name',
    email: 'email',
    phone: 'phone',
    project_type: 'website_type',
    budget_band: 'budget_range',
    timeline: 'timeline'
  },
  detailed: {
    contact_name: 'contact_name_role',
    business_name: 'business_name',
    email: 'email',
    phone: 'phone',
    project_type: 'website_type',
    budget_band: 'budget_range',
    timeline: 'timeline'
  }
};

function flatten(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ');
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text.length ? text : null;
}

function validate(formType, answers) {
  const errors = [];

  if (!FORM_TYPES.has(formType)) {
    return ['Unknown form type.'];
  }
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    errors.push('Answers must be supplied as an object.');
    return errors;
  }

  // Minimum viable lead: we need to know who they are and how to reply.
  const nameKey = formType === 'short' ? 'contact_name' : 'contact_name_role';
  if (!flatten(answers[nameKey])) errors.push('Please tell us your name.');
  if (!flatten(answers.business_name)) errors.push('Please tell us your business name.');

  const email = flatten(answers.email);
  if (!email) {
    errors.push('Please give us an email address so we can reply.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('That email address does not look right.');
  }

  return errors;
}

/** POST /api/enquiry/short  (and /detailed — same shape, same storage) */
router.post('/enquiry/:formType', (req, res) => {
  const { formType } = req.params;
  const answers = req.body && req.body.answers;

  const errors = validate(formType, answers);
  if (errors.length) {
    return res.status(400).json({ ok: false, errors });
  }

  const map = SUMMARY_FIELDS[formType];
  const payload = {
    form_type: formType,
    contact_name: flatten(answers[map.contact_name]),
    business_name: flatten(answers[map.business_name]),
    email: flatten(answers[map.email]),
    phone: flatten(answers[map.phone]),
    project_type: flatten(answers[map.project_type]),
    budget_band: flatten(answers[map.budget_band]),
    timeline: flatten(answers[map.timeline]),
    answers_json: JSON.stringify(answers),
    user_agent: (req.get('user-agent') || '').slice(0, 500)
  };

  try {
    const { reference } = createSubmission(payload);

    // Hook point for Sprint 4: email notification to hello@quantumclicks.com.au
    // and the HubSpot Contact + Deal creation both belong here.
    console.log(`[enquiry] saved ${reference} (${formType}) — ${payload.business_name}`);

    return res.status(201).json({ ok: true, reference });
  } catch (error) {
    console.error('[enquiry] failed to save submission', error);
    return res
      .status(500)
      .json({ ok: false, errors: ['We could not save your enquiry. Please try again.'] });
  }
});

/** GET /api/enquiry/:reference — used by the confirmation page. */
router.get('/enquiry/:reference', (req, res) => {
  const row = getByReference(req.params.reference);
  if (!row) return res.status(404).json({ ok: false, errors: ['Not found.'] });

  return res.json({
    ok: true,
    submission: {
      reference: row.reference,
      form_type: row.form_type,
      status: row.status,
      business_name: row.business_name,
      created_at: row.created_at
    }
  });
});

/**
 * GET /api/submissions — plain list, handy while developing.
 * Sprint 4 must put this behind staff authentication before it goes anywhere near production.
 */
router.get('/submissions', (req, res) => {
  res.json({ ok: true, submissions: listSubmissions() });
});

module.exports = router;
